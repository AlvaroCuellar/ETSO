import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const compile = (source) => ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
}).outputText;
const serverSource = await readFile(new URL('../src/lib/server/texoro-runtime.ts', import.meta.url), 'utf8');
const serverFunction = serverSource.slice(serverSource.indexOf('const getServerTexoroEngineOnce'));
const catalogueRefresh = serverSource.slice(serverSource.indexOf('let refreshedCatalogIndexVersion'), serverSource.indexOf('export const toTexoroWorkMeta'));
const metadataFunction = serverSource.slice(serverSource.indexOf('export const getTexoroWorkMeta'), serverSource.indexOf('export const getTexoroOptions'));
const checkInterval = serverSource.match(/const ENGINE_VERSION_CHECK_MS = ([\d_]+);/)[1];
const statsFunction = serverSource.slice(serverSource.indexOf('export const getTexoroStats'), serverSource.indexOf('const getServerTexoroEngineOnce'));
const serverFactory = compile(`let engine = null; let enginePromise = null; let engineVersionCheckedAt = 0;
const compactCacheBytes = 24 * 1024 * 1024; const ENGINE_VERSION_CHECK_MS = ${checkInterval}; const TEXORO_GLOBAL_CACHE_MS = 600000;
let cachedTexoroStats = null; let cachedTexoroWorkMeta = null; let cachedTexoroOptions = null;
${catalogueRefresh}
${metadataFunction}
const countAttributedAuthors = works => works.length;
${statsFunction}
${serverFunction}`);

class TexoroIndexReleaseMissingError extends Error {
  constructor(indexVersion) {
    super('missing index file');
    this.indexVersion = indexVersion;
  }
}

const serverFixture = () => {
  const state = {
    now: 1000, version: 'v1', creations: 0, initializations: 0, manifestLoads: 0, searches: 0,
    failInitialize: false, versionDuringInitialize: null, retiredVersions: new Set(),
    failCatalogRefresh: false, catalogReads: 0, textCacheClears: 0, manifestGate: null, searchGate: null,
    publishedWorks: [{id:'one'}], snapshotWorks: [{id:'one'}]
  };
  const makeManifest = () => ({
    indexVersion: state.version,
    normalization: { preserveEnie: state.version === 'v1' },
    stats: { works: state.publishedWorks.length }
  });
  class Engine {
    manifest = null;
    constructor() { state.creations++; }
    async initialize() {
      state.initializations++;
      await Promise.resolve();
      if (state.failInitialize) throw new Error('publication incomplete');
      this.manifest = makeManifest();
      if (state.versionDuringInitialize) {
        state.version = state.versionDuringInitialize;
        state.versionDuringInitialize = null;
        throw new TexoroIndexReleaseMissingError(this.manifest.indexVersion);
      }
    }
    canSearchWithoutCatalog(options) { return state.allowOverlap && !options.genres?.length; }
    async search(query, metadata, options) {
      state.searches++;
      await state.searchGate;
      if (state.retiredVersions.has(this.manifest.indexVersion)) {
        throw new TexoroIndexReleaseMissingError(this.manifest.indexVersion);
      }
      if (state.allowOverlap) {
        const allResults = state.publishedWorks.map(({id}) => ({workId:id, meta:metadata.get(id)}));
        return {results:allResults.slice(0, 1), allResults, elapsedMs:12};
      }
      const results = Array.from(metadata.keys());
      return {
        results,
        allResults: results.map((workId) => ({ workId, snippet: options.includeSnippets ? 'texto' : undefined })),
        elapsedMs: 12
      };
    }
  }
  const exports = {};
  new Function('exports', 'Date', 'TexoroSearchEngine', 'TexoroIndexReleaseMissingError', 'fetchIndexManifest', 'readPrivateTexoroIndexJson', 'readPrivateTextByTextKey', 'process', 'refreshCatalogSnapshot', 'getAllWorks', 'toTexoroWorkMeta', 'buildWorkMetaMap', 'clearPrivateTextCache', serverFactory)(
    exports, { now: () => state.now }, Engine, TexoroIndexReleaseMissingError,
    async () => { state.manifestLoads++; const manifest = makeManifest(); await state.manifestGate; return manifest; },
    async () => { throw new Error('No index access allowed'); }, () => {}, { env: {} },
    async () => { state.catalogReads++; await state.catalogGate; if (state.failCatalogRefresh) throw new Error('Turso temporarily unavailable'); state.snapshotWorks = state.publishedWorks.slice(); },
    async () => state.snapshotWorks, (work) => work, (works) => new Map(works.map((w) => [w.id, w])), () => { state.textCacheClears++; }
  );
  return { state, context: exports.getTexoroContextEngine, stats: exports.getTexoroStats, get: exports.getServerTexoroEngine, metadata: exports.getTexoroWorkMeta, search: exports.searchTexoro };
};

