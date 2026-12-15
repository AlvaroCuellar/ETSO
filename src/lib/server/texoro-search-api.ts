import { error } from '@sveltejs/kit';
import { searchTexoro } from '$lib/server/texoro-runtime';
import { readTexoroConditions, readTexoroFilters } from '$lib/server/texoro-request';

import type { SearchOptions } from '$lib/search';

const asPositiveNumber = (value: unknown, fallback: number, max: number): number => {
	if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return fallback;
	return Math.min(Math.floor(value), max);
};

export const executeTexoroSearchRequest = async (request: Request, { fromUi = false } = {}) => {
	const body = (await request.json().catch(() => null)) as
		| { query?: unknown; structuredQuery?: unknown; structuredClauses?: unknown; options?: Record<string, unknown> }
		| null;
	const query = typeof body?.query === 'string' ? body.query : '';
	if (!query.trim()) throw error(400, 'Consulta vacia');
	const { structuredQuery, structuredClauses } = readTexoroConditions(body, fromUi);

	const rawOptions = body?.options ?? {};
	const options: SearchOptions = {
		limit: asPositiveNumber(rawOptions.limit, 35, 100),
		maxPhraseVerificationDocs: asPositiveNumber(rawOptions.maxPhraseVerificationDocs, 220, 500),
		snippetRadius: asPositiveNumber(rawOptions.snippetRadius, 115, 220),
		includeSnippets: false,
		...readTexoroFilters(rawOptions),
		structuredQuery,
		structuredClauses
	};

	return searchTexoro(query, options);
};
