import ExcelJS from 'exceljs';
import { error } from '@sveltejs/kit';
import { formatAttribution, type AttributionSet } from '$lib/domain/catalog';
import { formatTraditionalAttributionCompact } from '$lib/utils/traditional-attribution-phrase';
import { readFilterValues, readTexoroConditions, readTexoroFilters } from '$lib/server/texoro-request';
import { searchTexoroWithEngine } from '$lib/server/texoro-runtime';
import { buildWorkTitleSearchText, formatDisplayWorkTitle } from '$lib/utils/format-display-work-title';
import { TEXORO_COLLECTIONS } from '$lib/search/collections';
import {
	normalizeResultSort,
	normalizeResultSortDirection,
	resultSortDirectionLabel,
	resultSortLabel,
	sortSearchResults,
	type ResultSort,
	type ResultSortDirection
} from '$lib/search/result-sort';

import type { RequestHandler } from './$types';
import type {
	AdditionalSearchMode,
	SearchExecution,
	SearchMatchOccurrence,
	SearchOptions,
	SearchResult,
	SearchResultMatch,
	StructuredSearchQuery,
	TexoroSearchEngine
} from '$lib/search';

const CONTEXT_EXPORT_LIMIT_PER_WORK = 100;
// Bound both dense matches and sparse searches, including empty detail responses.
const CONTEXT_EXPORT_LIMIT = 2_000;
const CONTEXT_REQUEST_LIMIT = 200;
const EXCEL_CELL_MAX_LENGTH = 32_767;
const SNIPPET_RADIUS = 115;
const LINE_CONTEXT = 3;
const SLOW_API_LOG_MS = 1_500;
const UNRESOLVED_ATTRIBUTION_LABEL = 'El análisis no apunta hacia ningún autor';
const CONTEXT_LIMIT_NOTICE =
	`Hasta ${CONTEXT_EXPORT_LIMIT_PER_WORK} contextos por obra, ${CONTEXT_EXPORT_LIMIT} por archivo y ${CONTEXT_REQUEST_LIMIT} consultas de detalle, en el orden de los resultados. Para obtener el listado completo, contacta con el equipo de ETSO.`;

interface SubmittedTermPayload {
	key: string;
	label: string;
}

type TexoroExportFilters = ReturnType<typeof readTexoroFilters> & {
	title: string;
	titleLabels: string[];
};

interface TexoroExportPayload {
	query: string;
	structuredQuery?: StructuredSearchQuery;
	structuredClauses?: SearchOptions['structuredClauses'];
	terms: SubmittedTermPayload[];
	filters: TexoroExportFilters;
	sort: ResultSort;
	sortDirection: ResultSortDirection;
}

interface OccurrenceExportRow {
	result: SearchResult;
	match: SearchResultMatch;
	matchLabel: string;
	item: SearchMatchOccurrence;
}

const normalizeString = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const additionalModeLabel = (mode: AdditionalSearchMode | undefined): string => {
	if (mode === 'globalAny') return 'Cualquiera, incluido principal';
	if (mode === 'any') return 'Puede aparecer cualquiera';
	return 'Deben aparecer todos';
};

const normalizeTerms = (value: unknown): SubmittedTermPayload[] =>
	Array.isArray(value)
		? value
				.map((item) => {
					if (!item || typeof item !== 'object') return null;
					const raw = item as Record<string, unknown>;
					const key = normalizeString(raw.key);
					const label = normalizeString(raw.label);
					return key && label ? { key, label } : null;
				})
				.filter((item): item is SubmittedTermPayload => Boolean(item))
		: [];

const normalizeFilters = (value: unknown): TexoroExportFilters => {
	const raw = value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
	return {
		...readTexoroFilters({ ...raw, workIds: raw.titleIds }),
		title: normalizeString(raw.title),
		titleLabels: readFilterValues(raw.titleLabels)
	};
};

const normalizePayload = async (request: Request): Promise<TexoroExportPayload> => {
	const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
	const query = normalizeString(body?.query);
	if (!query) throw error(400, 'Consulta vacia');
	const sort = normalizeResultSort(body?.sort);

	return {
		query,
		...readTexoroConditions(body, true),
		terms: normalizeTerms(body?.terms),
		filters: normalizeFilters(body?.filters),
		sort,
		sortDirection: normalizeResultSortDirection(body?.sortDirection, sort)
	};
};

const normalizeText = (value: string): string =>
	value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim();