test('server shares initialization and version checks, retains matching index and refreshes after 60 seconds', async () => {
  const { state, get } = serverFixture();
  const first = await Promise.all([get(), get(), get()]);
  assert.equal(state.creations, 1);
  assert.equal(first[0], first[1]);
  assert.equal(state.catalogReads, 1);
  assert.equal(state.textCacheClears, 1);
  state.version = 'v2';
  state.now += 59_999;
  assert.equal(await get(), first[0]);
  assert.equal(state.manifestLoads, 0);
  state.now++;
  const fresh = await Promise.all([get(), get(), get()]);
  assert.equal(state.manifestLoads, 1);
  assert.equal(state.creations, 2);
  assert.equal(fresh[0], fresh[1]);
  assert.equal(fresh[0].manifest.indexVersion, 'v2');
  state.now += 60_000;
  assert.equal(await get(), fresh[0]);
  assert.equal(state.manifestLoads, 2);
  assert.equal(state.creations, 2);
  assert.equal(state.catalogReads, 2);
  assert.equal(state.textCacheClears, 2);
});

test('failed server refresh releases its promise for the next request', async () => {
  const { state, get } = serverFixture();
  await get();
  state.now += 60_000;
  state.version = 'v2';
  state.failInitialize = true;
  await assert.rejects(get(), /publication incomplete/);
  state.failInitialize = false;
  assert.equal((await get()).manifest.indexVersion, 'v2');
});

test('initialization retries against the active release when its pinned release is removed', async () => {
  const { state, get } = serverFixture();
  state.versionDuringInitialize = 'v2';
  assert.equal((await get()).manifest.indexVersion, 'v2');
  assert.equal(state.initializations, 2);
  assert.equal(state.manifestLoads, 1);
  assert.equal(state.catalogReads, 1);
});

test('searches missing shards share recovery and only retry against a different release', async () => {
  const { state, get, search } = serverFixture();
  await get();
  state.retiredVersions.add('v1');
  state.version = 'v2';
  const results = await Promise.all([search('amor'), search('luz')]);
  assert.deepEqual(results.map((result) => result.indexVersion), ['v2', 'v2']);
  assert.equal(state.manifestLoads, 1);
  assert.equal(state.creations, 2);
  assert.equal(state.searches, 4);

  state.retiredVersions.add('v2');
  await assert.rejects(search('noche'), TexoroIndexReleaseMissingError);
  assert.equal(state.manifestLoads, 2);
  assert.equal(state.creations, 2);
  assert.equal(state.searches, 5);
});

test('recovery rechecks a version check that began before the release was removed', async () => {
  const { state, get, search } = serverFixture();
  await get();
  let resumeSearch;
  state.searchGate = new Promise((resolve) => { resumeSearch = resolve; });
  const pendingSearch = search('amor');
  await new Promise(setImmediate);
  assert.equal(state.searches, 1);

  state.now += 60_000;
  let finishCheck;
  state.manifestGate = new Promise((resolve) => { finishCheck = resolve; });
  const checkingOldVersion = get();
  assert.equal(state.manifestLoads, 1);

  state.retiredVersions.add('v1');
  state.version = 'v2';
  resumeSearch();
  await new Promise(setImmediate);
  finishCheck();
  assert.equal((await checkingOldVersion).manifest.indexVersion, 'v1');
  assert.equal((await pendingSearch).indexVersion, 'v2');
  assert.equal(state.manifestLoads, 2);
  assert.equal(state.searches, 2);
});

