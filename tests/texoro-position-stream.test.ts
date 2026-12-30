import test from 'node:test';
import assert from 'node:assert/strict';
import { readPositionSubset } from '../src/lib/server/texoro-position-stream.ts';
const docs = [[0, 1, [[1, 2, 3]]], [21, 2, [[1, 2, 3], [4, 5, 6]]], [32, 1, [[2, 3, 5]]]];
const raw = JSON.stringify({term:'ñ', positions:[[9, docs]]});
test('position filtering works across arbitrary chunks, including UTF-8 and row delimiters', async () => {
 const data = new TextEncoder().encode(raw);
 for (let size = 1; size <= data.length; size++) {
  const stream = new ReadableStream({start(c) {
   for(let i=0;i<data.length;i+=size) c.enqueue(data.slice(i,i+size));
   c.close();
  }});
  assert.deepEqual(await readPositionSubset(new Response(stream),new Set([0,32])),{term:'ñ',positions:[[9,[[0,1,Uint32Array.of(1)],[32,1,Uint32Array.of(2)]]]]});
 }
 await assert.rejects(readPositionSubset(new Response(raw.slice(0,-2)),new Set([0])));
});