const formatCompactAttribution = (set: AttributionSet, emptyLabel = 'Sin datos'): string => {
	if (set.unresolved) return UNRESOLVED_ATTRIBUTION_LABEL;
	const label = formatAttribution(set).trim();
	if (!label || label === 'Sin datos') return emptyLabel;
	if (label === 'No apunta hacia ningún autor' || label === 'No apunta hacia ningún autor') return UNRESOLVED_ATTRIBUTION_LABEL;
	return label;
};

const formatCompactTraditional = (meta: NonNullable<SearchResult['meta']>): string => {
	if (meta.collectionSize && new Set(meta.traditionalAttribution.groups.flatMap((group) => group.members.map((member) => member.authorId))).size > 1) {
		return 'Varios';
	}
	return formatTraditionalAttributionCompact(meta.traditionalAttribution, 'Sin datos');
};

// Context rows are per term, including overlapping alternatives.
const sumContextRows = (result: SearchResult): number =>
	result.matches.reduce((sum, match) => sum + (match.occurrences ?? 0), 0);

const formatTitleFilter = (filters: TexoroExportFilters): string => {
	if (filters.titleLabels.length > 0) return filters.titleLabels.join('; ');
	if (filters.workIds.length > 0) return filters.workIds.join('; ');
	return filters.title || 'Sin filtro';
};

const filterResults = (
	execution: SearchExecution,
	filters: TexoroExportFilters,
	sort: ResultSort,
	sortDirection: ResultSortDirection
): SearchResult[] => {
	const normalizedTitle = normalizeText(filters.title);
	const selectedWorkIds = new Set(filters.workIds);
	const filtered = execution.allResults
		.filter((result) => {
			const meta = result.meta;
			if (!meta) return false;
			if (selectedWorkIds.size > 0 && !selectedWorkIds.has(result.workId)) return false;
			if (normalizedTitle) {
				const haystack = normalizeText(buildWorkTitleSearchText(meta.title, meta.titleVariants));
				if (!haystack.includes(normalizedTitle)) return false;
			}
			if (filters.generalGenres.length > 0 && !filters.generalGenres.includes(meta.generalGenre?.trim() || 'Teatro')) return false;
			if (filters.collectionId && !meta.collectionIds?.includes(filters.collectionId)) return false;
			if (filters.genres.length > 0 && !filters.genres.includes(meta.genre)) return false;
			// The engine already resolved alternative attributions and poem-level authorship.
			if (filters.states.length > 0 && !filters.states.includes(meta.textState)) return false;
			return true;
		});
	return sortSearchResults(filtered, sort, sortDirection, 'es');
};

const keyForMatch = (match: Pick<SearchResultMatch, 'kind' | 'source'>): string => `${match.kind}:${match.source}`;

const defaultMatchLabel = (match: Pick<SearchResultMatch, 'kind' | 'source'>): string => {
	if (match.kind === 'proximityGroup') {
		try {
			const raw = JSON.parse(match.source) as { anchor?: unknown; terms?: Array<{ value?: unknown }> };
			const anchor = typeof raw.anchor === 'string' ? raw.anchor.replace(/^"|"$/g, '') : '';
			const terms = Array.isArray(raw.terms)
				? raw.terms.map((term) => (typeof term.value === 'string' ? term.value.replace(/^"|"$/g, '') : '')).filter(Boolean)
				: [];
			if (anchor && terms.length > 0) return `${terms.join(', ')} junto a ${anchor}`;
		} catch {
			// La fuente se conserva como alternativa si procede de una versión incompatible.
		}
	}
	if (match.kind === 'phrase' && match.source.startsWith('"') && match.source.endsWith('"')) {
		return match.source.slice(1, -1);
	}
	return match.source;
};

const buildMatchColumns = (terms: SubmittedTermPayload[], results: SearchResult[]): SubmittedTermPayload[] => {
	// The engine reports a compound proximity as a single match. The form's
	// component terms supply labels and order, never independent counts.
	const columns = new Map<string, SubmittedTermPayload>();
	for (const result of results) {
		for (const match of result.matches) {
			const key = keyForMatch(match);
			if (!columns.has(key)) columns.set(key, { key, label: defaultMatchLabel(match) });
		}
	}
	const ordered: SubmittedTermPayload[] = [];
	for (const term of terms) {
		if (columns.delete(term.key)) ordered.push(term);
	}
	return [...ordered, ...columns.values()];
};

const addWorksheetHeaderStyle = (worksheet: ExcelJS.Worksheet): void => {
	const header = worksheet.getRow(1);
	header.font = { bold: true, color: { argb: 'FFFFFFFF' } };
	header.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0D3F91' } };
	header.alignment = { vertical: 'middle', wrapText: true };
	worksheet.views = [{ state: 'frozen', ySplit: 1 }];
	worksheet.autoFilter = {
		from: { row: 1, column: 1 },
		to: { row: 1, column: worksheet.columnCount || 1 }
	};
};

