import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';
import { buildSnippet } from '../src/lib/search/normalize.ts';

const hooks = registerHooks({
	resolve(specifier, context, nextResolve) {
		if (context.parentURL?.endsWith('.ts') && specifier.startsWith('./') && !specifier.endsWith('.ts')) {
			return nextResolve(specifier + '.ts', context);
		}
		return nextResolve(specifier, context);
	}
});
const { TexoroSearchEngine } = await import('../src/lib/search/engine.ts');
hooks.deregister();

async function excerpt(raw, options) {
	const index = {
		'manifest.json': { indexVersion: 'test' },
		'works.json': { indexVersion: 'test', works: [[1, 'poema', 3, 'poema.txt']] },
		'vocab.json': { indexVersion: 'test' }
	};
	const engine = new TexoroSearchEngine({
		indexLoader: async (name) => index[name],
		textLoader: async () => raw,
		cacheInIndexedDb: false
	});
	const { items } = await engine.getOccurrencesForMatch(
		{ docId: 1, workId: 'poema' }, { kind: 'term', source: 'amor' }, options
	);
	const { snippet, highlights } = items[0];
	const [{ start, end }] = highlights;
	assert.equal(snippet.slice(start, end), 'amor');
	return snippet;
}

test('character context never cuts a surrogate pair at either edge', async () => {
	const raw = 'a🌙 amor 🌙b';
	assert.equal(buildSnippet(raw, 4, 8, 2), '... amor ...');
	assert.equal(buildSnippet(raw, 4, 8, 3), '... 🌙 amor 🌙 ...');
	assert.equal(await excerpt(raw, { snippetRadius: 2 }), '... amor ...');
	assert.equal(await excerpt(raw, { snippetRadius: 3 }), '... 🌙 amor 🌙 ...');
});

test('whitespace-only lines do not consume line context or shift highlights', async () => {
	const raw = 'luz\r\n  \t\r\n  amor\r\n\u00a0\r\nvida\r\n   ';
	assert.equal(await excerpt(raw, { snippetMode: 'lines', lineContext: 1 }), 'luz\n  amor\nvida');
	assert.equal(await excerpt(raw, { snippetMode: 'lines', lineContext: 2 }), 'luz\n  amor\nvida');
});
