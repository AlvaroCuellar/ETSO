import assert from 'node:assert/strict';
import test from 'node:test';
import { limitOccurrenceContext } from '../src/lib/search/limit-occurrence-context.ts';

const sample = (before: string, after: string) => ({
	snippet: before + 'sol' + after,
	highlights: [{ start: before.length, end: before.length + 3, tokenIndex: 7 }]
});

test('half a million surrounding words retain the nearest forty on each side', () => {
	const value = sample('uno '.repeat(250000), ' dos'.repeat(250000));
	assert.deepEqual(limitOccurrenceContext(value), sample('… ' + 'uno '.repeat(40), ' dos'.repeat(40) + ' …'));
});

test('word boundaries preserve marks and supplementary letters, dropping punctuation only on overflow', () => {
	const left = '\u{10400}a\u0301, 2 ';
	const right = ' 3, a\u0301';
	const exact = sample('!!' + left, right + '!!');
	assert.equal(limitOccurrenceContext(exact, 2), exact);
	const extra = sample('antes!!\u0301' + left, right + '!!después');
	assert.deepEqual(limitOccurrenceContext(extra, 2), sample('… ' + left, right + ' …'));
	assert.deepEqual(limitOccurrenceContext(extra, 0), sample('… ', ' …'));
});

test('a split supplementary letter at the end of a hit does not count as a following word', () => {
	const value = sample('', '\u{10400} final.');
	value.highlights[0].end++;
	assert.equal(limitOccurrenceContext(value, 1), value);
});
