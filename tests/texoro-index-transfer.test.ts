import assert from 'node:assert/strict';
import test from 'node:test';
import { readIndexObject } from '../src/lib/server/texoro-index-transfer.ts';

const stalled = (signal: AbortSignal) => new Promise<never>((_, reject) => {
	signal.addEventListener('abort', () => reject(signal.reason), { once: true });
});

test('retry a stalled object once without sharing the aborted signal', async () => {
	const attempts: AbortSignal[] = [];
	const bytes = await readIndexObject('sample', async signal => {
		attempts.push(signal);
		return attempts.length === 1 ? stalled(signal) : 42;
	}, 15, 15);
	assert.equal(bytes, 42);
	assert.deepEqual(attempts.map(s => s.aborted), [true, false]);
});

test('a second timeout stops and other failures are never retried', async () => {
	let reads = 0;
	await assert.rejects(readIndexObject('sample', signal => {
		reads++;
		return stalled(signal);
	}, 10, 20), { name: 'AbortError' });
	assert.equal(reads, 2);
	await assert.rejects(readIndexObject('sample', async () => {
		reads++;
		throw new Error('version mismatch');
	}), /version mismatch/);
	assert.equal(reads, 3);
});
