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
const library = 'BITESO: Biblioteca Textual Siglo de Oro';
const input = {
	title: 'Apolo deseado, El',
	bitesoNombre: 'A & B',
	revisores: ['Rodríguez Nicolás, Sergio'],
	canonicalUrl: 'https://etso.es/biteso/apolo-el-deseado'
};
const citation = buildBitesoCitation(input);

test('La referencia general, el BibTeX, la copia y el TXT usan el título de la biblioteca', () => {
	const entry = getComoCitarnosBibliography().sections.flatMap(s => s.entries).find(e => e.id === 'biteso-web');
	assert.ok(entry.text.includes(library));
	assert.ok(entry.bibtex.includes(library));
	assert.equal(citation.text, 'A & B. Texto digital de El Apolo deseado. Revisión de Sergio Rodríguez Nicolás. ' +
		library + ', 2026-2027. URL: ' + input.canonicalUrl + '.');
	assert.equal(load(citation.html).text(), citation.text);
	assert.equal(load(citation.html)('i').text(), 'El Apolo deseado');
	assert.ok(citation.html.includes('A &amp; B'));
});

test('La cita respeta los nombres propios y omite la revisión cuando no consta', () => {
	for (const [title, expected] of [['Silvas y Ayalas, Los', 'Los Silvas y Ayalas'], ['Gran capitán, El', 'El gran capitán']]) {
		const { html, text } = buildBitesoCitation({ ...input, title, revisores: [] });
		assert.equal(load(html)('i').text(), expected);
		assert.equal(load(html).text(), text);
		assert.equal(text, `A & B. Texto digital de ${expected}. ${library}, 2026-2027. URL: ${input.canonicalUrl}.`);
	}
});

test('Los créditos de revisión se conservan en HTML y en el texto descargable', () => {
	const { html, text } = buildBitesoCitation({
		...input, title: 'Triunfos de San Miguel, Los', revisores: ['Valdés Gázquez, Ramón'],
		canonicalUrl: 'https://etso.es/biteso/los-triunfos-de-san-miguel'
	});
	assert.ok(text.includes('Los triunfos de San Miguel. Revisión de Ramón Valdés Gázquez. ' + library));
	assert.equal(load(html).text(), text);
});
