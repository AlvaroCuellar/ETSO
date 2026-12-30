import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

test('stats and versioned metadata share only pending manifest reads and retry failures', async () => {
	const source = await readFile(new URL('../src/lib/server/texoro-runtime.ts', import.meta.url), 'utf8');
	const functions = source.slice(source.indexOf('let pendingIndexManifest'), source.indexOf('const getServerTexoroEngineOnce'));
	const code = ts.transpileModule(`
		let cachedTexoroStats = null, cachedTexoroWorkMeta = null;
		const TEXORO_GLOBAL_CACHE_MS = 600000;
		const getAllWorks = async () => [];
		const countAttributedAuthors = () => 0;
		const toTexoroWorkMeta = work => work;
		const refreshCatalogForIndexVersion = async () => {};
		` + functions, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
	let reads = 0;
	const api = {};
	new Function('exports', 'readPrivateTexoroIndexJson', code)(api, async () => {
		if (++reads === 1) throw new Error('offline');
		return { indexVersion: 'v2', stats: {}, normalization: { preserveEnie: true } };
	});
	const burst = () => Promise.allSettled(Array.from({ length: 100 }, (_, i) =>
		i % 2 ? api.getTexoroStats() : api.getTexoroWorkMeta('v2')
	));
	assert.ok((await burst()).every(r => r.reason?.message === 'offline'));
	assert.equal(reads, 1);
	assert.ok((await burst()).every(r => r.status === 'fulfilled'));
	assert.equal(reads, 2);
	await api.getTexoroWorkMeta('v2');
	assert.equal(reads, 3);
});