test('exact search reuse expires and follows catalogue snapshots and index versions', async () => {
  const { state, search } = serverFixture();
  assert.equal((await search('amor')).elapsedMs, 12);
  assert.equal((await search('amor')).elapsedMs, 0);
  assert.equal((await search('amor', { genres: ['Comedia'] })).elapsedMs, 12);
  assert.equal(state.searches, 2);

  state.now += 20_001;
  assert.equal((await search('amor')).elapsedMs, 12);
  state.snapshotWorks = [{ id: 'two' }];
  assert.deepEqual((await search('amor')).results, ['two']);

  state.now = 60_999;
  assert.equal((await search('amor')).indexVersion, 'v1');
  assert.equal((await search('amor')).elapsedMs, 0);
  state.version = 'v2';
  state.publishedWorks = [{ id: 'three' }];
  state.now++;
  const refreshed = await search('amor');
  assert.equal(refreshed.indexVersion, 'v2');
  assert.deepEqual(refreshed.results, ['three']);
  assert.equal(refreshed.elapsedMs, 12);
});

test('responses with text snippets and broad result lists bypass response caching', async () => {
  const narrow = serverFixture();
  await narrow.search('amor', { includeSnippets: true });
  await narrow.search('amor', { includeSnippets: true });
  assert.equal(narrow.state.searches, 2);

  const broad = serverFixture();
  broad.state.publishedWorks = Array.from({ length: 97 }, (_, index) => ({ id: String(index) }));
  assert.equal((await broad.search('amor')).allResults.length, 97);
  await broad.search('amor');
  assert.equal(broad.state.searches, 2);
});

const clientSource = await readFile(new URL('../src/lib/search/texoro-client-worker.ts', import.meta.url), 'utf8');
const clientFactory = compile(clientSource.replaceAll('import.meta.url', JSON.stringify('https://test.invalid/worker-client.js')));
const mismatch = () => ({ ok: false, error: 'Index version mismatch for vocab.json: expected v1, got v2' });
const clientFixture = () => {
  const state = { version: 'v1', engineVersion: '', requests: [], inits: 0, initialMismatches: 0, persistentMismatch: false, expectedIds: ['one'] };
  class Worker {
    terminate() {}
    postMessage(request) {
      state.requests.push(request);
      const response = (async () => {
        if (request.action === 'init') {
          state.inits++;
          if (state.initialMismatches-- > 0) return mismatch();
          await Promise.resolve();
          state.engineVersion = state.version;
          return { ok: true, result: { manifest: { indexVersion: state.version }, missingWorkIds: state.expectedIds.filter((id) => !request.worksMeta.some((w) => w.id === id)) } };
        }
        const engineVersion = state.engineVersion;
        await Promise.resolve();
        if (state.persistentMismatch || engineVersion !== state.version) return mismatch();
        return { ok: true, result: { execution: { indexVersion: state.engineVersion } } };
      })();
      response.then((value) => this.onmessage({ data: { id: request.id, ...value } }));
    }
  }
  const exports = {};
  new Function('exports', 'Worker', 'globalThis', clientFactory)(exports, Worker, globalThis);
  return { state, api: exports, config: { indexBaseUrl: 'https://test.invalid/search', worksMeta: [{ id: 'one', title: 'One' }] } };
};

test('worker reuse includes fresh index version, preserves metadata invalidation and coalesces concurrent init', async () => {
  const { state, api, config } = clientFixture();
  await Promise.all([api.initializeTexoroClientWorker({ ...config, indexVersion: 'v1' }), api.initializeTexoroClientWorker({ ...config, indexVersion: 'v1' })]);
  assert.equal(state.inits, 1);
  await api.initializeTexoroClientWorker({ ...config, indexVersion: 'v1' });
  assert.equal(state.inits, 1);
  state.version = 'v2';
  await Promise.all([api.initializeTexoroClientWorker({ ...config, indexVersion: 'v2' }), api.initializeTexoroClientWorker({ ...config, indexVersion: 'v2' })]);
  assert.equal(state.inits, 2);
  await api.initializeTexoroClientWorker({ ...config, worksMeta: [{ id: 'one', title: 'Changed' }], indexVersion: 'v2' });
  assert.equal(state.inits, 3);
});

