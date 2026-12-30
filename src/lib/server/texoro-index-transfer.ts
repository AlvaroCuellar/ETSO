// Bound a stalled remote read, never the entire query. Retry only the affected
// object once, with the same versioned key. HTTP errors,
// invalid checksums, parse failures and release refreshes follow their own paths.
export async function readIndexObject<T>(
	path: string,
	read: (signal: AbortSignal) => Promise<T>,
	firstMs = 5_000,
	lastMs = 20_000
): Promise<T> {
	for (const [attempt, timeout] of [firstMs, lastMs].entries()) {
		const controller = new AbortController();
		const timer = setTimeout(() => controller.abort(), timeout);
		try {
			return await read(controller.signal);
		} catch (error) {
			if (!controller.signal.aborted || attempt > 0) throw error;
			console.warn('[texoro-index] stalled read, retrying', path, timeout);
		} finally {
			clearTimeout(timer);
		}
	}
	throw new Error('No se pudo completar la lectura del índice de TEXORO.');
}
