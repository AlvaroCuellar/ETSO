import { Buffer } from 'node:buffer';
import { load } from 'cheerio/slim';
import type { buildBitesoCitation } from './catalog-runtime';

type Citation = ReturnType<typeof buildBitesoCitation>;
const endOfHeader = /<\/(?:[\w.-]+:)?teiHeader\s*>/;
const escapeText = (text: string) =>
	text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

// Edit only the header fragment. Keep the XML declaration, root attributes,
// facsimile and transcription outside the parser, including for large files.
export const updateBitesoTei = (xml: string, citation: Citation): string => {
	const start = /<((?:[\w.-]+:)?)teiHeader\b/.exec(xml);
	const end = endOfHeader.exec(xml);
	if (!start || !end || end.index < start.index) return xml;
	const stop = end.index + end[0].length;
	const prefix = start[1];
	const tag = (name: string) => prefix.replace(/[.:]/g, '\\$&') + name;
	// Preserve already encoded entities. Only new text is escaped on insertion.
	const $ = load(xml.slice(start.index, stop), { xml: { decodeEntities: false } }, false);
	const file = $(tag('teiHeader')).children(tag('fileDesc'));
	const source = file.children(tag('sourceDesc'));
	const titles = file.children(tag('titleStmt'));
	const publication = file.children(tag('publicationStmt'));
	if (source.length !== 1) return xml;
	const line = (spaces: number) => xml.slice(start.index, stop).includes('\n')
		? '\n' + ' '.repeat(spaces)
		: '';

	const bibl = `<${prefix}bibl type="recommended-citation">${citation.tei(prefix)}</${prefix}bibl>`;
	const previous = source.children(`${tag('bibl')}[type="recommended-citation"]`);
	if (previous.length) {
		previous.first().replaceWith(bibl);
		previous.slice(1).remove();
	} else {
		source.children().last().after(line(8) + bibl);
		if (!source.children().length) source.append(bibl);
	}

	// Keep variant titles and witnesses out of the citation, in their own fields.
	if (citation.canonicalUrl.endsWith('/la-burla-vengada-de-la-nina-de-plata') &&
		!titles.children(tag('title')).text().includes('La Niña de Plata y burla vengada')) {
		titles.children(tag('title')).last().after(
			line(8) + `<${prefix}title type="alt">La Niña de Plata y burla vengada</${prefix}title>`
		);
	}
	if (citation.canonicalUrl.endsWith('/el-pecador-convertido-por-el-angel-de-su-guarda')) {
		const title = titles.children(tag('title')).first();
		if (title.text().trim() === 'Pecador convertido en el ángel de la guarda, El') {
			title.text(escapeText(citation.title));
		}
	}
	for (const person of citation.reviewers) {
		const name = escapeText(person);
		if (titles.children(tag('respStmt')).text().includes(name)) continue;
		titles.children().last().after(
			line(8) + `<${prefix}respStmt>` +
			line(10) + `<${prefix}resp>Revisión</${prefix}resp>` +
			line(10) + `<${prefix}name>${name}</${prefix}name>` +
			line(8) + `</${prefix}respStmt>`
		);
	}

	const url = escapeText(citation.canonicalUrl);
	// These two published editions retained a staging notice. Leave all editorial
	// qualifications, attribution and dated revision history in place.
	const notice = publication.text().trim();
	if (notice === 'Preparación local no publicada. Publicación: NONE. No sustituye todavía datos canónicos.' ||
		notice === 'Proyecto ETSO — BITESO. Versión local de trabajo.') {
		publication.html(
			line(8) + `<${prefix}publisher>Proyecto ETSO — BITESO</${prefix}publisher>` +
			line(8) + `<${prefix}idno type="URI">${url}</${prefix}idno>` + line(6)
		);
	}
	publication.children(`${tag('idno')}[type="URI"]`).each((_, node) => {
		if ($(node).text().trim().startsWith('https://etso.es/biteso/')) $(node).text(url);
	});

	return xml.slice(0, start.index) + $.xml() + xml.slice(stop);
};

// The header can straddle network chunks, including inside a UTF-8 character.
// Find its end in bytes and pass through every subsequent byte unchanged.
export const streamBitesoTei = (stream: ReadableStream<Uint8Array>, citation: Citation) => {
	const limit = 256 * 1024;
	let pending = Buffer.alloc(0);
	let done = false;
	return stream.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
		transform(chunk, controller) {
			if (done) return controller.enqueue(chunk);
			const head = chunk.subarray(0, limit - pending.length);
			pending = Buffer.concat([pending, head]);
			const end = endOfHeader.exec(pending.toString('latin1'));
			if (!end && pending.length < limit) return;
			if (end) {
				const stop = end.index + end[0].length;
				const xml = pending.toString('utf8', 0, stop);
				controller.enqueue(Buffer.from(updateBitesoTei(xml, citation)));
				if (stop < pending.length) controller.enqueue(pending.subarray(stop));
			} else {
				controller.enqueue(pending);
			}
			if (chunk.length > head.length) controller.enqueue(chunk.subarray(head.length));
			done = true;
			pending = Buffer.alloc(0);
		},
		flush(controller) {
			if (pending.length) controller.enqueue(pending);
		}
	}));
};
