import assert from 'node:assert/strict';
import test from 'node:test';
import { readTexoroConditions } from '../src/lib/server/texoro-request.ts';

const reject = (body) => {
	for (const fromUi of [true, false]) {
		assert.throws(() => readTexoroConditions(body, fromUi), { status: 400 });
	}
};

test('rejects empty terms in both structured formats', () => {
	for (const value of ['', ' \t ']) {
		reject({ structuredQuery: { main: value } });
		reject({ structuredQuery: { main: 'sol', additionalTerms: [value] } });
		reject({ structuredQuery: { main: 'sol', proximityTerms: [{ value, distance: 0 }] } });
		for (const kind of ['term', 'phrase', 'proximity']) {
			reject({ structuredClauses: [{ kind, value, distance: 0 }] });
		}
	}
});

test('requires finite numeric distances in both structured formats', () => {
	for (const distance of [undefined, null, false, '5', NaN, Infinity]) {
		const term = { value: 'luna', distance };
		reject({ structuredQuery: { main: 'sol', proximityTerms: [term] } });
		reject({ structuredClauses: [{ kind: 'proximity', ...term }] });
	}
});

test('rejects unknown and missing clause kinds', () => {
	for (const kind of ['invalid', undefined, null]) {
		reject({ structuredClauses: [{ kind, value: 'sol' }] });
	}
});

test('preserves valid clauses, zero distance, structured query priority and plain searches', () => {
	const term = { value: 'luna', distance: 0, order: 'before' };
	const structuredQuery = { main: 'sol', additionalTerms: ['mar'], proximityTerms: [term] };
	const structuredClauses = [
		{ kind: 'term', value: 'sol', operator: null },
		{ kind: 'phrase', value: 'el mar', operator: 'or' },
		{ kind: 'proximity', ...term, operator: 'near' }
	];
	assert.deepEqual(readTexoroConditions({ structuredQuery, structuredClauses }, true),
		{ structuredQuery, structuredClauses: undefined });
	assert.deepEqual(readTexoroConditions({ structuredClauses }, false),
		{ structuredQuery: undefined, structuredClauses });
	assert.deepEqual(readTexoroConditions({ query: 'sol' }, false),
		{ structuredQuery: undefined, structuredClauses: undefined });
});
