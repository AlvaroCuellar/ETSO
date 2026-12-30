import { brotliDecompress } from 'node:zlib';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';

const decompress = promisify(brotliDecompress);
export const compactType = 'application/vnd.etso.positions-v1';
type Row = [number, number, Uint32Array];

// Version, file name and payload checksum bind the compact data to the release.
// Only token offsets are needed for matching. Contexts come from the original text.
export async function decodePositions(file: Uint8Array, version: string, path: string, ids?: ReadonlySet<number>) {
	const header = Buffer.from('TXP1\n' + version + '\n' + path + '\n');
	const bytes = Buffer.from(file.buffer, file.byteOffset, file.byteLength);
	const compressed = bytes.subarray(header.length + 32);
	if (!bytes.subarray(0, header.length).equals(header) ||
		!createHash('sha256').update(compressed).digest().equals(bytes.subarray(header.length, header.length + 32)))
		throw new Error('Índice compacto incompatible o dañado');
	const buf = await decompress(compressed, { maxOutputLength: 128 * 1024 * 1024 });
	let offset = 0;
	function take(): number {
		let value = 0;
		for (let shift = 0; shift <= 28; shift += 7) {
			if (offset >= buf.length) break;
			const b = buf[offset++];
			value += (b & 127) * 2 ** shift;
			if (b < 128 && value <= 0xffffffff) return value;
		}
		throw new Error('Entero de posición inválido');
	}
	const positions: [number, Row[]][] = [];
	for (let terms = take(); terms > 0; terms--) {
		const term = take();
		const rows: Row[] = [];
		for (let count = take(); count > 0; count--) {
			const doc = take(), tf = take();
			if (tf > buf.length - offset) throw new Error('Frecuencia de posición inválida');
			if (ids && !ids.has(doc)) {
				for (let i = 0; i < tf; i++) {
					while (offset < buf.length && buf[offset++] >= 128) { /* skip variable-length integer */ }
				}
				continue;
			}
			const tokens = new Uint32Array(tf);
			let token = 0;
			for (let i = 0; i < tf; i++) tokens[i] = token += take();
			rows.push([doc, tf, tokens]);
		}
		positions.push([term, rows]);
	}
	if (offset !== buf.length) throw new Error('Longitud del índice de posiciones inválida');
	return { indexVersion: version, positions };
}
