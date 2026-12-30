import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { registerHooks } from 'node:module';
import test from 'node:test';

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

for (const preserve of [false, true]) {
	test('search and details follow manifest preserveEnie=' + preserve, async (t) => {
		const root = await mkdtemp(join(tmpdir(), 'texoro-enie-'));
		t.after(() => rm(root, { recursive: true, force: true }));
		const input = join(root, 'texts');
		const output = join(root, 'index');
		const raw = 'pena peña';
		await mkdir(input);
		await writeFile(join(input, 'obra.txt'), raw);
		execFileSync(process.execPath, [
			'scripts/build-search-index.mjs', '--input', input, '--output', output,
			'--workers', '1', preserve ? '--preserve-enie' : '--no-preserve-enie'
		]);
		const engine = new TexoroSearchEngine({
			indexLoader: async (name) => JSON.parse(await readFile(join(output, name), 'utf8')),
			textLoader: async () => raw,
			cacheInIndexedDb: false
		});
		const metadata = new Map([['obra', { id: 'obra', title: 'Obra' }]]);
		const found = await engine.search('peña', metadata, { structuredQuery: { main: 'peña' } });
		assert.equal(found.totalOccurrences, preserve ? 1 : 2);
		const [result] = found.results;
		const detail = await engine.getOccurrencesForMatch(result, result.matches[0]);
		assert.deepEqual(detail.items.map(item => item.tokenIndex), preserve ? [2] : [1, 2]);
	});
}
