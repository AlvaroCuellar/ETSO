import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { compilePattern } from '../src/lib/search/normalize.ts';
import { readLocalTexoroFrequencyJson } from '../src/lib/server/texoro-frequency-index.ts';

const hooks = registerHooks({
	resolve(specifier, context, next) {
		if (context.parentURL?.endsWith('.ts') && specifier.startsWith('./') && !specifier.endsWith('.ts')) {
			return next(specifier + '.ts', context);
		}
		return next(specifier, context);
	}
});
const { TexoroSearchEngine } = await import('../src/lib/search/engine.ts');
hooks.deregister();

function strings(alphabet, max) {
	let part = [''];
	const all = [...part];
	for (let n = 0; n < max; n++) {
		part = part.flatMap(s => alphabet.map(letter => s + letter));
		all.push(...part);
	}
	return all;
}

test('matchers agree with Unicode glob semantics, including empty and repeated stars', () => {
	const words = strings(['a','ñ','𐐨'], 4);
	for (const pat of strings(['a','ñ','𐐨','?','*'], 4)) {
		const match = compilePattern(pat);
		const expected = new RegExp('^' + pat.replaceAll('*', '.*').replaceAll('?', '.') + '$', 'u');
		for (const word of words) assert.equal(match(word), expected.test(word), pat + ' ' + word);
	}
});

test('dictionary routing, phrases, details, frequency projection and retries', async t => {
	const root = await mkdtemp(join(tmpdir(), 'etso-glob-'));
	t.after(() => rm(root, { recursive: true, force: true }));
	const input = join(root, 'texts'), output = join(root, 'index');
	await mkdir(input);
	const raw = 'amor vida clara amor fuente ovejuna fuente ona fuente orina fuente\fovejana fuente ovejuna ñ 𐐨';
	const sections = raw.split('\f').map(s => s.split(' '));
	await writeFile(join(input, 'sample.txt'), raw);
	execFileSync(process.execPath, ['scripts/build-search-index.mjs', '--input', input, '--output', output,
		'--workers','1','--compact','--vocab-shard-target-bytes','90','--postings-shard-target-bytes','32']);
	const run = (engine, main, options = {}) => engine.search(main, new Map(), { structuredQuery: { main }, ...options });
	const fixture = ({ frequencyOnly = false, fail = '', legacy = false } = {}) => {
		const reads = [];
		const engine = new TexoroSearchEngine({ cacheInIndexedDb: false, shardCacheMaxBytes: 0,
			frequencyOnly, textLoader: async () => raw, indexLoader: async name => {
				reads.push(name);
				if (name === fail) { fail = ''; throw new Error('test failure'); }
				const data = JSON.parse(frequencyOnly ? await readLocalTexoroFrequencyJson(output, name)
					: await readFile(join(output, name), 'utf8'));
				if (legacy && name === 'manifest.json') for (const s of data.shards.positions) delete s.termsCount;
				if (legacy && name === 'vocab.json') for (const s of data.shards) delete s.maxTermId;
				return data;
			}
		});
		return { engine, reads };
	};
	const query = 'fuente o*na';
	const {engine, reads} = fixture();
	const res = await run(engine, query);
	assert.equal(res.totalOccurrences, 4);
	assert.ok(!reads.includes('wildcard-lengths.json') && !reads.includes('kgrams.json'));
	assert.ok(reads.filter(s => s.startsWith('vocab-shards/')).length <
		JSON.parse(await readFile(join(output, 'vocab.json'))).shards.length);
	assert.equal((await run(fixture({legacy:true}).engine, query)).totalOccurrences, 4);
	const phrase = await run(engine, 'vida * amor', {includeSnippets:true, snippetRadius:2});
	assert.match(phrase.results[0].snippet, /vida clara amor/);
	const sample = ['*','**','*?','?*','*?*','?','??','*na','*vej*','o*na','o**na','o??*a','o?a','*e?u*','ñ','𐐨','fuente','f*','z*'];
	const frequency = fixture({frequencyOnly:true});
	for (const main of [...sample, ...sample.map(p => 'fuente ' + p), ...sample.map(p => p + ' fuente'),
		'* *','* * *','* fuente *','f* o?*na','* ??? *','? ?','* * amor','o*na fuen* o*na']) {
		const patterns = main.split(' ').map(p => new RegExp('^' + p.replaceAll('*','.*').replaceAll('?','.') + '$','u'));
		const expected = sections.reduce((total, words) => total + words.filter((_, i) =>
			i + patterns.length <= words.length && patterns.every((r, j) => r.test(words[i+j]))).length, 0);
		const found = await run(engine, main);
		assert.equal(found.totalOccurrences, expected, main);
		if (expected) {
			const row = found.results[0];
			assert.equal((await engine.getOccurrencesForMatch(row, row.matches[0])).count, expected, main);
		}
		if (patterns.length === 1) assert.equal((await run(frequency.engine, main)).totalOccurrences, expected, main);
	}
	assert.ok(!frequency.reads.some(name => name.startsWith('positions/')));
	const any = fixture();
	assert.equal((await run(any.engine, '*')).totalOccurrences, 16);
	assert.equal((await run(any.engine, '* *')).totalOccurrences, 14);
	assert.ok(!any.reads.some(path => path.includes('/') || path === 'wildcard-lengths.json'));
	assert.equal((await run(engine, '*', {structuredQuery:{main:'*',additionalMode:'globalAny',additionalTerms:['o*na','fuente']}})).totalOccurrences, 16);
	const retry = fixture({fail:'kgrams.json'});
	await assert.rejects(retry.engine.warmupWildcardSupport(), /test failure/);
	await retry.engine.warmupWildcardSupport();
	assert.equal(retry.reads.filter(name => name === 'kgrams.json').length, 2);
});
