import assert from 'node:assert/strict';
import { test, afterEach } from 'node:test';
import { IndexedDbCache } from '../src/lib/search/idb-cache.ts';

const original = Object.getOwnPropertyDescriptor(globalThis, 'indexedDB');
afterEach(() => {
	if (original) Object.defineProperty(globalThis, 'indexedDB', original);
	else delete globalThis.indexedDB;
});

function mockOpen(open) {
	Object.defineProperty(globalThis, 'indexedDB', { configurable: true, value: { open } });
	return new IndexedDbCache();
}

async function checkDisabled(cache) {
	assert.equal(await cache.getJson('a', '1'), null);
	assert.equal(await cache.getText('b', '1'), null);
	await cache.setJson('a', '1', {});
	await cache.setText('b', '1', 'text');
	await cache.clearMismatchedVersion('1');
}

test('storage policy denies access to indexedDB', async () => {
	Object.defineProperty(globalThis, 'indexedDB', {
		configurable: true,
		get() { throw new DOMException('Denied', 'SecurityError'); }
	});
	await checkDisabled(new IndexedDbCache());
});

test('open fails asynchronously', async () => {
	const request = {};
	const cache = mockOpen(() => request);
	request.onerror();
	await checkDisabled(cache);
});

for (const reason of ['blocked', 'timeout']) {
	test('late connection closes after ' + reason, async (t) => {
		t.mock.timers.enable({ apis: ['setTimeout'] });
		const close = t.mock.fn();
		const request = { result: { close } };
		const cache = mockOpen(() => request);
		if (reason === 'blocked') request.onblocked();
		else t.mock.timers.tick(2000);
		await checkDisabled(cache);
		request.onsuccess();
		assert.equal(close.mock.callCount(), 1);
	});
}

test('closed connection does not interrupt searches', async () => {
	const request = { result: { transaction() { throw new Error('closed'); } } };
	const cache = mockOpen(() => request);
	request.onsuccess();
	await checkDisabled(cache);
});

test('successful reads still check the index version and writes tolerate aborts', async () => {
	const request = { result: {
		transaction() {
			const tx = { objectStore: () => ({
				get() {
					const read = { result: { indexVersion: '1', value: 'text' } };
					queueMicrotask(() => read.onsuccess());
					return read;
				},
				put() { queueMicrotask(() => tx.onabort()); }
			}) };
			return tx;
		}
	} };
	const cache = mockOpen(() => request);
	request.onsuccess();
	assert.equal(await cache.getText('a', '1'), 'text');
	assert.equal(await cache.getText('a', '2'), null);
	await cache.setText('a', '1', 'text');
});
