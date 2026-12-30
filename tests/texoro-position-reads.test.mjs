import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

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

function fixture() {
	const terms = ['ala', 'alba', 'casa', 'de', 'luz', 'sol'];
	const positions = [
		[[0, [1, 3]]], [[1, [1]]], [[0,[4]]], [[0,[2]], [1,[2]]], [[0,[5]]], [[0,[6]]]
	];
	const shards = terms.map((word, i) => ({
		id:'s' + i, file:'positions/' + i, termMin:word, termMax:word, termsCount:1,
		minTermId:i, maxTermId:i, estimatedBytes:i === 3 ? 9_000_000 : 100 + i
	}));
	const indexVersion = 'v1';
	const index = {
		'manifest.json': { indexVersion, features:{positions:true}, shards:{
			positions:shards, postings:[{id:'p', file:'postings', minTermId:0, maxTermId:5,
				termMin:'ala', termMax:'sol', estimatedBytes:100}]
		}},
		'works.json': { indexVersion, works:[[0,'a','a','a',6,10],[1,'b','b','b',2,3]] },
		'vocab.json': { indexVersion, shards:[{id:'v',file:'vocab',termMin:'ala',termMax:'sol',
			minTermId:0,maxTermId:5,estimatedBytes:200}] },
		vocab: {indexVersion, terms:terms.map((w,i) => [w,i,positions[i].length,positions[i].reduce((n,[,list]) => n+list.length,0),w.length,'p','s'+i])},
		postings: {indexVersion, postings:positions.map((rows,i) => [i,rows.map(([doc,list]) => [doc,list.length])])}
	};
	const reads = [], subsets = [];
	let active = 0, peak = 0;
	const engine = new TexoroSearchEngine({cacheInIndexedDb:false,indexLoader:async (name,version,ids) => {
		reads.push(name);
		if (index[name]) return index[name];
		const id = Number(name.split('/')[1]);
		assert.equal(version,indexVersion);
		peak = Math.max(peak,++active);
		if (ids) subsets.push([...ids]);
		await new Promise(resolve => setImmediate(resolve));
		active--;
		return {indexVersion,positions:[[id,positions[id].filter(([doc]) => !ids || ids.has(doc))
			.map(([doc, tokens]) => [doc,tokens.length,Uint32Array.from(tokens)])]]};
	}});
	return {engine, reads, subsets, peak:() => peak};
}

test('direct manifest lookup, repeated terms and largest-first reads preserve offsets', async () => {
	const {engine, reads, subsets, peak} = fixture();
	const result = await engine.search('"ala de ala casa luz sol"', new Map());
	assert.equal(result.totalOccurrences, 1);
	assert.equal(reads.includes('vocab'), false);
	const files = reads.filter(name => name.startsWith('positions/'));
	assert.equal(files[0], 'positions/3');
	assert.equal(files.length, 5);
	assert.equal(peak(), 3);
	assert.deepEqual(subsets, [[0]]);
});

test('filter before positions, prune irrelevant wildcard forms and retain candidate isolation', async () => {
	const {engine, reads, subsets} = fixture();
	const run = workId => engine.search('"al* de"', new Map(), {workIds:[workId]});
	assert.equal((await run('absent')).totalOccurrences, 0);
	assert.ok(!reads.some(name => name.startsWith('positions/')));
	assert.equal((await run('a')).totalOccurrences, 1);
	assert.ok(!reads.includes('positions/1'));
	assert.equal((await run('b')).totalOccurrences, 1);
	assert.deepEqual(subsets, [[0],[1]]);
	assert.equal((await engine.search('"al* de"', new Map())).totalOccurrences, 2);
});

test('wide phrase reads each file once with at most three large and six total transfers', async () => {
	const indexVersion = 'bounded';
	const terms = Array.from({length: 21}, (_, i) => 't' + String(i).padStart(2, '0'));
	const positions = terms.map((word, i) => ({
		id: 's'+i, file: 'positions/'+i, termMin: word, termMax: word, termsCount: 1,
		minTermId: i, maxTermId: i, estimatedBytes: i < 7 ? 4000000 : 500000
	}));
	const roots = {
		'manifest.json': { indexVersion, features: {positions:true}, shards: {positions, postings:[
			{id:'p', file:'postings', minTermId:0, maxTermId:20, termsCount:21, termMin:'t00', termMax:'t20', estimatedBytes:256}
		]}},
		'works.json': {indexVersion, works:[[0,'sample','','',21,100]]},
		'vocab.json': {indexVersion, totalTerms:21, shards:[]},
		postings: {indexVersion, postings:terms.map((_,i) => [i,[[0,1]]])}
	};
	const requests = [];
	let total = 0, large = 0, peak = 0;
	const engine = new TexoroSearchEngine({cacheInIndexedDb:false,indexLoader:async path => {
		if (roots[path]) return roots[path];
		const id = Number(path.split('/')[1]);
		requests.push(id);
		peak = Math.max(peak, ++total);
		if (id < 7) assert.ok(++large <= 3);
		await new Promise(resolve => setImmediate(resolve));
		total--;
		if (id < 7) large--;
		return {indexVersion,positions:[[id,[[0,1,Uint32Array.of(id+1)]]]]};
	}});
	assert.equal((await engine.search('"'+terms.join(' ')+'"', new Map())).totalOccurrences, 1);
	assert.equal(peak, 6);
	assert.deepEqual(requests.sort((a,b) => a-b), terms.map((_,i) => i));
});