test('concurrent outdated requests share one worker refresh and each retry once', async () => {
  const { state, api, config } = clientFixture();
  await api.initializeTexoroClientWorker({ ...config, indexVersion: 'v1' });
  state.version = 'v2';
  const result = await Promise.all([api.requestTexoroClientWorker({ action: 'search', query: 'amor' }), api.requestTexoroClientWorker({ action: 'search', query: 'muerte' })]);
  assert.equal(state.inits, 2);
  assert.equal(state.requests.filter((r) => r.action === 'search').length, 4);
  assert.ok(result.every((r) => r.execution.indexVersion === 'v2'));
  assert.equal(api.getTexoroClientWorkerManifest().indexVersion, 'v2');
});

test('persistent mismatch is returned after one retry and does not loop', async () => {
  const { state, api, config } = clientFixture();
  await api.initializeTexoroClientWorker({ ...config, indexVersion: 'v1' });
  state.version = 'v2';
  state.persistentMismatch = true;
  await assert.rejects(api.requestTexoroClientWorker({ action: 'search', query: 'amor' }), /Index version mismatch/);
  assert.equal(state.inits, 2);
  assert.equal(state.requests.filter((r) => r.action === 'search').length, 2);
});

test('initial publication mismatch retries once and still coalesces concurrent callers', async () => {
  const { state, api, config } = clientFixture();
  state.version = 'v2';
  state.initialMismatches = 1;
  const result = await Promise.all([api.initializeTexoroClientWorker({ ...config, indexVersion: 'v1' }), api.initializeTexoroClientWorker({ ...config, indexVersion: 'v1' })]);
  assert.equal(state.inits, 2);
  assert.ok(result.every((r) => r.indexVersion === 'v2'));
});


test('new-version search waits for one shared catalogue refresh and includes the new work', async () => {
  const { state, get, metadata, search } = serverFixture();
  await get();
  assert.deepEqual(await metadata(), [{ id: 'one' }]);
  state.version = 'v2';
  state.publishedWorks = [{ id: 'one' }, { id: 'two' }];
  state.now += 60_000;
  const results = await Promise.all([search('amor'), search('muerte')]);
  assert.ok(results.every((result) => result.results.includes('two')));
  assert.ok(results.every((result) => result.indexVersion === 'v2' && result.preserveEnie === false));
  assert.equal(state.catalogReads, 2);
  assert.deepEqual(await metadata(), state.publishedWorks);
  state.now += 60_000;
  await Promise.all([search('amor'), search('muerte')]);
  assert.equal(state.catalogReads, 2);
});

test('explicit metadata refresh requires actual R2 version and deduplicates the event', async () => {
  const { state, metadata } = serverFixture();
  await metadata();
  await metadata('v1');
  await metadata('arbitrary-version');
  assert.equal(state.catalogReads, 1);
  state.version = 'v2';
  state.publishedWorks = [{ id: 'one' }, { id: 'two' }];
  const results = await Promise.all([metadata('v2'), metadata('v2')]);
  assert.ok(results.every((works) => works.length === 2));
  assert.equal(state.catalogReads, 2);
  await metadata('v2');
  assert.equal(state.catalogReads, 2);
});

test('metadata refresh replaces stale work IDs even when the work count is unchanged', async () => {
  const { state, metadata } = serverFixture();
  assert.deepEqual(await metadata(), [{id:'one'}]);
  state.version = 'v2';
  state.publishedWorks = [{id:'two'}];
  const results = await Promise.all([metadata('v2'), metadata('v2')]);
  assert.ok(results.every((works) => works[0].id === 'two'));
  assert.equal(state.catalogReads, 1);
  await metadata('v2');
  await metadata('invented-v3');
  assert.equal(state.catalogReads, 1);
});