const setColumns = (worksheet: ExcelJS.Worksheet, columns: Array<{ header: string; key: string; width: number }>): void => {
	worksheet.columns = columns;
	addWorksheetHeaderStyle(worksheet);
};

const addKeyValueRows = (worksheet: ExcelJS.Worksheet, rows: Array<[string, string | number | boolean]>): void => {
	worksheet.columns = [
		{ header: 'Campo', key: 'field', width: 36 },
		{ header: 'Valor', key: 'value', width: 90 }
	];
	for (const [field, value] of rows) {
		// Thousands of selected titles or authors may exceed Excel's limit per cell.
		let remaining = value;
		while (typeof remaining === 'string' && remaining.length > EXCEL_CELL_MAX_LENGTH) {
			const separator = remaining.lastIndexOf('; ', EXCEL_CELL_MAX_LENGTH);
			const end = separator > 0 ? separator : EXCEL_CELL_MAX_LENGTH;
			worksheet.addRow({ field, value: remaining.slice(0, end) });
			remaining = remaining.slice(separator > 0 ? end + 2 : end);
		}
		worksheet.addRow({ field, value: remaining });
	}
	addWorksheetHeaderStyle(worksheet);
	worksheet.getColumn('value').alignment = { wrapText: true, vertical: 'top' };
};

const applyReadableCells = (worksheet: ExcelJS.Worksheet): void => {
	worksheet.eachRow((row, rowNumber) => {
		if (rowNumber === 1) return;
		row.alignment = { vertical: 'top', wrapText: true };
	});
};

const occurrencePosition = (item: SearchMatchOccurrence): string => {
	const start = item.tokenIndex;
	const end = item.tokenEndIndex ?? item.tokenIndex;
	const total = item.tokenCount;
	return start === end ? `palabra ${start} de ${total}` : `palabras ${start}-${end} de ${total}`;
};

const buildOccurrenceRows = async (
	engine: TexoroSearchEngine,
	results: SearchResult[],
	matchColumns: SubmittedTermPayload[]
): Promise<OccurrenceExportRow[]> => {
	const rows: OccurrenceExportRow[] = [];
	let requests = 0;
	const matchOrder = new Map(matchColumns.map((term, index) => [term.key, index]));
	const labelByKey = new Map(matchColumns.map((term) => [term.key, term.label]));

	for (const result of results) {
		let workContextCount = 0;
		const matches = result.matches
			.slice()
			.sort(
				(a, b) =>
					(matchOrder.get(keyForMatch(a)) ?? Number.MAX_SAFE_INTEGER) -
						(matchOrder.get(keyForMatch(b)) ?? Number.MAX_SAFE_INTEGER) ||
					keyForMatch(a).localeCompare(keyForMatch(b), 'es')
			);

		for (const match of matches) {
			if (workContextCount >= CONTEXT_EXPORT_LIMIT_PER_WORK) break;
			if (match.occurrences <= 0) continue;
			if (requests >= CONTEXT_REQUEST_LIMIT || rows.length >= CONTEXT_EXPORT_LIMIT) return rows;
			const remaining = Math.min(
				CONTEXT_EXPORT_LIMIT_PER_WORK - workContextCount,
				CONTEXT_EXPORT_LIMIT - rows.length
			);
			requests += 1;
			const details = await engine.getOccurrencesForMatch(
				{ docId: result.docId, workId: result.workId, publicId: result.publicId },
				match,
				{
					maxItems: remaining,
					snippetRadius: SNIPPET_RADIUS,
					snippetMode: 'lines',
					lineContext: LINE_CONTEXT
				}
			);
			for (const item of details.items.slice(0, remaining)) {
				rows.push({
					result,
					match,
					matchLabel: labelByKey.get(keyForMatch(match)) ?? defaultMatchLabel(match),
					item
				});
				workContextCount += 1;
			}
		}
	}

	return rows;
};

// Mixed exports keep each kind of record in its own authorship columns.
// Non-Examen rows never receive a stylometric status inferred from empty data.
const authorshipColumns = (results: SearchResult[], width: number): Array<{ header: string; key: string; width: number }> => {
	const hasExam = results.some((result) => result.meta?.inAuthorshipExam);
	const hasOther = results.length === 0 || results.some((result) => !result.meta?.inAuthorshipExam);
	return [
		...(hasOther ? [{ header: 'Autoría', key: 'authorship', width }] : []),
		...(hasExam ? [
			{ header: 'Atribución tradicional', key: 'traditionalAttribution', width },
			{ header: 'Atribución estilométrica', key: 'stylometryAttribution', width }
		] : [])
	];
};

