import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { brotliCompressSync } from 'node:zlib';
import { compactType, createPositionReader, decodePositions } from '../src/lib/server/texoro-compact.ts';
test('decoded positions are bound to their release, file and checksum', async () => {
 const data = brotliCompressSync(Uint8Array.from([1, 4, 2, 0, 2, 1, 130, 1, 2, 1, 5]));
 const path = 'positions/pos-0001.json';
 const file = Buffer.concat([Buffer.from('TXP1\nv1\n'+path+'\n'), createHash('sha256').update(data).digest(),data]);
 const full = await decodePositions(file,'v1',path);
 assert.deepEqual(full.positions,[[4,[[0,2,Uint32Array.of(1,131)],[2,1,Uint32Array.of(5)]]]]);
 const partial = await decodePositions(file,'v1',path,new Set([2]));
 assert.deepEqual(partial.positions,[[4,[[2,1,Uint32Array.of(5)]]]]);
 await assert.rejects(decodePositions(file,'v2',path));
 await assert.rejects(decodePositions(file,'v1',path+'x'));
 await assert.rejects(decodePositions(file.subarray(0,-1),'v1',path));
});


const path = 'positions/pos-0001.json';
const compressedFile = (version: string) => {
	const data = brotliCompressSync(Uint8Array.from([1, 4, 2, 0, 2, 1, 130, 1, 2, 1, 5]));
	return Buffer.concat([Buffer.from('TXP1\n' + version + '\n' + path + '\n'),
		createHash('sha256').update(data).digest(), data]);
};
const response = (bytes: Uint8Array) =>
	new Response(new Uint8Array(bytes), { headers: { 'content-type': compactType } });
const unexpected = async () => { throw new Error('unexpected legacy read'); };

test('same transfer, independent document filters, version isolation and budget eviction', async () => {
	let reads = 0;
	const load = createPositionReader(compressedFile('v1').byteLength);
	const read = (version: string, doc: number) => load(version, version, path, new Set([doc]),
		async () => { reads++; return response(compressedFile(version)); }, unexpected);
	const [a, b] = await Promise.all([read('v1', 0), read('v1', 2)]);
	assert.deepEqual(a, {indexVersion:'v1', positions:[[4,[[0,2,Uint32Array.of(1,131)]]]]});
	assert.deepEqual(b, {indexVersion:'v1', positions:[[4,[[2,1,Uint32Array.of(5)]]]]});
	assert.deepEqual(await read('v1', 2), b);
	assert.equal(reads, 1);
	await read('v2', 0);
	assert.deepEqual(await read('v1', 0), a);
	assert.equal(reads, 3);
});

test('failed or corrupt transfers are not retained, and old JSON streams stay independent', async () => {
	const load = createPositionReader(1000);
	let calls = 0;
	const read = () => load('v1','v1',path,new Set([0]),async () => {
		calls++;
		if (calls === 1) throw new Error('offline');
		const bytes = compressedFile('v1');
		return response(calls === 2 ? bytes.subarray(0,-1) : bytes);
	}, unexpected);
	await Promise.all([assert.rejects(read(), /offline/), assert.rejects(read(), /offline/)]);
	await assert.rejects(read(), /dañado/);
	await read();
	assert.equal(calls, 3);
	const legacy = () => load('old','old',path,new Set([1]),async () => new Response('legacy'), r => r.text());
	assert.deepEqual(await Promise.all([legacy(), legacy()]), ['legacy','legacy']);
});

test('discarded documents cannot hide a truncated varint with a valid file checksum', async () => {
	const data = brotliCompressSync(Uint8Array.from([1,4,1,0,1,128]));
	const invalid = Buffer.concat([Buffer.from('TXP1\nv1\n'+path+'\n'),
		createHash('sha256').update(data).digest(),data]);
	const read = createPositionReader(1000);
	await assert.rejects(read('v1','v1',path,new Set([2]),async () => response(invalid),unexpected), /inválido/);
	await read('v1','v1',path,new Set([2]),async () => response(compressedFile('v1')),unexpected);
});