test('failed catalogue refresh does not mark new index coherent and preserves old metadata', async () => {
  const { state, get, metadata } = serverFixture();
  await get();
  assert.deepEqual(await metadata(), [{id:'one'}]);
  state.now += 60_000;
  state.version = 'v2';
  state.publishedWorks = [{id:'two'}];
  state.failCatalogRefresh = true;
  await assert.rejects(get(), /Turso temporarily unavailable/);
  assert.equal(state.textCacheClears, 1);
  assert.deepEqual(await metadata(), [{id:'one'}]);
  state.failCatalogRefresh = false;
  assert.equal((await get()).manifest.indexVersion, 'v2');
  assert.deepEqual(await metadata(), [{id:'two'}]);
  assert.equal(state.catalogReads, 3);
  assert.equal(state.textCacheClears, 2);
});

test('first server engine refreshes a catalogue loaded before publication by another page', async () => {
  const {state,metadata,search} = serverFixture();
  assert.deepEqual(await metadata(), [{id:'one'}]);
  state.version = 'v2';
  state.publishedWorks = [{id:'two'}];
  const results = await Promise.all([search('amor'),search('muerte')]);
  assert.ok(results.every((result) => result.results.length === 1 && result.results[0] === 'two'));
  assert.deepEqual(await metadata(), [{id:'two'}]);
  assert.equal(state.catalogReads, 1);
  assert.equal(state.textCacheClears, 1);
  await search('amor');
  assert.equal(state.catalogReads, 1);
  assert.equal(state.textCacheClears, 1);
});

test('worker requests fresh metadata only when new index has missing work IDs', async () => {
  const { state, api, config } = clientFixture();
  let metadataLoads = 0;
  config.refreshWorksMeta = async (version) => {
    assert.equal(version, 'v2');
    metadataLoads++;
    return [{ id: 'one' }, { id: 'two' }];
  };
  await api.initializeTexoroClientWorker({ ...config, indexVersion: 'v1' });
  assert.equal(metadataLoads, 0);
  state.version = 'v2';
  state.expectedIds.push('two');
  await Promise.all([api.initializeTexoroClientWorker({ ...config, indexVersion: 'v2' }), api.initializeTexoroClientWorker({ ...config, indexVersion: 'v2' })]);
  assert.equal(metadataLoads, 1);
  assert.ok(state.requests.at(-1).worksMeta.some((w) => w.id === 'two'));
  await api.requestTexoroClientWorker({ action: 'search', query: 'amor' });
  assert.equal(metadataLoads, 1);
});

test('persistent missing metadata is surfaced after one refresh', async () => {
  const { state, api, config } = clientFixture();
  state.expectedIds.push('two');
  let metadataLoads = 0;
  config.refreshWorksMeta = async () => { metadataLoads++; return config.worksMeta; };
  await assert.rejects(api.initializeTexoroClientWorker(config), /metadata mismatch after one refresh/);
  assert.equal(metadataLoads, 1);
  assert.equal(state.inits, 2);
});

const catalogSource = await readFile(new URL('../src/lib/server/catalog-runtime.ts', import.meta.url), 'utf8');
const snapshotFunctions = catalogSource.slice(catalogSource.indexOf('const refreshSnapshot ='), catalogSource.indexOf('const distancesBySnapshot'));
const snapshotFactory = compile(`
let cachedSnapshot = { works: [{id:'old'}] }; let cachedAt = 1000; let cachedSnapshotPromise = null;
const CACHE_MS = 600000; const SLOW_SNAPSHOT_LOG_MS = 999999;
${snapshotFunctions}
exports.getSnapshot = getSnapshot;
`);
const snapshotFixture = () => {
  const state = {now:1001, reads:0, resolve:null, reject:null};
  const exports = {};
  new Function('exports', 'Date', 'console', 'createSnapshot', snapshotFactory)(
    exports, {now:() => state.now}, {warn(){}, error(){}},
    () => { state.reads++; return new Promise((resolve,reject) => {state.resolve=resolve;state.reject=reject;}); }
  );
  return {state, api:exports};
};

