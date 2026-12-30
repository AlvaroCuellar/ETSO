import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { brotliCompressSync } from 'node:zlib';
import { decodePositions } from '../src/lib/server/texoro-compact.ts';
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
