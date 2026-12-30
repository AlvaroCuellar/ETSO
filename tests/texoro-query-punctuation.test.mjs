import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

// Resolve the same extensionless TypeScript imports as Vite.
const hooks = registerHooks({
	resolve(specifier, context, nextResolve) {
		return nextResolve(['./normalize', './query'].includes(specifier) ? specifier + '.ts' : specifier, context);
	}
});
const { normalizeSearchValue, tokenizeWithOffsets } = await import('../src/lib/search/normalize.ts');
const { parseSearchQuery, parseStructuredQuery, parseStructuredSearchQuery } = await import('../src/lib/search/query.ts');
const { canSearchWithFrequencies } = await import('../src/lib/search/frequency-query.ts');
hooks.deregister();

test('punctuated fields agree with the index, structured API, worker routing and phrase details', () => {
	for (const main of ['mar-azul', 'mar—azul', "d'amor", 'd’amor', 'luz,cielo', '“niño, niña”', '«día y noche»']) {
		const tokens = tokenizeWithOffsets(main);
		const literal = tokens.map(token => token.raw).join(' ');
		const expected = { groups: [[{ kind: 'phrase', literal, patterns: tokens.map(token => token.norm) }]], warnings: [] };
		assert.equal(normalizeSearchValue(main), literal);
		assert.deepEqual(parseStructuredQuery({ main }, true), expected);
		assert.deepEqual(parseStructuredSearchQuery([{ kind: 'term', value: main }], true), expected);
		assert.deepEqual(parseSearchQuery(main, true), expected);
		assert.equal(canSearchWithFrequencies({ main }, []), false);
	}
});

test('single words retain frequency routing and positional clauses preserve wildcard and ñ options', () => {
	assert.equal(canSearchWithFrequencies({ main: '“amor*”' }, []), true);
	assert.equal(canSearchWithFrequencies({ main: 'amor', additionalTerms: ['d’amor'] }, []), false);
	const query = { main: 'nin\u0303?-día*', proximityTerms: [{ value: 'sol,luna', distance: 2 }] };
	const [anchor, near] = parseStructuredQuery(query, true).groups[0];
	assert.deepEqual(anchor.patterns, ['niñ?', 'dia*']);
	assert.deepEqual(near.right.patterns, ['sol', 'luna']);
	assert.deepEqual(parseStructuredQuery(query, false).groups[0][0].patterns, ['nin?', 'dia*']);
	assert.deepEqual(parseStructuredQuery({ main: '—“,”' }, true).groups, []);
});

test('raw API keeps implicit conjunctions and distinguishes quoted operators from syntax', () => {
	const term = pattern => ({ kind: 'term', pattern });
	assert.deepEqual(parseSearchQuery('sol luna AND mar OR “día AND noche”', true).groups, [
		[term('sol'), term('luna'), term('mar')],
		[{ kind: 'phrase', literal: 'día AND noche', patterns: ['dia', 'and', 'noche'] }]
	]);
});
