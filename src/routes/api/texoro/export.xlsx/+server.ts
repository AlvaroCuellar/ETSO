import { translateGenre } from '$lib/i18n-genres';
import ExcelJS from 'exceljs';
import { error } from '@sveltejs/kit';
import { formatMessage, isSupportedLocale, translateText, type Locale } from '$lib/i18n';
import { formatAttribution, formatConfidence, isPersonAuthor, type AttributionSet } from '$lib/domain/catalog';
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
// Keep export-specific notices on the server and derive every limit from the
// same constants used to retrieve the contexts.
interface ContextLabels {
	partialHeader: string;
	exported: string;
	limits: string;
	partial: (count: number, total: number) => string;
	complete: (total: number) => string;
}

const contextLabels: Record<Locale, ContextLabels> = {
	es: {
		partialHeader: 'Contexto (listado parcial, recuentos completos en Resultados)',
		exported: 'Contextos exportados',
		limits: `Hasta ${CONTEXT_EXPORT_LIMIT_PER_WORK} contextos por obra, ${CONTEXT_EXPORT_LIMIT} por archivo y ${CONTEXT_REQUEST_LIMIT} consultas de detalle, en el orden de los resultados. Para obtener el listado completo, contacta con el equipo de ETSO.`,
		partial: (count, total) => `Listado parcial de contextos (${count} de ${total}). La hoja Resultados conserva todos los recuentos.`,
		complete: (total) => `Listado completo (${total}).`
	},
	en: {
		partialHeader: 'Context (partial list, full counts in Results)',
		exported: 'Exported contexts',
		limits: `Up to ${CONTEXT_EXPORT_LIMIT_PER_WORK} contexts per work, ${CONTEXT_EXPORT_LIMIT} per file and ${CONTEXT_REQUEST_LIMIT} detail requests, in result order. Contact the ETSO team for the full list.`,
		partial: (count, total) => `Partial list of contexts (${count} of ${total}). The Results sheet contains all counts.`,
		complete: (total) => `Complete list (${total}).`
	},
	fr: {
		partialHeader: 'Contexte (liste partielle, décomptes complets dans Résultats)',
		exported: 'Contextes exportés',
		limits: `Jusqu’à ${CONTEXT_EXPORT_LIMIT_PER_WORK} contextes par œuvre, ${CONTEXT_EXPORT_LIMIT} par fichier et ${CONTEXT_REQUEST_LIMIT} requêtes de détail, dans l’ordre des résultats. Pour obtenir la liste complète, contactez l’équipe d’ETSO.`,
		partial: (count, total) => `Liste partielle des contextes (${count} sur ${total}). La feuille Résultats contient tous les décomptes.`,
		complete: (total) => `Liste complète (${total}).`
	},
	pt: {
		partialHeader: 'Contexto (lista parcial, contagens completas em Resultados)',
		exported: 'Contextos exportados',
		limits: `Até ${CONTEXT_EXPORT_LIMIT_PER_WORK} contextos por obra, ${CONTEXT_EXPORT_LIMIT} por arquivo e ${CONTEXT_REQUEST_LIMIT} consultas de detalhes, na ordem dos resultados. Para obter a lista completa, entre em contato com a equipe do ETSO.`,
		partial: (count, total) => `Lista parcial de contextos (${count} de ${total}). A planilha Resultados contém todas as contagens.`,
		complete: (total) => `Lista completa (${total}).`
	},
	it: {
		partialHeader: 'Contesto (elenco parziale, conteggi completi in Risultati)',
		exported: 'Contesti esportati',
		limits: `Fino a ${CONTEXT_EXPORT_LIMIT_PER_WORK} contesti per opera, ${CONTEXT_EXPORT_LIMIT} per file e ${CONTEXT_REQUEST_LIMIT} richieste di dettaglio, nell’ordine dei risultati. Per l’elenco completo, contatta il gruppo di ETSO.`,
		partial: (count, total) => `Elenco parziale dei contesti (${count} su ${total}). Il foglio Risultati contiene tutti i conteggi.`,
		complete: (total) => `Elenco completo (${total}).`
	},
	de: {
		partialHeader: 'Kontext (Auswahl, vollständige Zählungen im Ergebnisblatt)',
		exported: 'Exportierte Kontexte',
		limits: `Bis zu ${CONTEXT_EXPORT_LIMIT_PER_WORK} Kontexte pro Werk, ${CONTEXT_EXPORT_LIMIT} pro Datei und ${CONTEXT_REQUEST_LIMIT} Detailabfragen in der Reihenfolge der Ergebnisse. Für die vollständige Liste wenden Sie sich bitte an das ETSO-Team.`,
		partial: (count, total) => `Unvollständige Kontextliste (${count} von ${total}). Das Ergebnisblatt enthält alle Zählungen.`,
		complete: (total) => `Vollständige Liste (${total}).`
	},
	zh: {
		partialHeader: '上下文（部分列表，完整统计见结果工作表）',
		exported: '已导出的上下文',
		limits: `按结果顺序，每部作品最多导出 ${CONTEXT_EXPORT_LIMIT_PER_WORK} 条上下文，每个文件最多导出 ${CONTEXT_EXPORT_LIMIT} 条，最多发出 ${CONTEXT_REQUEST_LIMIT} 次详情请求。如需完整列表，请联系 ETSO 团队。`,
		partial: (count, total) => `上下文列表不完整（已导出 ${count} 条，共 ${total} 条）。结果工作表保留了所有计数。`,
		complete: (total) => `完整列表（共 ${total} 条）。`
	},
	ja: {
		partialHeader: '文脈（一部のみ、全件の集計は結果シートを参照）',
		exported: 'エクスポートした文脈',
		limits: `結果の順に、文脈は作品ごとに最大${CONTEXT_EXPORT_LIMIT_PER_WORK}件、ファイルごとに最大${CONTEXT_EXPORT_LIMIT}件、詳細の取得は最大${CONTEXT_REQUEST_LIMIT}回です。全件の一覧が必要な場合は、ETSOチームにお問い合わせください。`,
		partial: (count, total) => `文脈の一部（全${total}件中${count}件）。結果シートには全件の集計が含まれます。`,
		complete: (total) => `完全な一覧（全${total}件）。`
	},
	ko: {
		partialHeader: '문맥(일부 목록, 전체 집계는 결과 시트 참조)',
		exported: '내보낸 문맥',
		limits: `검색 결과 순서에 따라 작품당 최대 ${CONTEXT_EXPORT_LIMIT_PER_WORK}건, 파일당 최대 ${CONTEXT_EXPORT_LIMIT}건의 문맥을 내보내며 상세 조회는 최대 ${CONTEXT_REQUEST_LIMIT}회입니다. 전체 목록이 필요하면 ETSO 팀에 문의하세요.`,
		partial: (count, total) => `문맥 일부 목록(총 ${total}건 중 ${count}건). 결과 시트에는 전체 집계가 포함됩니다.`,
		complete: (total) => `전체 목록(총 ${total}건).`
	},
	ru: {
		partialHeader: 'Контекст (неполный список, полные подсчёты на листе результатов)',
		exported: 'Экспортированные контексты',
		limits: `В порядке следования результатов: до ${CONTEXT_EXPORT_LIMIT_PER_WORK} контекстов на произведение, ${CONTEXT_EXPORT_LIMIT} на файл и ${CONTEXT_REQUEST_LIMIT} запросов подробных сведений. Для получения полного списка обратитесь к команде ETSO.`,
		partial: (count, total) => `Неполный список контекстов (${count} из ${total}). На листе результатов сохранены все подсчёты.`,
		complete: (total) => `Полный список (${total}).`
	},
	ar: {
		partialHeader: 'السياق (قائمة جزئية، الأعداد الكاملة في ورقة النتائج)',
		exported: 'السياقات المصدّرة',
		limits: `بحسب ترتيب النتائج، يُصدَّر ما يصل إلى ${CONTEXT_EXPORT_LIMIT_PER_WORK} سياق لكل عمل و${CONTEXT_EXPORT_LIMIT} سياق لكل ملف، مع ${CONTEXT_REQUEST_LIMIT} طلب تفاصيل كحد أقصى. للحصول على القائمة الكاملة، تواصل مع فريق ETSO.`,
		partial: (count, total) => `قائمة جزئية للسياقات (${count} من ${total}). تحتوي ورقة النتائج على جميع الأعداد.`,
		complete: (total) => `القائمة الكاملة (${total}).`
	}
};

