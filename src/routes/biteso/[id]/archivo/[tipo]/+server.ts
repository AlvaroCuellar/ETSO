import { error } from '@sveltejs/kit';
import type { CatalogWork } from '$lib/domain/catalog';
import { isPoliantea } from '$lib/polianteas';
import { formatPublicationDate } from '$lib/resource-publication-dates';
import {
	buildBitesoCitation,
	getBitesoCreditsByWorkId,
	getBitesoWorkBySlug
} from '$lib/server/catalog-runtime';
import { streamBitesoTei } from '$lib/server/biteso-tei';
import { streamPrivateTextByTextKey } from '$lib/server/r2-private';
import type { RequestHandler } from './$types';

const formats = {
	lectura: { extension: 'lectura.jsonl', type: 'application/x-ndjson' },
	txt: { extension: 'txt', type: 'text/plain' },
	tei: { extension: 'tei.xml', type: 'application/tei+xml' }
};

const txtPreamble = (work: CatalogWork, citation: string, canonicalUrl: string, locale: string) => {
	const lines = [
		'Gracias por descargar este texto de BITESO.',
		'Si utilizas este texto en una publicación, trabajo académico o material docente, por favor cita la siguiente referencia:',
		'',
		citation,
		''
	];
	if (work.bitesoPublishedOn) {
		lines.push(`Fecha de publicación: ${formatPublicationDate(work.bitesoPublishedOn, locale)}`, '');
	}
	lines.push(
		'Texto descargado desde ETSO / BITESO.',
		canonicalUrl,
		'',
		'----------------------------------------',
		'',
		''
	);
	return new TextEncoder().encode(lines.join('\n'));
};

export const GET: RequestHandler = async ({ params: { id, tipo }, locals }) => {
	if (tipo !== 'lectura' && tipo !== 'txt' && tipo !== 'tei') error(404, 'Formato no disponible');
	const work = await getBitesoWorkBySlug(id);
	if (
		!work ||
		!isPoliantea(work.id) ||
		!work.textLinks.some((link) => link.kind === 'biteso' && link.href === `/biteso/${id}`)
	) {
		error(404, 'Texto BITESO no encontrado');
	}

	const { extension, type } = formats[tipo];
	const headers = new Headers({
		'content-type': `${type}; charset=utf-8`,
		'cache-control': 'private, no-store',
		'x-content-type-options': 'nosniff'
	});
	if (tipo !== 'lectura') {
		headers.set('content-disposition', `attachment; filename="${id}.${extension}"`);
	}
	const stream = await streamPrivateTextByTextKey(`${work.id}.${extension}`);
	if (!stream) error(404, 'Archivo BITESO no disponible');
	if (tipo === 'lectura') return new Response(stream, { headers });

	const canonicalUrl = `https://etso.es/biteso/${id}`;
	const { nombre, revisores } = await getBitesoCreditsByWorkId(work.id);
	const citation = buildBitesoCitation({ bitesoNombre: nombre, revisores, title: work.title, canonicalUrl });
	if (tipo === 'tei') return new Response(streamBitesoTei(stream, citation), { headers });

	const preamble = txtPreamble(work, citation.text, canonicalUrl, locals.locale);
	const body = stream.pipeThrough(
		new TransformStream<Uint8Array, Uint8Array>({
			start(controller) {
				controller.enqueue(preamble);
			}
		})
	);
	return new Response(body, { headers });
};
