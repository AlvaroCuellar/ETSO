import type { BitesoTeiPage } from './domain/catalog';

// Las obras extensas se sirven por partes, sin duplicar el TEI y el TXT en el HTML inicial.
const pageCounts = new Map<string, number>([
	['TEXTOR_Officina', 667],
	['TEXTOR_Epitheta_1607', 842],
	['EBOR_1557_I', 548],
	['EBOR_1557_II', 667],
	['REUSNER_PictaPoesisOvidiana', 357],
	['NOMEXY_ParnassusPoeticus', 975],
	['MIRANDULA_IllustriumPoetarumFlores', 685],
	['PEREZDEMOYA_PhilosophiaSecreta', 568],
	['VITORIA_TheatroDiosesGentilidad', 1593],
	['ESTIENNE_Dictionarium1590', 904],
	['POLYANTHEA_Nova_1607', 1257],
	['CONTI_Mythologiae_1596', 909],
	['TOMAS_IRLANDA_ManipulusFlorum', 1054]
]);

export const isPoliantea = (id: string) => pageCounts.has(id);
export type ReadingPage = BitesoTeiPage & { html?: string };

const proseTags = /<p data-text-kind="prose"(?: class="translation" lang="es")?>|<span class="translation" lang="es">|<\/(?:p|span)>/g;

export async function readPoliantea(
	workId: string,
	slug: string,
	signal: AbortSignal,
	append: (pages: ReadingPage[]) => void
) {
	const response = await fetch('/biteso/' + slug + '/archivo/lectura', { signal });
	if (!response.ok || !response.body) throw new Error('Lectura no disponible');
	const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
	let pending = '';
	let batch: ReadingPage[] = [];
	let count = 0;
	try {
		while (true) {
			const { value, done } = await reader.read();
			const lines = (pending + (value ?? '')).split('\n');
			pending = done ? '' : lines.pop() ?? '';
			for (const line of lines) {
				if (!line) continue;
				const { n, html, jornada } = JSON.parse(line);
				// Los archivos anteriores incluyen un segundo escaneo de las pp. 344–347 de Vitoria.
				if (workId === 'VITORIA_TheatroDiosesGentilidad' && /^1620-(418|419|420|421)$/.test(n)) continue;
				// El generador escapa el texto y solo emite estas etiquetas para el original y la traducción.
				if (!n || !html || html.replace(proseTags, '').includes('<')) {
					throw new Error('Página de lectura inválida');
				}
				batch.push({ n, html, jornada, blocks: [] });
				if (++count === 1 || batch.length >= 96) {
					append(batch);
					batch = [];
				}
			}
			if (done) break;
		}
		if (batch.length) append(batch);
		if (count !== pageCounts.get(workId)) throw new Error('Lectura incompleta');
	} finally {
		reader.releaseLock();
	}
}