const authorshipValues = (meta: SearchResult['meta']): Record<string, string> => {
	if (!meta) return { authorship: 'Sin datos', traditionalAttribution: '', stylometryAttribution: '' };
	const traditional = formatCompactTraditional(meta);
	return meta.inAuthorshipExam
		? {
				authorship: '',
				traditionalAttribution: traditional,
				stylometryAttribution: formatCompactAttribution(meta.stylometryAttribution, 'No analizada')
			}
		: { authorship: traditional, traditionalAttribution: '', stylometryAttribution: '' };
};

const addResultsSheet = (
	workbook: ExcelJS.Workbook,
	results: SearchResult[],
	matchColumns: SubmittedTermPayload[]
): void => {
	const worksheet = workbook.addWorksheet('Resultados');
	setColumns(worksheet, [
		{ header: 'Orden', key: 'rank', width: 9 },
		{ header: 'Título', key: 'title', width: 38 },
		{ header: 'Género', key: 'generalGenre', width: 20 },
		{ header: 'Subgénero', key: 'genre', width: 20 },
		{ header: 'Procedencia', key: 'origin', width: 48 },
		{ header: 'Poemas en la colección', key: 'collectionSize', width: 22 },
		{ header: 'Estado textual', key: 'textState', width: 22 },
		...authorshipColumns(results, 42),
		{ header: 'Total ocurrencias', key: 'totalOccurrences', width: 20 },
		{ header: 'Palabras del texto', key: 'tokenCount', width: 18 },
		...matchColumns.map((term, index) => ({
			header: term.label,
			key: `term_${index}`,
			width: 18
		}))
	]);

	results.forEach((result, index) => {
		const meta = result.meta;
		const countsByKey = new Map(result.matches.map((match) => [keyForMatch(match), match.occurrences ?? 0]));
		const row: Record<string, string | number> = {
			rank: index + 1,
			title: meta ? formatDisplayWorkTitle(meta.title) : 'Obra sin metadatos',
			generalGenre: meta?.generalGenre?.trim() || 'Teatro',
			genre: meta?.genre?.trim() || 'Sin subgénero',
			origin: meta?.origin ?? '',
			collectionSize: meta?.collectionSize ?? '',
			textState: meta?.textState?.trim() || 'Sin estado',
			...authorshipValues(meta),
			totalOccurrences: result.totalOccurrences ?? sumContextRows(result),
			tokenCount: result.docTokenCount
		};
		matchColumns.forEach((term, termIndex) => {
			row[`term_${termIndex}`] = countsByKey.get(term.key) ?? 0;
		});
		worksheet.addRow(row);
	});
	applyReadableCells(worksheet);
};

const addOccurrencesSheet = (workbook: ExcelJS.Workbook, rows: OccurrenceExportRow[], results: SearchResult[], partial: boolean): void => {
	const worksheet = workbook.addWorksheet('Ocurrencias');
	setColumns(worksheet, [
		{ header: 'Orden', key: 'rank', width: 9 },
		{ header: 'Título', key: 'title', width: 38 },
		{ header: 'Término/condición', key: 'matchLabel', width: 28 },
		{ header: 'Tipo', key: 'kind', width: 15 },
		{ header: 'Posición', key: 'position', width: 24 },
		{ header: partial ? 'Contexto (listado parcial, recuentos completos en Resultados)' : 'Contexto', key: 'snippet', width: 90 },
		{ header: 'Género', key: 'generalGenre', width: 20 },
		{ header: 'Subgénero', key: 'genre', width: 20 },
		{ header: 'Procedencia', key: 'origin', width: 48 },
		{ header: 'Poemas en la colección', key: 'collectionSize', width: 22 },
		...authorshipColumns(results, 38)
	]);

	rows.forEach((row, index) => {
		const meta = row.result.meta;
		worksheet.addRow({
			rank: index + 1,
			title: meta ? formatDisplayWorkTitle(meta.title) : 'Obra sin metadatos',
			matchLabel: row.matchLabel,
			kind: row.match.kind === 'term' ? 'palabra/patrón' : row.match.kind === 'phrase' ? 'frase' : 'proximidad',
			position: occurrencePosition(row.item),
			snippet: row.item.snippet,
			generalGenre: meta?.generalGenre?.trim() || 'Teatro',
			genre: meta?.genre?.trim() || 'Sin subgénero',
			origin: meta?.origin ?? '',
			collectionSize: meta?.collectionSize ?? '',
			...authorshipValues(meta)
		});
	});
	applyReadableCells(worksheet);
};

