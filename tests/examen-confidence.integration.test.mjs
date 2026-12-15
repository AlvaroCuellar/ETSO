import assert from 'node:assert/strict';
import test from 'node:test';

// Run against a development server with ETSO_TEST_BASE_URL=http://127.0.0.1:5173.
const baseUrl = process.env.ETSO_TEST_BASE_URL;
const velez = 'velez_de_guevara_juan';
const diamante = 'diamante_juan_bautista';
const matos = 'matos_fragoso_juan_de';

const search = async (authors, confidences, mode = 'or', title = '') => {
	const url = new URL('/api/examen-autorias/works', baseUrl);
	for (const author of authors) url.searchParams.append('autor_esto', author);
	for (const confidence of confidences) url.searchParams.append('confianza', confidence);
	url.searchParams.set('autor_esto_match', mode);
	if (title) url.searchParams.set('titulo', title);
	const response = await fetch(url);
	assert.equal(response.status, 200);
	return response.json();
};

test('a coauthor’s secure attribution does not transfer to Juan Vélez', { skip: !baseUrl }, async () => {
	const secure = await search([velez], ['segura']);
	assert.equal(secure.totalResults, 0);
	assert.deepEqual(secure.works, []);
	const probable = await search([velez], ['probable']);
	for (const slug of [
		'la-verdad-en-el-engano',
		'el-hidalgo-de-la-mancha',
		'la-cortesana-en-la-sierra',
		'amor-vencido-de-amor'
	]) {
		assert.ok(probable.works.some((work) => work.slug === slug), slug);
	}
});

test('confidence applies to each author before AND or OR, and to the work alone without authors', {
	skip: !baseUrl
}, async () => {
	const count = async (authors, confidences, mode) =>
		(await search(authors, confidences, mode, 'Hidalgo de la Mancha')).totalResults;
	assert.equal(await count([], ['segura'], 'and'), 1);
	assert.equal(await count([velez, diamante], ['segura'], 'or'), 1);
	assert.equal(await count([velez, matos], ['segura'], 'or'), 0);
	assert.equal(await count([velez, diamante], ['segura'], 'and'), 0);
	assert.equal(await count([velez, matos], ['probable'], 'and'), 1);
	assert.equal(await count([velez, diamante], ['segura', 'probable'], 'and'), 1);
	assert.equal(await count([velez, diamante], [], 'and'), 1);
});

test('traditional AND requires a joint hypothesis and OR preserves alternatives', { skip: !baseUrl }, async () => {
	const url = new URL('/api/examen-autorias/works', baseUrl);
	url.searchParams.set('titulo', 'Amor honor y poder');
	url.searchParams.append('autor_trad', 'calderon_de_la_barca_pedro');
	url.searchParams.append('autor_trad', 'vega_carpio_lope_de');
	for (const mode of ['or', 'and']) {
		url.searchParams.set('autor_trad_match', mode);
		const response = await fetch(url);
		assert.equal(response.status, 200);
		const { works } = await response.json();
		assert.equal(works.some((work) => work.slug === 'amor-honor-y-poder'), mode === 'or');
	}
});
