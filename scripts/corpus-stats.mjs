import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import assert from 'node:assert/strict';

// Use the same counters as the public API, strictly from a local release.
export async function collectCorpusStats() {
	process.env.LOCAL_CATALOG_ONLY = 'true';
	process.env.LOCAL_CATALOG_SQLITE_PATH ||= resolve('deploy/input/turso/etso.sqlite');
	process.env.LOCAL_TEXORO_INDEX_PATH ||= resolve('deploy/input/private-assets/search');
	const server = await createServer({ appType: 'custom', logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null } });
	try {
		const { getExamenCatalogStats, getBitesoWorks, getWorksForSummaryIndex } = await server.ssrLoadModule('/src/lib/server/catalog-runtime.ts');
		const { getTexoroStats } = await server.ssrLoadModule('/src/lib/server/texoro-runtime.ts');
		const exam = await getExamenCatalogStats();
		const texoro = await getTexoroStats();
		const graph = JSON.parse(await readFile('static/data/red-obras.json', 'utf8'));
		const biteso = await getBitesoWorks();
		const summaries = await getWorksForSummaryIndex();
		assert.equal(biteso.length, exam.bitesoTexts, 'Revisar el catálogo de BITESO');
		assert.ok(graph.nodes.length && texoro.works && summaries.length && exam.works);
		return {
			texoroWorks: texoro.works, texoroWords: texoro.tokens, texoroAuthors: texoro.authors,
			bitesoTexts: exam.bitesoTexts, examWorks: exam.works, examAuthors: exam.authors,
			networkWorks: graph.nodes.length, summaries: summaries.length,
			prints: biteso.filter(work => work.textState === 'Transcripción automática de impreso').length,
			manuscripts: biteso.filter(work => work.textState === 'Transcripción automática de manuscrito').length
		};
	} finally {
		await server.close();
	}
}

if (import.meta.main) {
	const file = 'src/lib/corpus-stats.json';
	const stats = await collectCorpusStats();
	if (process.argv.includes('--write')) {
		await writeFile(file, JSON.stringify(stats, null, '\t') + '\n');
	} else {
		assert.deepEqual(JSON.parse(await readFile(file, 'utf8')), stats, 'Ejecuta node scripts/corpus-stats.mjs --write');
	}
	console.log(stats);
}