test('failed strict catalogue refresh shares reads and retains the valid snapshot for other pages', async () => {
  const {state,api} = snapshotFixture();
  const refreshes = Promise.allSettled([api.refreshCatalogSnapshot(),api.refreshCatalogSnapshot()]);
  assert.equal(state.reads, 1);
  assert.deepEqual(await api.getSnapshot(), {works:[{id:'old'}]});
  state.reject(new Error('Turso temporarily unavailable'));
  const results = await refreshes;
  assert.ok(results.every((result) => result.status === 'rejected'));
  assert.deepEqual(await api.getSnapshot(), {works:[{id:'old'}]});
  assert.equal(state.reads, 1);
});

test('strict index update joins regular catalogue refresh without issuing a second read', async () => {
  const {state,api} = snapshotFixture();
  state.now += 600000;
  assert.deepEqual(await api.getSnapshot(), {works:[{id:'old'}]});
  const strictRefresh = api.refreshCatalogSnapshot();
  assert.equal(state.reads, 1);
  state.resolve({works:[{id:'new'}]});
  await strictRefresh;
  assert.deepEqual(await api.getSnapshot(), {works:[{id:'new'}]});
  assert.equal(state.reads, 1);
});

test('context-only requests never require Turso, including after an index rollover', async () => {
  const { state, context, search } = serverFixture();
  state.failCatalogRefresh = true;
  assert.equal((await context()).manifest.indexVersion, 'v1');
  state.now += 60_000;
  state.version = 'v2';
  state.publishedWorks = [{id:'two'}];
  assert.equal((await context()).manifest.indexVersion, 'v2');
  assert.equal(state.catalogReads, 0);
  await assert.rejects(search('luz'), /Turso temporarily unavailable/);
  assert.equal(state.searches, 0);
  state.failCatalogRefresh = false;
  assert.deepEqual((await search('luz')).results, ['two']);
  assert.equal(state.catalogReads, 2);
});

test('concurrent preview and search share the engine but search requires current metadata', async () => {
  const { state, context, search } = serverFixture();
  state.publishedWorks = [{id:'new'}];
  const [, result] = await Promise.all([context(), search('luz')]);
  assert.deepEqual(result.results, ['new']);
  assert.equal(state.creations, 1);
  assert.equal(state.catalogReads, 1);
});

test('statistics, metadata and search share one catalogue reconstruction per version', async () => {
  const { state, stats, metadata, search } = serverFixture();
  await stats();
  await Promise.all([metadata('v1'), search('amor'), stats()]);
  assert.equal(state.catalogReads, 1);
  state.version = 'v2';
  state.publishedWorks = [{id:'two'}];
  await metadata('v2');
  assert.equal((await stats()).indexVersion, 'v2');
  assert.deepEqual((await search('amor')).results, ['two']);
  assert.equal(state.catalogReads, 2);
});

test('cold search overlaps catalogue reads only without metadata filters, and hydrates every row', async () => {
  for (const options of [{}, {genres:['Comedia']}, {includeSnippets:true}]) {
    const { state, search } = serverFixture();
    state.allowOverlap = true;
    state.publishedWorks = [{id:'two'}, {id:'three'}];
    let release;
    state.catalogGate = new Promise(resolve => { release = resolve; });
    const pending = search('vida', options);
    await new Promise(setImmediate);
    assert.equal(state.catalogReads, 1);
    assert.equal(state.searches, options.genres || options.includeSnippets ? 0 : 1);
    release();
    const result = await pending;
    assert.deepEqual(result.results[0].meta, state.publishedWorks[0]);
    assert.deepEqual(result.allResults.map(row => row.meta), state.publishedWorks);
    assert.equal(state.searches, 1);
  }
});

test('early positional results cannot be served or cached after catalogue failure', async () => {
  const { state, search } = serverFixture();
  state.allowOverlap = true;
  state.failCatalogRefresh = true;
  await assert.rejects(search('vida'), /Turso temporarily unavailable/);
  state.failCatalogRefresh = false;
  state.publishedWorks = [{id:'two'}];
  const result = await search('vida');
  assert.equal(state.searches, 2);
  assert.deepEqual(result.results[0].meta, {id:'two'});
});
