import { error } from '@sveltejs/kit';
import type { SearchOptions } from '$lib/search';

const MAX_UI_SEARCH_TERMS = 10;
const MAX_FILTER_VALUES = 5_000;

const normalizeMatchMode = (value: unknown): 'or' | 'and' => (value === 'and' ? 'and' : 'or');

const isObject = (value: unknown): value is Record<string, unknown> =>
	value !== null && typeof value === 'object' && !Array.isArray(value);

const isString = (value: unknown): value is string => typeof value === 'string';

const isOptionalArrayOf = (value: unknown, matches: (item: unknown) => boolean): boolean =>
	value == null || (Array.isArray(value) && value.every(matches));

const isSearchTerm = (value: unknown): boolean => isString(value) && value.trim().length > 0;

const isProximityTerm = (value: unknown): boolean =>
	isObject(value) && isSearchTerm(value.value) && Number.isFinite(value.distance);

const isStructuredClause = (value: unknown): boolean => {
	if (!isObject(value)) return false;
	if (value.kind === 'proximity') return isProximityTerm(value);
	return (value.kind === 'term' || value.kind === 'phrase') && isSearchTerm(value.value);
};

const readStructuredQuery = (value: unknown): SearchOptions['structuredQuery'] => {
	if (value == null) return undefined;
	if (
		!isObject(value) ||
		!isSearchTerm(value.main) ||
		!isOptionalArrayOf(value.additionalTerms, isSearchTerm) ||
		!isOptionalArrayOf(value.proximityTerms, isProximityTerm)
	) {
		throw error(400, 'Consulta estructurada no válida');
	}
	return value as unknown as SearchOptions['structuredQuery'];
};

const readStructuredClauses = (value: unknown): SearchOptions['structuredClauses'] => {
	if (value == null) return undefined;
	if (!Array.isArray(value) || !value.every(isStructuredClause)) {
		throw error(400, 'Condiciones de búsqueda no válidas');
	}
	return value;
};

export const readTexoroConditions = (body: Record<string, unknown> | null, fromUi: boolean) => {
	const structuredQuery = readStructuredQuery(body?.structuredQuery);
	const structuredClauses = structuredQuery ? undefined : readStructuredClauses(body?.structuredClauses);
	if (fromUi) {
		const termCount = structuredQuery
			? 1 + (structuredQuery.additionalTerms?.length ?? 0) + (structuredQuery.proximityTerms?.length ?? 0)
			: (structuredClauses?.length ?? 0);
		if (termCount > MAX_UI_SEARCH_TERMS) {
			throw error(400, `La consulta admite un máximo de ${MAX_UI_SEARCH_TERMS} términos en total.`);
		}
	}
	return { structuredQuery, structuredClauses };
};

export const readFilterValues = (value: unknown): string[] => {
	if (value == null) return [];
	if (!Array.isArray(value) || !value.every(isString)) {
		throw error(400, 'Selección de filtro no válida');
	}
	const values = Array.from(new Set(value.map((item) => item.trim()).filter(Boolean)));
	if (values.length > MAX_FILTER_VALUES) {
		throw error(400, `Cada filtro admite un máximo de ${MAX_FILTER_VALUES} valores distintos.`);
	}
	return values;
};

export const readTexoroFilters = (rawOptions: Record<string, unknown>) => {
	if (rawOptions.collectionId !== undefined && typeof rawOptions.collectionId !== 'string') {
		throw error(400, 'Colección no válida');
	}
	return {
		workIds: readFilterValues(rawOptions.workIds),
		genres: readFilterValues(rawOptions.genres),
		generalGenres: readFilterValues(rawOptions.generalGenres),
		collectionId: rawOptions.collectionId?.trim(),
		states: readFilterValues(rawOptions.states),
		traditionalAuthorIds: readFilterValues(rawOptions.traditionalAuthorIds),
		traditionalMatch: normalizeMatchMode(rawOptions.traditionalMatch),
		stylometryAuthorIds: readFilterValues(rawOptions.stylometryAuthorIds),
		stylometryMatch: normalizeMatchMode(rawOptions.stylometryMatch)
	};
};
