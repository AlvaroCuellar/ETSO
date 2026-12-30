import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, mkdir, readdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createServer } from 'node:http';
import ts from 'typescript';

test('proximity counts agree with displayed pairs and groups for wildcards, repeated anchors, phrases, orders and sections', async (t) => {
 const root = await mkdtemp(join(tmpdir(), 'etso-proximity-parity-'));
 let server;
 try {
  const input = join(root, 'texts'), output = join(root, 'index'), modules = join(root, 'modules');
  await mkdir(input); await mkdir(modules);
  const texts = new Map([
   ['large', 'y '.repeat(150000) + 'duelos y quebrantos'],
   ['pairs', 'amor amor amores amor\n\f\namor amor'],
   ['pair-phrases', 'luz azul luz azul luz azules luz azul'],
   ['repeated', 'amor amor vida vida vida vida vida vida vida amor amor cielo'],
   ['phrases', 'luz azul amor verde cielo claro luz azul amor verde cielo claro'],
   ['edges', 'luz azul de amor en cielo claro\n\f\nluz azul de la amor en cielo claro\n\f\nluz azul de amor en el cielo claro'],
   ['sections', 'amor amor\n\f\ncielo']
  ]);
  try { texts.set('real', await readFile('deploy/input/private-assets/texts/LEIVA&CORREA_AmorAstuciaYValor(Transk-IMPR).txt', 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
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
  const phrase = 'duelos y quebrantos';
  const exact = await engine.search(phrase, metadata, { structuredQuery: { main: phrase } });
  assert.equal(exact.allResults.find(row => row.workId === 'large')?.matches[0].occurrences, 1);
  const verifyPair = async (id, main, value, order, distance, expected) => {
   const structuredQuery = { main, proximityTerms: [{ value, order, distance }] };
   const found = await engine.search(main, metadata, { workIds: [id], structuredQuery });
   assert.equal(found.totalOccurrences, expected.length, main + ' ' + order + ' ' + value);
   const result = found.results[0];
   const detail = await engine.getOccurrencesForMatch(result, result.matches[0]);
   assert.equal(detail.count, found.totalOccurrences);
   assert.deepEqual(detail.items.map(item => [item.tokenIndex, item.tokenEndIndex]), expected);
  };
  await verifyPair('pairs', 'amor', 'amor*', 'any', 0, [[1, 2], [2, 3], [3, 4], [5, 6]]);
  await verifyPair('pairs', 'amor', 'amor*', 'before', 0, [[1, 2], [3, 4], [5, 6]]);
  await verifyPair('pairs', 'amor', 'amor*', 'after', 0, [[1, 2], [2, 3], [5, 6]]);
  await verifyPair('pairs', 'amor', 'amor', 'any', 0, [[1, 2], [5, 6]]);
  await verifyPair('pairs', 'amor', 'amor', 'any', 1, [[1, 2], [2, 4], [5, 6]]);
  await verifyPair('pair-phrases', '"luz azul"', '"luz azul*"', 'any', 0, [[1, 4], [3, 6], [5, 8]]);
  const verify = async (id, main, terms, expected) => {
   const structuredQuery = { main, proximityMode: 'all', proximityTerms: terms.map(([value, order, distance = 20]) => ({ value, order, distance })) };
   const found = await engine.search(main, metadata, { workIds: [id], structuredQuery });
   assert.equal(found.totalOccurrences, expected, `${id}: search`);
   if (expected === 0) return;
   assert.equal(found.results.length, 1);
   const match = found.results[0].matches.find((item) => item.kind === 'proximityGroup');
   assert.ok(match);
   const detail = await engine.getOccurrencesForMatch(found.results[0], match, { maxItems: 1000 });
   assert.equal(detail.count, found.totalOccurrences, `${id}: count/detail parity`);
   assert.equal(detail.items.length, expected);
   assert.equal(new Set(detail.items.map((item) => JSON.stringify(item.highlights))).size, expected);
   t.diagnostic(`${id}: ${main} / ${terms.map(([value, order]) => `${value}:${order}`).join(', ')} => ${expected}/${detail.count}`);
  };
  // Only the first section has both phrases exactly one token away.
  await verify('edges', 'amor', [['"luz azul"', 'before', 1], ['"cielo claro"', 'after', 1]], 1);
  // A full scan per anchor would visit over 22 billion candidates in each path.
  await verify('large', 'y', [['y', 'before', 0], ['duelos', 'after', 0]], 1);
  // Previously this returned 3 indexed groups but only 2 displayed groups.
  await verify('repeated', 'amor', [['amor', 'any'], ['cielo', 'any']], 2);
  await verify('repeated', 'amor', [['amor', 'after'], ['cielo', 'after']], 3);
  await verify('repeated', 'amor', [['amor', 'before'], ['cielo', 'before']], 0);
  await verify('repeated', 'amor', [['amor', 'before'], ['cielo', 'after']], 3);
  await verify('phrases', '"luz azul"', [['"luz azul"', 'any'], ['"cielo claro"', 'any']], 1);
  await verify('sections', 'amor', [['amor', 'any'], ['cielo', 'any']], 0);
  if (texts.has('real')) {
   // The real audit reproduction previously returned 421 indexed vs 366 displayed.
   await verify('real', 'que', [['que', 'any'], ['de', 'any']], 366);
  } else t.diagnostic('Private real-work fixture unavailable; synthetic regressions still exercised.');
 } finally {
  if (server) await new Promise((resolve) => server.close(resolve));
  await rm(root, { recursive: true, force: true });
 }
});
