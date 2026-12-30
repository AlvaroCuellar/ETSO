import { brotliDecompress } from 'node:zlib';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';

const decompress = promisify(brotliDecompress);
export const compactType = 'application/vnd.etso.positions-v1';
type Row = [number, number, Uint32Array];

// Keep only compressed bytes between requests. Concurrent requests share download
// and decompression, then parse the immutable buffer with independent candidate sets.
export function createPositionReader(maxBytes: number) {
	type Transfer = { bytes: Uint8Array; decoded: Buffer } | Response;
	const pending = new Map<string, Promise<Transfer>>();
	const recent = new Map<string, Uint8Array>();
	let retained = 0;
	return async (key: string, version: string, path: string, ids: ReadonlySet<number>,
		fetchFile: () => Promise<Response>, readLegacy: (response: Response, ids: ReadonlySet<number>) => Promise<unknown>) => {
		const transfer = async (): Promise<Transfer> => {
			let bytes = recent.get(key);
			if (!bytes) {
				const response = await fetchFile();
				if (response.headers.get('content-type')?.split(';')[0] !== compactType) return response;
				bytes = new Uint8Array(await response.arrayBuffer());
			}
			return { bytes, decoded: await unpackPositions(bytes, version, path) };
		};
		let load = pending.get(key);
		const owner = !load;
		if (!load) {
			load = transfer();
			pending.set(key, load);
		}
		try {
			let data = await load;
			// A legacy JSON stream has only one reader. Check the MIME of each retry.
			if (data instanceof Response && !owner) data = await transfer();
			if (data instanceof Response) return readLegacy(data, ids);
			const part = parsePositions(data.decoded, version, ids);
			if (data.bytes.byteLength <= maxBytes && !recent.has(key)) {
				for (const [oldKey, old] of recent) {
					if (retained + data.bytes.byteLength <= maxBytes) break;
					recent.delete(oldKey);
					retained -= old.byteLength;
				}
				recent.set(key, data.bytes);
				retained += data.bytes.byteLength;
			}
			return part;
		} finally {
			if (owner) pending.delete(key);
		}
	};
}

// Version, file name and payload checksum bind the compact data to the release.
// Only token offsets are needed for matching. Contexts come from the original text.
export async function decodePositions(file: Uint8Array, version: string, path: string, ids?: ReadonlySet<number>) {
	return parsePositions(await unpackPositions(file, version, path), version, ids);
}

async function unpackPositions(file: Uint8Array, version: string, path: string) {
	const header = Buffer.from('TXP1\n' + version + '\n' + path + '\n');
	const bytes = Buffer.from(file.buffer, file.byteOffset, file.byteLength);
	const compressed = bytes.subarray(header.length + 32);
	if (!bytes.subarray(0, header.length).equals(header) ||
		!createHash('sha256').update(compressed).digest().equals(bytes.subarray(header.length, header.length + 32)))
		throw new Error('Índice compacto incompatible o dañado');
	return decompress(compressed, { maxOutputLength: 128 * 1024 * 1024 });
}

function parsePositions(buf: Buffer, version: string, ids?: ReadonlySet<number>) {
	let offset = 0;
	function take(): number {
		let value = 0;
		for (let shift = 0; shift <= 28 && offset < buf.length; shift += 7) {
			const byte = buf[offset++];
			if (shift === 28 && byte > 15) break;
			value |= (byte & 127) << shift;
			if (byte < 128) return value >>> 0;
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
			const tokens = !ids || ids.has(doc) ? new Uint32Array(tf) : undefined;
			let token = 0;
			for (let i = 0; i < tf; i++) {
				// Single-byte deltas dominate. Validate even skipped documents before caching.
				token += buf[offset] < 128 ? buf[offset++] : take();
				if (token > 0xffffffff) throw new Error('Posición fuera de rango');
				if (tokens) tokens[i] = token;
			}
			if (tokens) rows.push([doc, tf, tokens]);
		}
		positions.push([term, rows]);
	}
	if (offset !== buf.length) throw new Error('Longitud del índice de posiciones inválida');
	return { indexVersion: version, positions };
}
