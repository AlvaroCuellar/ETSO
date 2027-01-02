import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const page = await readFile(new URL('../src/routes/texoro/+page.svelte', import.meta.url), 'utf8');
const section = (start, end) => page.slice(page.indexOf('const ' + start + ' ='), page.indexOf('const ' + end + ' ='));
const compiled = ts.transpileModule(`
	const $derived = { by: (compute) => compute() };
	const comparisonTerms = [{ key: 'term:amor' }, { key: 'term:vida' }];
	${section('collectStylometryAuthors', 'parseProximityMatchSource')}
	${section('ensureComparisonAccumulator', 'comparisonMetricLabel')}
	return multiTermComparison;
`, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } }).outputText;
const compareWithLabels = new Function('filteredResults', 't', 'genreText', compiled);
const compare = (results, translate = (value) => value) => compareWithLabels(results, translate, translate);

test('localizing genres leaves author names and rates unchanged', () => {
	const { genre, author } = compare([work('Teatro', ['Teatro'], 1000, 3, 0)], (value) => value === 'Teatro' ? 'Theatre' : value);
	assert.equal(genre.rows[0].label, 'Theatre');
	assert.equal(author.rows[0].label, 'Teatro');
	assert.equal(genre.rows[0].frequency10k[0], 30);
});

function work(genre, authors, docTokenCount, amor, vida) {
	const members = authors.map((authorName) => ({ authorId: authorName, authorName }));
	return {
		docTokenCount,
		meta: { genre, stylometryAttribution: { groups: [{ members }] } },
		matches: Object.entries({ amor, vida })
			.filter(([, count]) => count > 0)
			.map(([source, occurrences]) => ({ kind: 'term', source, occurrences }))
	};
}

test('genre and author rates include every work and split both tokens and hits among coauthors', () => {
	const { genre, author } = compare([
		work('Teatro', ['Ana'], 1000, 4, 0),
		work('Teatro', ['Ana', 'Bea'], 3000, 3, 6)
	]);
	assert.deepEqual(genre.rows, [
		{ label: 'Teatro', occurrences: [7, 6], frequency10k: [17.5, 15], totalOccurrences: 13 }
	]);
	assert.deepEqual(author.rows, [
		{ label: 'Ana', occurrences: [5.5, 3], frequency10k: [22, 12], totalOccurrences: 8.5 },
		{ label: 'Bea', occurrences: [1.5, 3], frequency10k: [10, 20], totalOccurrences: 4.5 }
	]);
});

test('Otros pools tokens across omitted groups before calculating each term rate', () => {
	const leaders = Array.from({ length: 10 }, (_, i) => work('G' + (i % 8), ['A' + i], 500, 10, 0));
	const { genre, author } = compare([
		...leaders,
		work('Prosa', ['Ana'], 1000, 2, 0),
		work('Teatro', ['Bea'], 4000, 0, 3)
	]);
	const others = { label: 'Otros', occurrences: [2, 3], frequency10k: [4, 6], totalOccurrences: 5 };
	assert.deepEqual(genre.rows.at(-1), others);
	assert.deepEqual(author.rows.at(-1), others);
});
