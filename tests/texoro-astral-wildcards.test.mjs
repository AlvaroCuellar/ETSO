import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, mkdir, readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import ts from 'typescript';

test('question marks match one Unicode code point in UTF-16 length buckets', async () => {
 const root = await mkdtemp(join(tmpdir(), 'etso-astral-'));
 let server;
 try {
  const input = join(root, 'texts'), output = join(root, 'index'), modules = join(root, 'modules');
  await mkdir(input); await mkdir(modules);
  const texts = new Map([['sample', 'ab𐐨c abxc abxxc ab𐐨𐐨c ab𐐨yc ab𐐨xyc']]);
  for (const [id, raw] of texts) await writeFile(join(input, `${id}.txt`), raw);
  execFileSync(process.execPath, ['scripts/build-search-index.mjs', '--input', input, '--output', output, '--workers', '1', '--compact'], { stdio: 'pipe' });
  const works = JSON.parse(await readFile(join(output, 'works.json'), 'utf8'));
  for (const name of await readdir('src/lib/search')) {
   if (!name.endsWith('.ts')) continue;
   const code = ts.transpileModule(await readFile(join('src/lib/search', name), 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
   await writeFile(join(modules, name.replace(/\.ts$/, '.mjs')), code.replace(/(from\s+['"])(\.\/[^'"]+)(['"])/g, '$1$2.mjs$3'));
  }
  const { TexoroSearchEngine } = await import(pathToFileURL(join(modules, 'engine.mjs')).href);
  server = createServer(async (request, response) => {
   try { response.end(await readFile(join(output, new URL(request.url, 'http://local').pathname))); }
   catch { response.writeHead(404).end(); }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const engine = new TexoroSearchEngine({ indexBaseUrl: `http://127.0.0.1:${server.address().port}`, textLoader: async (id) => texts.get(id.replace(/\.txt$/, '')), cacheInIndexedDb: false });
  const attribution = { groups: [], connector: 'and' };
  const metadata = new Map(works.works.map((row) => [row[1], { id: row[1], inAuthorshipExam: false, title: row[1], titleVariants: [], slug: row[1], genre: 'Comedia', textState: '', shortSummary: '', textLinks: [], traditionalAttribution: attribution, stylometryAttribution: attribution }]));
  for (const [main, expected] of [['ab?c', 2], ['ab??c', 3], ['ab𐐨?c', 2], ['ab𐐨*?c', 3]]) {
   const found = await engine.search(main, metadata, { structuredQuery: { main } });
   assert.equal(found.totalOccurrences, expected, main);
   const result = found.results[0];
   const detail = await engine.getOccurrencesForMatch(result, result.matches[0]);
   assert.equal(detail.items.length, expected, main);
  }
 } finally {
  server?.close();
  await rm(root, { recursive: true, force: true });
 }
});
