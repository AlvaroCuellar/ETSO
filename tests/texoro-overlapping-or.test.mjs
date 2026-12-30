import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, mkdir, readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { readLocalTexoroFrequencyJson } from '../src/lib/server/texoro-frequency-index.ts';
import ts from 'typescript';

test('OR counts overlapping forms once per work and retains per-pattern hits', async () => {
 const root = await mkdtemp(join(tmpdir(), 'etso-overlap-'));
 try {
  const input = join(root, 'texts'), output = join(root, 'index'), modules = join(root, 'modules');
  await mkdir(input); await mkdir(modules);
  await writeFile(join(input, 'a.txt'), 'amor amor amores dolor');
  await writeFile(join(input, 'b.txt'), 'amores amoroso');
  execFileSync(process.execPath, ['scripts/build-search-index.mjs', '--input', input, '--output', output, '--workers', '1', '--compact'], { stdio: 'pipe' });
  for (const name of await readdir('src/lib/search')) {
   if (!name.endsWith('.ts')) continue;
   const code = ts.transpileModule(await readFile(join('src/lib/search', name), 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
   await writeFile(join(modules, name.replace(/\.ts$/, '.mjs')), code.replace(/(from\s+['"])(\.\/[^'"]+)(['"])/g, '$1$2.mjs$3'));
  }
  const { TexoroSearchEngine } = await import(pathToFileURL(join(modules, 'engine.mjs')).href);
  for (const frequencyOnly of [false, true]) {
   const engine = new TexoroSearchEngine({
    frequencyOnly, cacheInIndexedDb: false,
    indexLoader: async path => JSON.parse(frequencyOnly
     ? await readLocalTexoroFrequencyJson(output, path)
     : await readFile(join(output, path), 'utf8'))
   });
   const search = (main, ...additionalTerms) => engine.search(main, new Map(), {
    limit: 1, structuredQuery: { main, additionalMode: 'globalAny', additionalTerms }
   });
   if (!frequencyOnly) {
    const phrase = await search('amor amor', 'amor amor*');
    assert.equal(phrase.totalOccurrences, 2);
    assert.deepEqual(phrase.results[0].matches.map(m => m.occurrences), [1,2]);
   }
   const result = await search('amor', 'amor*');
   assert.equal(result.totalOccurrences, 5);
   assert.equal(result.results.length, 1);
   assert.equal(result.positionsShardLoads, 0);
   assert.equal(result.textLoads, 0);
   const a = result.allResults.find(row => row.workId === 'a');
   assert.equal(a.totalOccurrences, 3);
   assert.deepEqual(a.matches.map(match => [match.source, match.occurrences]), [['amor', 2], ['amor*', 3]]);
   assert.equal((await search('amor*', '*or', 'amor')).totalOccurrences, 6);
   assert.equal((await search('amor', 'dolor')).totalOccurrences, 3);
   assert.equal((await engine.search('amor OR amor*', new Map())).totalOccurrences, 5);
  }
 } finally {
  await rm(root, { recursive: true, force: true });
 }
});