const addQuerySheet = (
	workbook: ExcelJS.Workbook,
	payload: TexoroExportPayload,
	execution: SearchExecution & { indexVersion: string },
	contextNotice: string
): void => {
	const worksheet = workbook.addWorksheet('Consulta');
	const query = payload.structuredQuery;
	const proximityDescription =
		query?.proximityTerms
			?.map((term) => `${term.value} | distancia ${term.distance} | orden ${term.order ?? 'any'}`)
			.join('; ') || 'Sin proximidad';

	addKeyValueRows(worksheet, [
		['Contextos exportados', contextNotice],
		['Consulta técnica', payload.query],
		['Búsqueda principal', query?.main ?? payload.query],
		['Términos adicionales', query?.additionalTerms?.join('; ') || 'Sin términos adicionales'],
		['Modo términos adicionales', additionalModeLabel(query?.additionalMode)],
		['Condiciones de proximidad', proximityDescription],
		['Modo proximidad', query?.proximityMode === 'any' ? 'Basta con una' : 'Todas junto a la principal'],
		['Filtro título', formatTitleFilter(payload.filters)],
		['Filtro género', payload.filters.generalGenres.join('; ') || 'Sin filtro'],
		['Filtro colección', payload.filters.collectionId
			? (TEXORO_COLLECTIONS.find(({ id }) => id === payload.filters.collectionId)?.label ?? payload.filters.collectionId)
			: 'Sin filtro'],
		['Filtro subgéneros', payload.filters.genres.join('; ') || 'Sin filtro'],
		['Filtro autoría tradicional', payload.filters.traditionalAuthorIds.join('; ') || 'Sin filtro'],
		['Modo autoría tradicional', payload.filters.traditionalMatch],
		['Filtro autoría estilométrica', payload.filters.stylometryAuthorIds.join('; ') || 'Sin filtro'],
		['Modo autoría estilométrica', payload.filters.stylometryMatch],
		['Filtro estados', payload.filters.states.join('; ') || 'Sin filtro'],
		[
			'Orden de resultados',
			`${resultSortLabel(payload.sort)} · ${resultSortDirectionLabel(payload.sort, payload.sortDirection)}`
		],
		['Versión del índice', execution.indexVersion],
		['Avisos de consulta', execution.parsed.warnings.join('; ') || 'Sin avisos'],
		['Fecha de exportación', new Date().toISOString()],
		['Límite de contextos', CONTEXT_LIMIT_NOTICE]
	]);
};

export const POST: RequestHandler = async ({ request }) => {
	const startedAt = Date.now();
	const payload = await normalizePayload(request);
	const { title: _title, titleLabels: _titleLabels, ...filters } = payload.filters;
	const options: SearchOptions = {
		limit: 1,
		maxPhraseVerificationDocs: 220,
		snippetRadius: SNIPPET_RADIUS,
		includeSnippets: false,
		structuredQuery: payload.structuredQuery,
		structuredClauses: payload.structuredClauses,
		...filters
	};

	try {
		const { engine, execution } = await searchTexoroWithEngine(payload.query, options);
		const results = filterResults(execution, payload.filters, payload.sort, payload.sortDirection);
		const matchColumns = buildMatchColumns(payload.terms, results);
		const occurrenceRows = await buildOccurrenceRows(engine, results, matchColumns);

		const workbook = new ExcelJS.Workbook();
		workbook.creator = 'ETSO TEXORO';
		workbook.created = new Date();
		workbook.modified = new Date();
		workbook.properties.date1904 = false;

		addResultsSheet(workbook, results, matchColumns);
		const total = results.reduce((sum, result) => sum + sumContextRows(result), 0);
		const partial = occurrenceRows.length < total;
		addOccurrencesSheet(workbook, occurrenceRows, results, partial);
		addQuerySheet(workbook, payload, execution, partial
			? `Listado parcial de contextos (${occurrenceRows.length} de ${total}). La hoja Resultados conserva todos los recuentos.`
			: `Listado completo (${total}).`);

		const buffer = await workbook.xlsx.writeBuffer();
		const elapsed = Date.now() - startedAt;
		if (elapsed >= SLOW_API_LOG_MS) {
			console.warn(`[api/texoro/export.xlsx] slow request: ${elapsed}ms`);
		}
		return new Response(buffer, {
			headers: {
				'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				'content-disposition': 'attachment; filename="texoro-resultados.xlsx"',
				'cache-control': 'no-store'
			}
		});
	} catch (cause) {
		console.error('[api/texoro/export.xlsx] Unable to export TEXORO results', cause);
		throw error(500, cause instanceof Error ? cause.message : 'No se pudo exportar la busqueda');
	}
};
