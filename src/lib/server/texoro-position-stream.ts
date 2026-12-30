// Compact v1 shards for high-frequency terms contain one term and a list
// of [docId, tf, [[token, start, end], ...]] rows. Retain only eligible works.
export async function readPositionSubset(response: Response, ids: ReadonlySet<number>) {
	if (!response.body) throw new Error('Índice de posiciones vacío');
	const reader = response.body.getReader();
	const decoder = new TextDecoder();
	let buffer = '';
	let prefix = '';
	const rows: [number, number, Uint32Array][] = [];
	let done = false;
	try {
		while (!done) {
			const chunk = await reader.read();
			done = chunk.done;
			buffer += decoder.decode(chunk.value, { stream: !done });
			if (!prefix) {
				const match = /"positions":\[\[\d+,\[/.exec(buffer);
				if (!match) {
					// Noncompact index versions use the ordinary JSON reader.
					if (!done && buffer.length < 65536) continue;
					while (!done) {
						const rest = await reader.read();
						done = rest.done;
						buffer += decoder.decode(rest.value, { stream: !done });
					}
					return JSON.parse(buffer) as unknown;
				}
				const start = match.index + match[0].length;
				prefix = buffer.slice(0, start);
				buffer = buffer.slice(start);
			}
			let start = 0;
			while (buffer[start] !== ']') {
				const end = buffer.indexOf(']]]', start);
				if (end < 0 || end + 3 >= buffer.length) break;
				const id = Number.parseInt(buffer.slice(start + 1, start + 16), 10);
				if (buffer[start] !== '[' || !Number.isInteger(id)) throw new Error('Fila de posiciones inválida');
				if (ids.has(id)) {
					const [, tf, list] = JSON.parse(buffer.slice(start, end + 3)) as [number, number, number[][]];
					if (tf !== list.length) throw new Error('Recuento de posiciones incorrecto');
					rows.push([id, tf, Uint32Array.from(list, ([token]) => token)]);
				}
				start = end + 3;
				if (buffer[start] !== ',') break;
				start++;
			}
			buffer = buffer.slice(start);
		}
		if (buffer.trim() !== ']]]}') throw new Error('Índice de posiciones incompleto');
		const header = JSON.parse(prefix + buffer);
		header.positions[0][1] = rows;
		return header;
	} finally {
		reader.releaseLock();
	}
}
