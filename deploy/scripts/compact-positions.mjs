import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';
import { decodePositions } from '../../src/lib/server/texoro-compact.ts';
import assert from 'node:assert/strict';

const [, , src, dest] = process.argv;
const manifest = JSON.parse(await readFile(join(src, 'manifest.json'), 'utf8'));
await mkdir(dest, {recursive:true});
let tokens = 0, terms = 0, size = 0;
for (const meta of manifest.shards.positions) {
 assert.match(meta.file, /^positions\/pos-\d+\.json$/);
 const source = await readFile(join(src,meta.file));
 const shard = JSON.parse(source);
 assert.equal(shard.indexVersion,manifest.indexVersion);
 assert.equal(shard.shard.id,meta.id);
 const data = Buffer.allocUnsafe(source.length);
 let offset = 0;
 function put(n) {
  if (!Number.isSafeInteger(n) || n < 0 || n > 0xffffffff) throw Error('Invalid position');
  while (n >= 128) { data[offset++] = 128 | (n & 127); n >>>= 7; }
  data[offset++] = n;
 }
 put(shard.positions.length);
 for (const [id,docs] of shard.positions) {
  put(id); put(docs.length); terms++;
  for (const [doc,tf,rows] of docs) {
   put(doc); put(tf); tokens += tf;
   assert.equal(tf,rows.length);
   let prev = 0;
   for (const [token] of rows) { put(token-prev); prev=token; }
  }
 }
 const compressed = brotliCompressSync(data.subarray(0,offset),{params:{[constants.BROTLI_PARAM_QUALITY]:3}});
 const file = Buffer.concat([Buffer.from('TXP1\n'+manifest.indexVersion+'\n'+meta.file+'\n'),createHash('sha256').update(compressed).digest(),compressed]);
 const decoded = await decodePositions(file,manifest.indexVersion,meta.file);
 assert.equal(decoded.positions.length,shard.positions.length);
 for (const [i,[term,docs]] of decoded.positions.entries()) {
  const [id,original] = shard.positions[i];
  assert.equal(term,id); assert.equal(docs.length,original.length);
  for (const [j,[doc,tf,indices]] of docs.entries()) {
   const [key,freq,rows] = original[j];
   assert.equal(doc,key); assert.equal(tf,freq);
   for(let k=0;k<tf;k++) if(indices[k]!==rows[k][0]) throw Error('Position mismatch');
  }
 }
 await writeFile(join(dest,meta.id+'.json'),file,{flag:'wx'});
 size+=file.length;
}
assert.equal(tokens,manifest.stats.totalPositionEntries);
assert.equal(terms,manifest.stats.vocabSize);
console.log({tokens,terms,size});
