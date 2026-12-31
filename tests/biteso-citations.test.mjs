import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { load } from 'cheerio';
import { createServer } from 'vite';

const vite = await createServer({
	server: { middlewareMode: true, hmr: false, watch: null },
	appType: 'custom'
});
after(() => vite.close());
const { buildBitesoCitation, getComoCitarnosBibliography } =
	await vite.ssrLoadModule('/src/lib/server/catalog-runtime.ts');
const { updateBitesoTei, streamBitesoTei } = await vite.ssrLoadModule('/src/lib/server/biteso-tei.ts');
const library = 'BITESO: Biblioteca Textual Siglo de Oro';
const input = {
	title: 'Apolo deseado, El',
	bitesoNombre: 'A & B',
	revisores: ['Rodríguez Nicolás, Sergio'],
	canonicalUrl: 'https://etso.es/biteso/apolo-el-deseado'
};
const citation = buildBitesoCitation(input);
const body = '<text><body><p>Una línea &amp; otra. Áñí.</p></body></text></TEI>';
const fixture = (source, prefix = '') => '<TEI xmlns="http://www.tei-c.org/ns/1.0"' +
	(prefix ? ' xmlns:t="http://www.tei-c.org/ns/1.0"' : '') + '>' +
	('<teiHeader><fileDesc><titleStmt><title>Apolo</title><title>Variante</title></titleStmt>' +
	'<publicationStmt><p>Proyecto ETSO — BITESO. Versión local de trabajo.</p></publicationStmt>' +
	'<sourceDesc>' + source + '</sourceDesc></fileDesc></teiHeader>').replace(/<(\/?)(\w)/g, '<$1' + prefix + '$2') + body;

test('La referencia general, el BibTeX, la copia y el TXT usan el título de la biblioteca', () => {
	const entry = getComoCitarnosBibliography().sections.flatMap(s => s.entries).find(e => e.id === 'biteso-web');
	assert.ok(entry.text.includes(library));
	assert.ok(entry.bibtex.includes(library));
	assert.equal(citation.text, 'A & B. Texto digital de El Apolo deseado. Revisión de Sergio Rodríguez Nicolás. ' +
		library + ', 2026. URL: ' + input.canonicalUrl + '.');
	assert.equal(load(citation.html).text(), citation.text);
	assert.equal(buildBitesoCitation({ ...input, title: 'Silvas y Ayalas, Los' }).title, 'Los Silvas y Ayalas');
	assert.equal(buildBitesoCitation({ ...input, title: 'Gran capitán, El' }).title, 'El gran capitán');
});

test('La cita TEI conserva el testimonio, los créditos y las variantes sin duplicarlos', () => {
	for (const prefix of ['', 't:']) {
		const source = '<bibl>Testimonio &amp; edición</bibl><bibl type="recommended-citation">Antigua</bibl>';
		const xml = updateBitesoTei(fixture(source, prefix), citation);
		assert.ok(xml.endsWith(body));
		assert.equal(updateBitesoTei(xml, citation), xml);
		assert.ok(xml.includes('<' + prefix + 'title level="a">El Apolo deseado'));
		assert.ok(xml.includes('Testimonio &amp; edición'));
		assert.ok(xml.includes('Variante'));
		assert.ok(!xml.includes('Versión local'));
		assert.equal(xml.split('recommended-citation').length, 2);
		const $ = load(xml, { xml: true });
		assert.equal($('[type="recommended-citation"]').text(), citation.text);
		assert.equal($('[type="URI"]').text(), input.canonicalUrl);
		assert.equal($(prefix ? 't\\:name' : 'name').text(), 'Sergio Rodríguez Nicolás');
	}
});

test('Las polianteas admiten cortes dentro de la cabecera y de los caracteres UTF-8', async () => {
	const xml = fixture('<bibl>Edición española</bibl>');
	const expected = updateBitesoTei(xml, citation);
	assert.ok(expected.includes(library));
	const bytes = Buffer.from(xml);
	for (const size of [1, 23, bytes.length]) {
		const stream = new ReadableStream({
			start(controller) {
				for (let i = 0; i < bytes.length; i += size) controller.enqueue(bytes.subarray(i, i + size));
				controller.close();
			}
		});
		assert.equal(await new Response(streamBitesoTei(stream, citation)).text(), expected);
	}
});