type Translate = (source: string) => string;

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

const normalizePayload = async (request: Request, t: Translate): Promise<TexoroExportPayload> => {
	const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
	const query = normalizeString(body?.query);
	if (!query) throw error(400, t('Consulta vacia'));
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

const formatCompactAttribution = (set: AttributionSet, locale: Locale, t: Translate): string => {
	if (set.unresolved) return t(UNRESOLVED_ATTRIBUTION_LABEL);
	if (locale === 'es' || set.reviewedPhrase) {
		const label = formatAttribution(set).trim();
		if (!label || label === 'Sin datos') return t('No analizada');
		if (label === 'No apunta hacia ningún autor') return t(UNRESOLVED_ATTRIBUTION_LABEL);
		return label;
	}
	if (!set.groups.length) return t('No analizada');
	const connector = set.connector === 'and' ? t('y') : t('o');
	return set.groups.map((group) => group.members.map((member) => {
		const name = isPersonAuthor(member.authorId) ? member.authorName : t(member.authorName);
		if (!member.confidence) return name;
		const confidence = t(formatConfidence(member.confidence));
		const label = member.scope === 'participation' ? t('Participación') + ' · ' + confidence : confidence;
		return name + ' [' + label + ']';
	}).join(' ' + t('y') + ' ')).join(' ' + connector + ' ');
};

const formatCompactTraditional = (meta: NonNullable<SearchResult['meta']>, t: Translate): string => {
	if (meta.collectionSize && new Set(meta.traditionalAttribution.groups.flatMap((group) => group.members.map((member) => member.authorId))).size > 1) {
		return t('Varios');
	}
	return formatTraditionalAttributionCompact(meta.traditionalAttribution, t('Sin datos'), { and: t('y'), or: t('o') });
};

// Context rows are per term, including overlapping alternatives.
const sumContextRows = (result: SearchResult): number =>
	result.matches.reduce((sum, match) => sum + (match.occurrences ?? 0), 0);

const formatTitleFilter = (filters: TexoroExportFilters, t: Translate): string => {
	if (filters.titleLabels.length > 0) return filters.titleLabels.join('; ');
	if (filters.workIds.length > 0) return filters.workIds.join('; ');
	return filters.title || t('Sin filtro');
};

const filterResults = (
	execution: SearchExecution,
	filters: TexoroExportFilters,
	sort: ResultSort,
	sortDirection: ResultSortDirection,
	locale: Locale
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
	return sortSearchResults(filtered, sort, sortDirection, locale, (source) => translateGenre(locale, source));
};

const keyForMatch = (match: Pick<SearchResultMatch, 'kind' | 'source'>): string => `${match.kind}:${match.source}`;

const defaultMatchLabel = (match: Pick<SearchResultMatch, 'kind' | 'source'>, locale: Locale): string => {
	if (match.kind === 'proximityGroup') {
		try {
			const raw = JSON.parse(match.source) as { anchor?: unknown; terms?: Array<{ value?: unknown }> };
			const anchor = typeof raw.anchor === 'string' ? raw.anchor.replace(/^"|"$/g, '') : '';
			const terms = Array.isArray(raw.terms)
				? raw.terms.map((term) => (typeof term.value === 'string' ? term.value.replace(/^"|"$/g, '') : '')).filter(Boolean)
				: [];
			if (anchor && terms.length > 0) return formatMessage(locale, '{terms} junto a {anchor}', { terms: terms.join(', '), anchor });
		} catch {
			// La fuente se conserva como alternativa si procede de una versión incompatible.
		}
	}
	if (match.kind === 'phrase' && match.source.startsWith('"') && match.source.endsWith('"')) {
		return match.source.slice(1, -1);
	}
	return match.source;
};

const buildMatchColumns = (terms: SubmittedTermPayload[], results: SearchResult[], locale: Locale): SubmittedTermPayload[] => {
	// The engine reports a compound proximity as a single match. The form's
	// component terms supply labels and order, never independent counts.
	const columns = new Map<string, SubmittedTermPayload>();
	for (const result of results) {
		for (const match of result.matches) {
			const key = keyForMatch(match);
			if (!columns.has(key)) columns.set(key, { key, label: defaultMatchLabel(match, locale) });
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

const addKeyValueRows = (worksheet: ExcelJS.Worksheet, t: Translate, rows: Array<[string, string | number | boolean]>): void => {
	worksheet.columns = [
		{ header: t('Campo'), key: 'field', width: 36 },
		{ header: t('Valor'), key: 'value', width: 90 }
	];
	for (const [label, value] of rows) {
		const field = t(label);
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

const occurrencePosition = (item: SearchMatchOccurrence, locale: Locale): string => {
	const start = item.tokenIndex;
	const end = item.tokenEndIndex ?? item.tokenIndex;
	const total = item.tokenCount;
	return start === end
		? formatMessage(locale, 'palabra {start} de {total}', { start, total })
		: formatMessage(locale, 'palabras {start}-{end} de {total}', { start, end, total });
};

const buildOccurrenceRows = async (
	engine: TexoroSearchEngine,
	results: SearchResult[],
	matchColumns: SubmittedTermPayload[],
	locale: Locale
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
					matchLabel: labelByKey.get(keyForMatch(match)) ?? defaultMatchLabel(match, locale),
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
const authorshipColumns = (results: SearchResult[], width: number, t: Translate): Array<{ header: string; key: string; width: number }> => {
	const hasExam = results.some((result) => result.meta?.inAuthorshipExam);
	const hasOther = results.length === 0 || results.some((result) => !result.meta?.inAuthorshipExam);
	return [
		...(hasOther ? [{ header: t('Autoría'), key: 'authorship', width }] : []),
		...(hasExam ? [
			{ header: t('Atribución tradicional'), key: 'traditionalAttribution', width },
			{ header: t('Atribución estilométrica'), key: 'stylometryAttribution', width }
		] : [])
	];
};

const authorshipValues = (meta: SearchResult['meta'], locale: Locale, t: Translate): Record<string, string> => {
	if (!meta) return { authorship: t('Sin datos'), traditionalAttribution: '', stylometryAttribution: '' };
	const traditional = formatCompactTraditional(meta, t);
	return meta.inAuthorshipExam
		? {
				authorship: '',
				traditionalAttribution: traditional,
				stylometryAttribution: formatCompactAttribution(meta.stylometryAttribution, locale, t)
			}
		: { authorship: traditional, traditionalAttribution: '', stylometryAttribution: '' };
};

const addResultsSheet = (
	workbook: ExcelJS.Workbook,
	results: SearchResult[],
	matchColumns: SubmittedTermPayload[],
	locale: Locale
): void => {
	const t: Translate = (source) => translateText(locale, source);
	const worksheet = workbook.addWorksheet(t('Resultados'));
	setColumns(worksheet, [
		{ header: t('Orden'), key: 'rank', width: 9 },
		{ header: t('Título'), key: 'title', width: 38 },
		{ header: t('Género'), key: 'generalGenre', width: 20 },
		{ header: t('Subgénero'), key: 'genre', width: 20 },
		{ header: t('Procedencia'), key: 'origin', width: 48 },
		{ header: t('Poemas en la colección'), key: 'collectionSize', width: 22 },
		{ header: t('Estado textual'), key: 'textState', width: 22 },
		...authorshipColumns(results, 42, t),
		{ header: t('Total ocurrencias'), key: 'totalOccurrences', width: 20 },
		{ header: t('Palabras del texto'), key: 'tokenCount', width: 18 },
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
			title: meta ? formatDisplayWorkTitle(meta.title) : t('Obra sin metadatos'),
			generalGenre: t(meta?.generalGenre?.trim() || 'Teatro'),
			genre: translateGenre(locale, meta?.genre?.trim() || 'Sin subgénero'),
			origin: meta?.origin ?? '',
			collectionSize: meta?.collectionSize ?? '',
			textState: t(meta?.textState?.trim() || 'Sin estado'),
			...authorshipValues(meta, locale, t),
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

const addOccurrencesSheet = (workbook: ExcelJS.Workbook, rows: OccurrenceExportRow[], results: SearchResult[], partial: boolean, locale: Locale): void => {
	const t: Translate = (source) => translateText(locale, source);
	const worksheet = workbook.addWorksheet(t('Ocurrencias'));
	setColumns(worksheet, [
		{ header: t('Orden'), key: 'rank', width: 9 },
		{ header: t('Título'), key: 'title', width: 38 },
		{ header: t('Término/condición'), key: 'matchLabel', width: 28 },
		{ header: t('Tipo'), key: 'kind', width: 15 },
		{ header: t('Posición'), key: 'position', width: 24 },
		{ header: partial ? contextLabels[locale].partialHeader : t('Contexto'), key: 'snippet', width: 90 },
		{ header: t('Género'), key: 'generalGenre', width: 20 },
		{ header: t('Subgénero'), key: 'genre', width: 20 },
		{ header: t('Procedencia'), key: 'origin', width: 48 },
		{ header: t('Poemas en la colección'), key: 'collectionSize', width: 22 },
		...authorshipColumns(results, 38, t)
	]);

	rows.forEach((row, index) => {
		const meta = row.result.meta;
		worksheet.addRow({
			rank: index + 1,
			title: meta ? formatDisplayWorkTitle(meta.title) : t('Obra sin metadatos'),
			matchLabel: row.matchLabel,
			kind: t(row.match.kind === 'term' ? 'palabra/patrón' : row.match.kind === 'phrase' ? 'frase' : 'proximidad'),
			position: occurrencePosition(row.item, locale),
			snippet: row.item.snippet,
			generalGenre: t(meta?.generalGenre?.trim() || 'Teatro'),
			genre: translateGenre(locale, meta?.genre?.trim() || 'Sin subgénero'),
			origin: meta?.origin ?? '',
			collectionSize: meta?.collectionSize ?? '',
			...authorshipValues(meta, locale, t)
		});
	});
	applyReadableCells(worksheet);
};

const addQuerySheet = (
	workbook: ExcelJS.Workbook,
	payload: TexoroExportPayload,
	execution: SearchExecution & { indexVersion: string },
	contextNotice: string,
	locale: Locale
): void => {
	const t: Translate = (source) => translateText(locale, source);
	const worksheet = workbook.addWorksheet(t('Consulta'));
	const query = payload.structuredQuery;
	const proximityDescription =
		query?.proximityTerms
			?.map((term) => {
				const order = term.order ?? 'any';
				const orderLabel = locale === 'es' ? order : t(order === 'before' ? 'Antes' : order === 'after' ? 'Después' : 'Cualquiera');
				return formatMessage(locale, '{term} | distancia {distance} | orden {order}', {
					term: term.value, distance: term.distance, order: orderLabel
				});
			})
			.join('; ') || t('Sin proximidad');

	const warnings = execution.parsed.warnings.map((warning) => {
		if (locale === 'es') return warning;
		if (warning === 'No hay terminos validos tras normalizacion') return t('No hay términos válidos tras la normalización.');
		if (warning === 'La proximidad necesita un termino anterior') return t('La proximidad necesita un término anterior.');
		const prefix = 'No se pudo interpretar: ';
		return warning.startsWith(prefix)
			? formatMessage(locale, 'No se pudo interpretar: {term}', { term: warning.slice(prefix.length) })
			: t(warning);
	});
	const exportedAt = new Date();
	const timestamp = locale === 'es' ? exportedAt.toISOString() : exportedAt.toLocaleString(locale, {
		timeZone: 'UTC', timeZoneName: 'short', year: 'numeric', month: '2-digit', day: '2-digit',
		hour: '2-digit', minute: '2-digit', second: '2-digit', fractionalSecondDigits: 3
	});

	addKeyValueRows(worksheet, t, [
		[contextLabels[locale].exported, contextNotice],
		['Consulta técnica', payload.query],
		['Búsqueda principal', query?.main ?? payload.query],
		['Términos adicionales', query?.additionalTerms?.join('; ') || t('Sin términos adicionales')],
		['Modo términos adicionales', t(additionalModeLabel(query?.additionalMode))],
		['Condiciones de proximidad', proximityDescription],
		['Modo proximidad', t(query?.proximityMode === 'any' ? 'Basta con una' : 'Todas junto a la principal')],
		['Filtro título', formatTitleFilter(payload.filters, t)],
		['Filtro género', payload.filters.generalGenres.map(t).join('; ') || t('Sin filtro')],
		['Filtro colección', payload.filters.collectionId
			? t(TEXORO_COLLECTIONS.find(({ id }) => id === payload.filters.collectionId)?.label ?? payload.filters.collectionId)
			: t('Sin filtro')],
		['Filtro subgéneros', payload.filters.genres.map((value) => translateGenre(locale, value)).join('; ') || t('Sin filtro')],
		['Filtro autoría tradicional', payload.filters.traditionalAuthorIds.join('; ') || t('Sin filtro')],
		['Modo autoría tradicional', payload.filters.traditionalMatch],
		['Filtro autoría estilométrica', payload.filters.stylometryAuthorIds.join('; ') || t('Sin filtro')],
		['Modo autoría estilométrica', payload.filters.stylometryMatch],
		['Filtro estados', payload.filters.states.map(t).join('; ') || t('Sin filtro')],
		[
			'Orden de resultados',
			`${t(resultSortLabel(payload.sort))} · ${t(resultSortDirectionLabel(payload.sort, payload.sortDirection))}`
		],
		['Versión del índice', execution.indexVersion],
		['Avisos de consulta', warnings.join('; ') || t('Sin avisos')],
		['Fecha de exportación', timestamp],
		['Límite de contextos', contextLabels[locale].limits]
	]);
};

export const POST: RequestHandler = async ({ request, url }) => {
	const requestedLocale = url.searchParams.get('locale') ?? 'es';
	const locale = isSupportedLocale(requestedLocale) ? requestedLocale : 'es';
	const t: Translate = (source) => translateText(locale, source);
	const startedAt = Date.now();
	const payload = await normalizePayload(request, t);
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
		const results = filterResults(execution, payload.filters, payload.sort, payload.sortDirection, locale);
		const matchColumns = buildMatchColumns(payload.terms, results, locale);
		const occurrenceRows = await buildOccurrenceRows(engine, results, matchColumns, locale);

		const workbook = new ExcelJS.Workbook();
		workbook.creator = 'ETSO TEXORO';
		workbook.created = new Date();
		workbook.modified = new Date();
		workbook.properties.date1904 = false;

		addResultsSheet(workbook, results, matchColumns, locale);
		const total = results.reduce((sum, result) => sum + sumContextRows(result), 0);
		const partial = occurrenceRows.length < total;
		addOccurrencesSheet(workbook, occurrenceRows, results, partial, locale);
		const labels = contextLabels[locale];
		addQuerySheet(workbook, payload, execution, partial
			? labels.partial(occurrenceRows.length, total)
			: labels.complete(total), locale);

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
		throw error(500, t('No se pudo exportar la búsqueda'));
	}
};
