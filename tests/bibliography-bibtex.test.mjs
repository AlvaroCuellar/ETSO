import assert from 'node:assert/strict';
import test from 'node:test';
import { createServer } from 'vite';
import bibliography from '../data/referencias/bibliografia.json' with { type: 'json' };

test('Cómo citarnos conserva las fórmulas españolas y exporta cada autor por separado', async () => {
	const server = await createServer({
		root: new URL('../', import.meta.url).pathname,
		server: { middlewareMode: true, hmr: false, watch: null },
		appType: 'custom'
	});
	try {
		const { getComoCitarnosBibliography } = await server.ssrLoadModule('/src/lib/server/catalog-runtime.ts');
		const entries = new Map(getComoCitarnosBibliography().sections
			.flatMap(section => section.entries).map(entry => [entry.id, entry]));
		for (const [id, raw] of Object.entries(bibliography.entriesByKey)) {
			if (!raw.author || !entries.has(id)) continue;
			const { text, bibtex } = entries.get(id);
			assert.ok(text.startsWith(raw.author), id);
			const names = bibtex.match(/^  author = \{(.+)\}/m)?.[1].split(' and ');
			assert.deepEqual(names, raw.authors ?? [raw.author], id);
		}
		assert.match(entries.get('etso-web').bibtex, /author = \{Cuéllar, Álvaro and Vega García-Luengos, Germán\}/);
		assert.match(entries.get('cuellar-ulla-vega-2027-infante-aragon').bibtex, / and Ulla Lorenzo, Alejandra and /);
		const sections = getComoCitarnosBibliography().sections;
		const idx = sections.findIndex(section => section.id === 'cofre');
		assert.deepEqual(sections.slice(idx - 1, idx + 2).map(s => s.id), ['texoro', 'cofre', 'biteso']);
		const cofre = entries.get('cuellar-2026-cofre-texoro');
		assert.ok(cofre.text.includes('10.5281/zenodo.23771582'));
		assert.ok(cofre.bibtex.includes('doi = {10.5281/zenodo.23771582}'));
		assert.ok(cofre.bibtex.includes('author = {Cuéllar, Álvaro}'));
		const coloso = entries.get('cuellar-2023-coloso-espanol');
		assert.match(coloso.text, /^Cuéllar, Álvaro \(coord\.\)/);
		assert.match(coloso.bibtex, /note = \{Coordinación de Álvaro Cuéllar\}/);
		assert.equal(coloso.bibtex.match(/^  author = \{(.+)\}/m)[1].split(' and ').length, 17);
	} finally {
		await server.close();
	}
});
