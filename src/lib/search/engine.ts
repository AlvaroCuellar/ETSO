import { limitOccurrenceContext } from './limit-occurrence-context';
import { IndexedDbCache } from './idb-cache';
import { isFrequencyIndexFile } from './frequency-index';
import { buildSnippet, compilePattern, snippetBounds, normalizePattern, normalizePlainText, tokenizeWithOffsets } from './normalize';
import {
	assignDistinctProximitySpans,
	orderProximityCandidates,
	canonicalSpanSetKey,
	type TokenSpan
} from './proximity-assignment';
import { parseSearchQuery, parseStructuredQuery, parseStructuredSearchQuery } from './query';

import type {
	ParsedQuery,
	ParsedQueryClause,
	SearchExecution,
	SearchMatchOccurrence,
	SearchMatchOccurrences,
	SearchOptions,
	SearchResult,
	SearchResultMatch,
	TexoroIndexManifest,
	TexoroManifestShard,
	TexoroKgramShard,
	TexoroKgramsRoot,
	TexoroPostingsShard,
	TexoroPositionsDoc,
	TexoroPositionsShard,
	TexoroPublicIdsFile,
	TexoroVocabRoot,
	TexoroVocabShard,
	TexoroWildcardLengths,
	TexoroWorkMeta,
	TexoroWorksFile
} from './types';

interface SearchEngineConfig {
	indexBaseUrl?: string;
	indexLoader?: (relativePath: string, indexVersion: string | null, candidates?: ReadonlySet<number>) => Promise<unknown>;
	frequencyOnly?: boolean;
	textsBaseUrl?: string;
	textLoader?: (textKey: string) => Promise<string | null>;
	preserveEnie?: boolean;
	cacheInIndexedDb?: boolean;
	preparedTextCacheMaxDocs?: number;
	shardCacheMaxBytes?: number;
	reservedPositionCacheBytes?: number;
}

interface MatchOccurrencesOptions {
	maxItems?: number;
	snippetRadius?: number;
	snippetMode?: 'chars' | 'lines';
	lineContext?: number;
}

interface PreviewRequestItem {
	docId: number;
	workId: string;
	publicId: number | null;
	matches: SearchResultMatch[];
}

interface PreviewOptions {
	maxItemsPerDoc?: number;
	snippetRadius?: number;
}

interface WarmupOptions {
	vocabBudgetBytes?: number;
	postingsBudgetBytes?: number;
	kgramBudgetBytes?: number;
}

interface PrimeQueryOptions {
	structuredClauses?: SearchOptions['structuredClauses'];
	structuredQuery?: SearchOptions['structuredQuery'];
	prefetchTexts?: boolean;
	textLimit?: number;
	textConcurrency?: number;
	workMetaById?: Map<string, TexoroWorkMeta>;
	workIds?: string[];
	genres?: string[];
	generalGenres?: string[];
	collectionId?: string;
	states?: string[];
	traditionalAuthorIds?: string[];
	traditionalMatch?: 'or' | 'and';
	stylometryAuthorIds?: string[];
	stylometryMatch?: 'or' | 'and';
}

interface TextWarmupOptions {
	limit?: number;
	concurrency?: number;
	docIds?: number[];
}

type PoemAuthorFilter = NonNullable<SearchResultMatch['poemAuthorFilter']>;
type AuthorSections = Map<number, boolean[]>;
type PositionScope = { authorSections: AuthorSections; allowedDocs?: Set<number> };

interface NormalizedSearchMetadataFilters {
	genres: string[];
	generalGenres: string[];
	collectionId: string;
	states: string[];
	traditionalAuthorIds: string[];
	traditionalMatch: 'or' | 'and';
	stylometryAuthorIds: string[];
	stylometryMatch: 'or' | 'and';
	hasFilters: boolean;
}

const collectAuthorIds = (set: TexoroWorkMeta['traditionalAttribution']): Set<string> => {
	const authorIds = new Set<string>();
	if (set.unresolved) return authorIds;
	for (const group of set.groups) {
		for (const member of group.members) {
			const id = member.authorId?.trim();
			if (id) authorIds.add(id);
		}
	}
	return authorIds;
};

const matchesByMode = (haystack: Set<string>, selectedIds: string[], mode: 'or' | 'and' = 'or'): boolean => {
	if (selectedIds.length === 0) return true;
	if (mode === 'and') return selectedIds.every((id) => haystack.has(id));
	return selectedIds.some((id) => haystack.has(id));
};

const matchesAttribution = (
	set: TexoroWorkMeta['traditionalAttribution'],
	selectedIds: string[],
	mode: 'or' | 'and'
): boolean => {
	if (!selectedIds.length) return true;
	if (set.unresolved) return false;
	// Each alternative may itself name a team. Never combine members of rival hypotheses.
	if (mode === 'and' && set.connector === 'or') {
		return set.groups.some(({ members }) =>
			selectedIds.every((id) => members.some((member) => member.authorId?.trim() === id))
		);
	}
	return matchesByMode(collectAuthorIds(set), selectedIds, mode);
};

const normalizeOptionList = (values: string[] | undefined): string[] =>
	Array.from(new Set((values ?? []).map((value) => value.trim()).filter(Boolean)));

const buildMetadataFilters = (options: SearchOptions): NormalizedSearchMetadataFilters => {
	const genres = normalizeOptionList(options.genres);
	const generalGenres = normalizeOptionList(options.generalGenres);
	const collectionId = options.collectionId?.trim() ?? '';
	const states = normalizeOptionList(options.states);
	const traditionalAuthorIds = normalizeOptionList(options.traditionalAuthorIds);
	const stylometryAuthorIds = normalizeOptionList(options.stylometryAuthorIds);
	return {
		genres,
		generalGenres,
		collectionId,
		states,
		traditionalAuthorIds,
		traditionalMatch: options.traditionalMatch === 'and' ? 'and' : 'or',
		stylometryAuthorIds,
		stylometryMatch: options.stylometryMatch === 'and' ? 'and' : 'or',
		hasFilters:
			genres.length > 0 ||
			generalGenres.length > 0 ||
			collectionId.length > 0 ||
			states.length > 0 ||
			traditionalAuthorIds.length > 0 ||
			stylometryAuthorIds.length > 0
	};
};

const matchesMetadataFilters = (meta: TexoroWorkMeta | undefined, filters: NormalizedSearchMetadataFilters): boolean => {
	if (!filters.hasFilters) return true;
	if (!meta) return false;
	if (filters.genres.length > 0 && !filters.genres.includes(meta.genre)) return false;
	if (filters.generalGenres.length > 0 && !filters.generalGenres.includes(meta.generalGenre || 'Teatro')) return false;
	if (filters.collectionId && !meta.collectionIds?.includes(filters.collectionId)) return false;
	if (filters.states.length > 0 && !filters.states.includes(meta.textState)) return false;
	return matchesAttribution(meta.traditionalAttribution, filters.traditionalAuthorIds, filters.traditionalMatch) &&
		matchesAttribution(meta.stylometryAttribution, filters.stylometryAuthorIds, filters.stylometryMatch);
};

interface TermMeta {
	term: string;
	termId: number;
	postingsShard: string;
	positionsShard?: string;
}

interface ClauseEvaluation {
	starts?: Map<number, Uint32Array>;
	clause: ParsedQueryClause;
	docs: Set<number>;
	scores: Map<number, number>;
}

interface GroupEvaluation {
	clauses: ClauseEvaluation[];
	docs: Set<number>;
	scores: Map<number, number>;
}

interface PreparedText {
	raw: string;
	tokens: ReturnType<typeof tokenizeWithOffsets>;
}

type CompactDoc = [number, number, Uint32Array];

interface PreparedSpan {
	start: number;
	end: number;
	tokenStart: number;
	tokenEnd: number;
}

interface RawOccurrenceHighlight {
	start: number;
	end: number;
	tokenIndex: number;
}

// Each term or phrase produces sorted spans of fixed width, at most one per start.
// Only spans matched on both sides can occur again in a reversed pair.
const sharedSpanStarts = (left: TokenSpan[], right: TokenSpan[]): Set<number> => {
	const shared = new Set<number>();
	let index = 0;
	for (const span of left) {
		while (index < right.length && right[index].tokenStart < span.tokenStart) index++;
		if (index === right.length) break;
		if (right[index].tokenStart === span.tokenStart && right[index].tokenEnd === span.tokenEnd) {
			shared.add(span.tokenStart);
		}
	}
	return shared;
};

interface TextLineRange {
	start: number;
	contentEnd: number;
	end: number;
	isBlank: boolean;
}

const DEFAULT_LIMIT = 30;
const DIRECT_VOCAB_BUDGET = 3 * 1024 * 1024;
// Every indexed word has at least one code point.
const anyToken = (pattern: string) => /^\*+$/.test(pattern) ||
	(pattern.includes('*') && /^\*+\?\**$|^\?\*+$/.test(pattern));
const DEFAULT_SNIPPET_RADIUS = 110;
const DEFAULT_LINE_CONTEXT = 3;
const DEFAULT_WARMUP_VOCAB_BUDGET = 900_000;
const DEFAULT_WARMUP_POSTINGS_BUDGET = 900_000;
const DEFAULT_WARMUP_KGRAM_BUDGET = 800_000;
const DEFAULT_TEXT_WARMUP_CONCURRENCY = 4;

const stripTrailingSlash = (value: string): string => value.replace(/\/+$/, '');
const joinUrl = (base: string, path: string): string => `${stripTrailingSlash(base)}/${path.replace(/^\/+/, '')}`;
const withQueryParam = (url: string, key: string, value: string): string => {
	const separator = url.includes('?') ? '&' : '?';
	return `${url}${separator}${key}=${encodeURIComponent(value)}`;
};
const withCacheBuster = (url: string): string => {
	return withQueryParam(url, 't', String(Date.now()));
};
const withIndexVersion = (url: string, indexVersion: string | null): string =>
	indexVersion ? withQueryParam(url, 'v', indexVersion) : url;
const manifestRequest = (url: string): { url: string; init: RequestInit } => ({
	url: withCacheBuster(url),
	init: { cache: 'no-store' }
});

const readPayloadIndexVersion = (value: unknown): string | null => {
	if (!value || typeof value !== 'object') return null;
	const raw = value as { indexVersion?: unknown };
	return typeof raw.indexVersion === 'string' ? raw.indexVersion : null;
};

const findPreparedSpans = (
	tokens: ReturnType<typeof tokenizeWithOffsets>,
	patterns: string[]
): PreparedSpan[] => {
	if (patterns.length === 0 || tokens.length < patterns.length) return [];
	const matchers = patterns.map(compilePattern);
	const spans: PreparedSpan[] = [];
	const maxStart = tokens.length - matchers.length;

	for (let start = 0; start <= maxStart; start += 1) {
		let matched = true;
		for (let offset = 0; offset < matchers.length; offset += 1) {
			if (!matchers[offset](tokens[start + offset].norm)) {
				matched = false;
				break;
			}
		}
		if (!matched) continue;
		const first = tokens[start];
		const last = tokens[start + matchers.length - 1];
		spans.push({
			start: first.start,
			end: last.end,
			tokenStart: start,
			tokenEnd: start + matchers.length - 1
		});
	}

	return spans;
};

const intersectSets = (left: Set<number>, right: Set<number>): Set<number> => {
	const output = new Set<number>();
	const [small, large] = left.size <= right.size ? [left, right] : [right, left];
	for (const value of small) {
		if (large.has(value)) output.add(value);
	}
	return output;
};

const unionSets = (sets: Set<number>[]): Set<number> => {
	const output = new Set<number>();
	for (const entry of sets) {
		for (const value of entry) output.add(value);
	}
	return output;
};

const sortedNumeric = (values: Iterable<number>): number[] => Array.from(values).sort((a, b) => a - b);

const buildTextLineRanges = (rawText: string): TextLineRange[] => {
	const lines: TextLineRange[] = [];
	let start = 0;

	for (let index = 0; index < rawText.length; index += 1) {
		if (rawText[index] !== '\n') continue;
		const contentEnd = index > start && rawText[index - 1] === '\r' ? index - 1 : index;
		lines.push({
			start,
			contentEnd,
			end: index + 1,
			isBlank: rawText.slice(start, contentEnd).trim().length === 0
		});
		start = index + 1;
	}

	lines.push({
		start,
		contentEnd: rawText.length,
		end: rawText.length,
		isBlank: rawText.slice(start).trim().length === 0
	});

	return lines;
};

const findLineIndexForOffset = (lines: TextLineRange[], offset: number): number => {
	if (lines.length === 0) return 0;
	const normalizedOffset = Math.max(0, offset);
	let low = 0;
	let high = lines.length - 1;

	while (low <= high) {
		const mid = Math.floor((low + high) / 2);
		const line = lines[mid];
		if (normalizedOffset < line.start) {
			high = mid - 1;
			continue;
		}
		if (normalizedOffset >= line.end && mid < lines.length - 1) {
			low = mid + 1;
			continue;
		}
		return mid;
	}

	return Math.max(0, Math.min(lines.length - 1, low));
};

const buildLineSnippetWithHighlights = (
	rawText: string,
	start: number,
	end: number,
	highlights: RawOccurrenceHighlight[],
	lines: TextLineRange[],
	lineContext = DEFAULT_LINE_CONTEXT
): Pick<SearchMatchOccurrence, 'snippet' | 'highlights'> => {
	if (lines.length === 0) {
		return buildSnippetWithHighlights(rawText, start, end, highlights);
	}

	const effectiveHighlights = highlights.length > 0 ? highlights : [{ start, end, tokenIndex: 0 }];
	const highlightStart = Math.min(start, ...effectiveHighlights.map((highlight) => highlight.start));
	const highlightEnd = Math.max(end, ...effectiveHighlights.map((highlight) => highlight.end));
	const firstHitLine = findLineIndexForOffset(lines, highlightStart);
	const lastHitLine = findLineIndexForOffset(lines, Math.max(highlightStart, highlightEnd - 1));
	const context = Math.max(0, Math.floor(lineContext));
	const nonBlankLineIndexes = lines
		.map((line, index) => (line.isBlank ? -1 : index))
		.filter((index) => index >= 0);
	const firstHitPosition = nonBlankLineIndexes.findIndex((lineIndex) => lineIndex >= firstHitLine);
	const lastHitPosition = nonBlankLineIndexes.findLastIndex((lineIndex) => lineIndex <= lastHitLine);
	if (firstHitPosition < 0 || lastHitPosition < 0) {
		return buildSnippetWithHighlights(rawText, start, end, highlights);
	}

	const firstPosition = Math.max(0, firstHitPosition - context);
	const lastPosition = Math.min(nonBlankLineIndexes.length - 1, lastHitPosition + context);
	const selectedLineIndexes = nonBlankLineIndexes.slice(firstPosition, lastPosition + 1);
	const localHighlights: Array<{ start: number; end: number; tokenIndex: number }> = [];
	let snippet = '';

	for (const lineIndex of selectedLineIndexes) {
		const line = lines[lineIndex];
		if (snippet.length > 0) snippet += '\n';
		const localLineStart = snippet.length;
		const lineText = rawText.slice(line.start, line.contentEnd);
		snippet += lineText;

		for (const highlight of highlights) {
			if (highlight.end <= line.start || highlight.start >= line.contentEnd) continue;
			const localStart = localLineStart + Math.max(highlight.start, line.start) - line.start;
			const localEnd = localLineStart + Math.min(highlight.end, line.contentEnd) - line.start;
			if (localEnd <= localStart) continue;
			localHighlights.push({
				start: localStart,
				end: localEnd,
				tokenIndex: highlight.tokenIndex
			});
		}
	}

	localHighlights.sort((a, b) => a.start - b.start || a.end - b.end);

	return limitOccurrenceContext({
		snippet,
		highlights: localHighlights
	});
};

const buildSnippetWithHighlights = (
	rawText: string,
	start: number,
	end: number,
	highlights: RawOccurrenceHighlight[],
	radius = DEFAULT_SNIPPET_RADIUS
): Pick<SearchMatchOccurrence, 'snippet' | 'highlights'> => {
	const { left, right } = snippetBounds(rawText, start, end, radius);
	const rawSlice = rawText.slice(left, right);
	const leadingWhitespace = rawSlice.match(/^\s*/u)?.[0].length ?? 0;
	const trailingWhitespace = rawSlice.match(/\s*$/u)?.[0].length ?? 0;
	const bodyStart = left + leadingWhitespace;
	const bodyEnd = right - trailingWhitespace;
	const prefix = left > 0 ? '... ' : '';
	const suffix = right < rawText.length ? ' ...' : '';
	const sortedHighlights = highlights
		.filter((highlight) => highlight.end > bodyStart && highlight.start < bodyEnd)
		.map((highlight) => ({
			...highlight,
			start: Math.max(highlight.start, bodyStart),
			end: Math.min(highlight.end, bodyEnd)
		}))
		.sort((a, b) => a.start - b.start || a.end - b.end);
	const localHighlights = sortedHighlights.map((highlight) => ({
		start: -1,
		end: -1,
		tokenIndex: highlight.tokenIndex
	}));

	let snippet = prefix;
	let pendingSpace = false;
	for (let absoluteIndex = bodyStart; absoluteIndex < bodyEnd; absoluteIndex += 1) {
		const char = rawText[absoluteIndex];
		if (/\s/u.test(char)) {
			pendingSpace = snippet.length > prefix.length;
			continue;
		}
		if (pendingSpace) {
			snippet += ' ';
			pendingSpace = false;
		}
		for (let index = 0; index < sortedHighlights.length; index += 1) {
			if (sortedHighlights[index].start === absoluteIndex) {
				localHighlights[index].start = snippet.length;
			}
		}
		snippet += char;
		for (let index = 0; index < sortedHighlights.length; index += 1) {
			if (sortedHighlights[index].end === absoluteIndex + 1) {
				localHighlights[index].end = snippet.length;
			}
		}
	}
	snippet += suffix;

	return limitOccurrenceContext(
		{
			snippet,
			highlights: localHighlights.filter((highlight) => highlight.start >= 0 && highlight.end > highlight.start)
		},
		null
	);
};

const rangeIntersectsPrefix = (termMin: string, termMax: string, prefix: string): boolean => {
	const prefixUpper = `${prefix}\uffff`;
	return termMax >= prefix && termMin <= prefixUpper;
};

const shardCoverage = (shard: { termsCount?: number; gramsCount?: number; estimatedBytes: number }): number =>
	shard.termsCount ?? shard.gramsCount ?? shard.estimatedBytes;

const selectShardsForBudget = <T extends { estimatedBytes: number; termsCount?: number; gramsCount?: number }>(
	shards: T[],
	budgetBytes: number
): T[] => {
	if (!Number.isFinite(budgetBytes) || budgetBytes <= 0) return [];

	const sorted = [...shards].sort((left, right) => {
		const coverageDelta = shardCoverage(right) - shardCoverage(left);
		if (coverageDelta !== 0) return coverageDelta;
		return left.estimatedBytes - right.estimatedBytes;
	});

	const selected: T[] = [];
	let usedBytes = 0;
	for (const shard of sorted) {
		if (selected.length > 0 && usedBytes + shard.estimatedBytes > budgetBytes) continue;
		selected.push(shard);
		usedBytes += shard.estimatedBytes;
		if (usedBytes >= budgetBytes) break;
	}

	return selected;
};

const runWithConcurrency = async <T>(
	items: T[],
	concurrency: number,
	task: (item: T) => Promise<void>
): Promise<void> => {
	const size = Math.max(1, Math.floor(concurrency));
	let nextIndex = 0;

	const worker = async (): Promise<void> => {
		while (nextIndex < items.length) {
			const currentIndex = nextIndex;
			nextIndex += 1;
			await task(items[currentIndex]);
		}
	};

	await Promise.all(
		Array.from({ length: Math.min(size, items.length) }, () => worker())
	);
};

const DEFAULT_SERVER_SHARD_CACHE_BYTES = 128 * 1024 * 1024;
const MAX_PATTERN_CACHE_BYTES = 8 * 1024 * 1024;

class WeightedLruCache<Value> {
	readonly #entries = new Map<string, { value: Value; bytes: number }>();
	readonly #budgetBytes: number;
	#totalBytes = 0;

	constructor(budgetBytes: number) {
		this.#budgetBytes = budgetBytes;
	}

	get(key: string): Value | undefined {
		const entry = this.#entries.get(key);
		if (entry && this.#budgetBytes !== Infinity) {
			this.#entries.delete(key);
			this.#entries.set(key, entry);
		}
		return entry?.value;
	}

	set(key: string, value: Value, bytes: number): void {
		if (this.#budgetBytes === Infinity) {
			this.#entries.set(key, { value, bytes: 0 });
			return;
		}
		if (!Number.isFinite(bytes) || bytes <= 0 || bytes > this.#budgetBytes) return;
		const previous = this.#entries.get(key);
		if (previous) {
			this.#entries.delete(key);
			this.#totalBytes -= previous.bytes;
		}
		for (const [oldest, entry] of this.#entries) {
			if (this.#totalBytes + bytes <= this.#budgetBytes) break;
			this.#entries.delete(oldest);
			this.#totalBytes -= entry.bytes;
		}
		this.#entries.set(key, { value, bytes });
		this.#totalBytes += bytes;
	}
}

type PostingsMap = Map<number, Array<[number, number]>>;
type PositionsMap = Map<number, TexoroPositionsDoc[]>;
// Only use direct routing when every ID has exactly one destination.
// Older indexes without complete ranges keep the per-term vocabulary lookup.
function termRouter(shards: TexoroManifestShard[] | undefined, total: number | undefined) {
	let next = 0;
	if (!shards?.length || !total) return;
	for (const part of shards) {
		if (part.minTermId !== next || part.maxTermId === undefined || !Number.isSafeInteger(part.maxTermId) ||
			part.maxTermId < next || part.maxTermId - next + 1 !== part.termsCount) return;
		next = part.maxTermId + 1;
	}
	if (next !== total) return;
	return (id: number) => {
		let low = 0, high = shards.length - 1;
		while (low < high) {
			const mid = (low + high) >>> 1;
			if (shards[mid].maxTermId! < id) low = mid + 1;
			else high = mid;
		}
		return shards[low].id;
	};
}

type OtherIndexShard = TexoroVocabShard | TexoroKgramShard | PostingsMap;

export class TexoroSearchEngine {
	readonly #indexBaseUrl: string;
	readonly #indexLoader?: SearchEngineConfig['indexLoader'];
	readonly #frequencyOnly: boolean;
	readonly #textsBaseUrl: string;
	readonly #textLoader?: (textKey: string) => Promise<string | null>;
	readonly #fallbackPreserveEnie: boolean;
	readonly #cacheInIndexedDb: boolean;
	readonly #preparedTextCacheMaxDocs: number;
	readonly #cache: IndexedDbCache;

	#initialized = false;
	#manifest: TexoroIndexManifest | null = null;
	#worksFile: TexoroWorksFile | null = null;
	#vocabRoot: TexoroVocabRoot | null = null;
	#kgramsRoot: TexoroKgramsRoot | null = null;
	#wildcardLengths: TexoroWildcardLengths | null = null;

	readonly #otherIndexShards: WeightedLruCache<OtherIndexShard>;
	readonly #positionsShards: WeightedLruCache<PositionsMap>;
	#termMetaById = new Map<number, TermMeta>();
	#postingFor?: (id: number) => string;
	#positionFor?: (id: number) => string;
	readonly #exactTermIds = new Map<string, number>();
	readonly #positionBytes = new Map<string, number>();
	readonly #patternTermIds: WeightedLruCache<number[]>;
	#preparedTexts = new Map<number, PreparedText>();
	#preparedTextLoads = new Map<number, Promise<PreparedText | null>>();
	#vocabShardLoads = new Map<string, Promise<TexoroVocabShard>>();
	#kgramShardLoads = new Map<string, Promise<TexoroKgramShard>>();
	#postingsShardLoads = new Map<string, Promise<PostingsMap>>();
	#positionsShardLoads = new Map<string, Promise<PositionsMap>>();
	#firstSearchWarmupPromise: Promise<void> | null = null;
	#wildcardWarmupPromise: Promise<void> | null = null;
	#wildcardSupportPromise: Promise<void> | null = null;
	#lengthsPromise: Promise<void> | null = null;
	#primedQueries = new Map<string, Promise<void>>();
	#positionsShardLoadCount = 0;
	#textLoadCount = 0;

	#docRowById = new Map<number, TexoroWorksFile['works'][number]>();
	#docIdByWorkId = new Map<string, number>();
	#docIdByPublicId = new Map<number, number>();
	#publicIdByDocId = new Map<number, number>();

	constructor(config: SearchEngineConfig = {}) {
		this.#indexBaseUrl = stripTrailingSlash(config.indexBaseUrl || '');
		this.#indexLoader = config.indexLoader;
		this.#frequencyOnly = config.frequencyOnly === true;
		this.#cache = new IndexedDbCache(this.#frequencyOnly ? 'etso-texoro-frequencies' : undefined);
		this.#textsBaseUrl = stripTrailingSlash(config.textsBaseUrl || '');
		this.#textLoader = config.textLoader;
		this.#fallbackPreserveEnie = config.preserveEnie ?? true;
		this.#cacheInIndexedDb = config.cacheInIndexedDb ?? true;
		this.#preparedTextCacheMaxDocs = Math.max(1, Math.floor(config.preparedTextCacheMaxDocs ?? 64));
		const defaultBudget = config.indexLoader ? DEFAULT_SERVER_SHARD_CACHE_BYTES : Infinity;
		const configuredBudget = config.shardCacheMaxBytes;
		const budget = configuredBudget !== undefined && Number.isFinite(configuredBudget)
			? Math.max(0, Math.floor(configuredBudget))
			: defaultBudget;
		// A burst of large positional loads must not evict the hot vocabulary and frequencies.
		const reserved = Math.max(0, config.reservedPositionCacheBytes ?? 0);
		this.#positionsShards = new WeightedLruCache(Math.max(0, Math.floor(budget * 0.75) - reserved));
		this.#otherIndexShards = new WeightedLruCache(Math.floor(budget * 0.25));
		this.#patternTermIds = new WeightedLruCache(
			budget === Infinity ? Infinity : Math.min(MAX_PATTERN_CACHE_BYTES, Math.floor(budget / 16))
		);
	}

	get #preserveEnie(): boolean {
		return this.#manifest?.normalization?.preserveEnie ?? this.#fallbackPreserveEnie;
	}

	get manifest(): TexoroIndexManifest | null {
		return this.#manifest;
	}

	get indexedWorkIds(): string[] {
		return Array.from(this.#docIdByWorkId.keys());
	}

	async warmupForFirstSearch(options: WarmupOptions = {}): Promise<void> {
		if (this.#firstSearchWarmupPromise) return this.#firstSearchWarmupPromise;

		this.#firstSearchWarmupPromise = (async () => {
			await this.initialize();
			await Promise.all([
				this.#warmupVocabShards(options.vocabBudgetBytes ?? DEFAULT_WARMUP_VOCAB_BUDGET),
				this.#warmupPostingsShards(options.postingsBudgetBytes ?? DEFAULT_WARMUP_POSTINGS_BUDGET)
			]);
		})().catch(error => {
			this.#firstSearchWarmupPromise = null;
			throw error;
		});

		return this.#firstSearchWarmupPromise;
	}

	async warmupWildcardSupport(options: WarmupOptions = {}): Promise<void> {
		if (this.#wildcardWarmupPromise) return this.#wildcardWarmupPromise;

		this.#wildcardWarmupPromise = (async () => {
			await this.initialize();
			await this.#ensureWildcardSupport();
			await Promise.all([
				this.warmupForFirstSearch(options),
				this.#warmupKgramShards(options.kgramBudgetBytes ?? DEFAULT_WARMUP_KGRAM_BUDGET)
			]);
		})().catch(error => {
			this.#wildcardWarmupPromise = null;
			throw error;
		});

		return this.#wildcardWarmupPromise;
	}

	async warmupAllTexts(options: TextWarmupOptions = {}): Promise<void> {
		await this.initialize();
		const docIdsSource = options.docIds ?? Array.from(this.#docRowById.keys()).sort((a, b) => a - b);
		const limit =
			typeof options.limit === 'number' && options.limit > 0
				? Math.min(options.limit, docIdsSource.length)
				: docIdsSource.length;
		const docIds = docIdsSource.slice(0, limit);
		if (docIds.length === 0) return;

		await this.#warmupPreparedTexts(docIds, options.concurrency ?? DEFAULT_TEXT_WARMUP_CONCURRENCY);
	}

	async primeQuery(query: string, options: PrimeQueryOptions = {}): Promise<void> {
		const normalizedQuery = query.trim();
		if (!normalizedQuery) return;

		const cacheKey = `${normalizedQuery}::${options.prefetchTexts === true ? 'texts' : 'index'}::${
			options.textLimit ?? ''
		}`;
		const pending = this.#primedQueries.get(cacheKey);
		if (pending) return pending;

		const primePromise = (async () => {
			await this.initialize();
			const parsed = options.structuredQuery
				? parseStructuredQuery(options.structuredQuery, this.#preserveEnie)
				: options.structuredClauses?.length
					? parseStructuredSearchQuery(options.structuredClauses, this.#preserveEnie)
					: parseSearchQuery(normalizedQuery, this.#preserveEnie);
			if (parsed.groups.length === 0) return;

			const groupEvaluations: GroupEvaluation[] = [];
			const retrievalScores = new Map<number, number>();

			for (const group of parsed.groups) {
				const evaluated = await this.#evaluateGroup(group);
				groupEvaluations.push(evaluated);
				for (const [docId, score] of evaluated.scores) {
					const current = retrievalScores.get(docId) ?? 0;
					if (score > current) retrievalScores.set(docId, score);
				}
			}

			if (!options.prefetchTexts) return;

			const candidates = unionSets(groupEvaluations.map((group) => group.docs));
			const selectedWorkIds = new Set((options.workIds ?? []).map((id) => id.trim()).filter(Boolean));
			const metadataFilters = buildMetadataFilters(options);
			const restrictedCandidates =
				selectedWorkIds.size > 0
					? new Set(
							Array.from(candidates).filter((docId) => {
								const row = this.#docRowById.get(docId);
								return row
									? selectedWorkIds.has(row[1]) &&
										matchesMetadataFilters(options.workMetaById?.get(row[1]), metadataFilters)
									: false;
							})
						)
					: metadataFilters.hasFilters
						? new Set(
								Array.from(candidates).filter((docId) => {
									const row = this.#docRowById.get(docId);
									return row ? matchesMetadataFilters(options.workMetaById?.get(row[1]), metadataFilters) : false;
								})
							)
						: candidates;
			const orderedCandidates = sortedNumeric(restrictedCandidates).sort(
				(a, b) => (retrievalScores.get(b) ?? 0) - (retrievalScores.get(a) ?? 0)
			);
			if (orderedCandidates.length === 0) return;

			const textLimit =
				typeof options.textLimit === 'number' && options.textLimit > 0
					? Math.min(options.textLimit, orderedCandidates.length)
					: Math.min(8, orderedCandidates.length);
			await this.#warmupPreparedTexts(
				orderedCandidates.slice(0, textLimit),
				options.textConcurrency ?? DEFAULT_TEXT_WARMUP_CONCURRENCY
			);
		})();

		this.#primedQueries.set(cacheKey, primePromise);
		try {
			await primePromise;
		} finally {
			this.#primedQueries.delete(cacheKey);
		}
	}

	async initialize(): Promise<void> {
		if (this.#initialized) return;
		if (!this.#indexBaseUrl && !this.#indexLoader) {
			throw new Error(
				'Falta PUBLIC_R2_PUBLIC_ASSETS_BASE_URL o PUBLIC_TEXORO_INDEX_BASE_URL para inicializar TEXORO.'
			);
		}

		const manifest = await this.#fetchJson<TexoroIndexManifest>('manifest.json', null);
		if (this.#frequencyOnly && (manifest.features?.positions !== false || manifest.shards.positions?.length)) {
			throw new Error('El navegador requiere un índice de TEXORO sin posiciones.');
		}
		this.#manifest = manifest;

		if (this.#cacheInIndexedDb) {
			await this.#cache.clearMismatchedVersion(manifest.indexVersion);
		}

		const publicIdsPath = manifest.features?.publicIds === true ? manifest.files.publicIds : undefined;
		const [worksFile, vocabRoot, publicIdsFile] = await Promise.all([
			this.#fetchJson<TexoroWorksFile>('works.json', manifest.indexVersion),
			this.#fetchJson<TexoroVocabRoot>('vocab.json', manifest.indexVersion),
			publicIdsPath
				? this.#fetchJson<TexoroPublicIdsFile>(publicIdsPath, manifest.indexVersion)
				: Promise.resolve(null)
		]);

		this.#worksFile = worksFile;
		this.#vocabRoot = vocabRoot;
		this.#postingFor = termRouter(manifest.shards?.postings, vocabRoot.totalTerms);
		this.#positionFor = termRouter(manifest.shards?.positions, vocabRoot.totalTerms);
		if (!this.#frequencyOnly && !this.#positionFor) this.#postingFor = undefined;

		this.#docRowById = new Map(worksFile.works.map((row) => [row[0], row]));
		this.#docIdByWorkId = new Map(worksFile.works.map((row) => [row[1], row[0]]));
		this.#docIdByPublicId = new Map(publicIdsFile?.publicIds.map(([docId, publicId]) => [publicId, docId]) ?? []);
		this.#publicIdByDocId = new Map(publicIdsFile?.publicIds ?? []);
		// A single-term position shard identifies its word and ID exactly. Both shard
		// ranges come from the same pinned manifest. Older formats use vocabulary lookup.
		for (const shard of manifest.shards?.positions ?? []) {
			this.#positionBytes.set(shard.id, shard.estimatedBytes);
			const id = shard.minTermId;
			if (shard.termsCount !== 1 || !shard.termMin || shard.termMin !== shard.termMax ||
				id === undefined || !Number.isSafeInteger(id) || id < 0 || id !== shard.maxTermId) continue;
			const posting = manifest.shards.postings?.find((part) =>
				part.minTermId !== undefined && part.maxTermId !== undefined &&
				part.minTermId <= id && id <= part.maxTermId);
			if (!posting || !posting.termMin || !posting.termMax ||
				shard.termMin < posting.termMin || shard.termMin > posting.termMax) continue;
			this.#exactTermIds.set(shard.termMin, id);
			this.#termMetaById.set(id, {
				term: shard.termMin, termId: id, postingsShard: posting.id, positionsShard: shard.id
			});
		}
		this.#initialized = true;
	}

	async #ensureWildcardSupport(): Promise<void> {
		if (this.#kgramsRoot) return;
		this.#wildcardSupportPromise ??= this.#fetchJson<TexoroKgramsRoot>('kgrams.json', this.#manifest!.indexVersion)
			.then(root => { this.#kgramsRoot = root; })
			.finally(() => { this.#wildcardSupportPromise = null; });
		await this.#wildcardSupportPromise;
	}

	async #ensureLengths(): Promise<void> {
		if (this.#wildcardLengths) return;
		this.#lengthsPromise ??= this.#fetchJson<TexoroWildcardLengths>('wildcard-lengths.json', this.#manifest!.indexVersion)
			.then(root => { this.#wildcardLengths = root; })
			.finally(() => { this.#lengthsPromise = null; });
		await this.#lengthsPromise;
	}

	canSearchWithoutCatalog(options: SearchOptions): boolean {
		return !buildMetadataFilters(options).hasFilters;
	}

	async search(query: string, workMetaById: Map<string, TexoroWorkMeta>, options: SearchOptions = {}): Promise<SearchExecution> {
		const startedAt = performance.now();
		const positionsShardLoadsAtStart = this.#positionsShardLoadCount;
		const textLoadsAtStart = this.#textLoadCount;
		await this.initialize();
		const normalizedQuery = normalizePlainText(query, this.#preserveEnie);
		const parsed = options.structuredQuery
			? parseStructuredQuery(options.structuredQuery, this.#preserveEnie)
			: options.structuredClauses?.length
				? parseStructuredSearchQuery(options.structuredClauses, this.#preserveEnie)
				: parseSearchQuery(query, this.#preserveEnie);

		if (parsed.groups.length === 0) {
			return {
				query,
				normalizedQuery,
				parsed,
				results: [],
				allResults: [],
				candidateCount: 0,
				textsWithOccurrences: 0,
				totalOccurrences: 0,
				verifiedCount: 0,
				positionsShardLoads: this.#positionsShardLoadCount - positionsShardLoadsAtStart,
				textLoads: this.#textLoadCount - textLoadsAtStart,
				elapsedMs: Math.round(performance.now() - startedAt)
			};
		}

		const metadataFilters = buildMetadataFilters(options);
		const selectedWorkIds = new Set((options.workIds ?? []).map((id) => id.trim()).filter(Boolean));
		const authorSections = this.#buildAuthorSections(workMetaById, metadataFilters, selectedWorkIds);
		const scope: PositionScope = { authorSections };
		if ((selectedWorkIds.size || metadataFilters.hasFilters) &&
			parsed.groups.some(group => group.some(clause => clause.kind !== 'term'))) {
			scope.allowedDocs = new Set<number>();
			for (const [docId, row] of this.#docRowById) {
				if (selectedWorkIds.size && !selectedWorkIds.has(row[1])) continue;
				if (!matchesMetadataFilters(workMetaById.get(row[1]), metadataFilters)) continue;
				if (authorSections.get(docId)?.some(Boolean) === false) continue;
				scope.allowedDocs.add(docId);
			}
		}
		const groupEvaluations: GroupEvaluation[] = [];
		const retrievalScores = new Map<number, number>();

		const keepStarts = parsed.groups.length > 1 &&
			parsed.groups.flat().filter(c => c.kind === 'phrase').length > 1;
		for (const group of parsed.groups) {
			const evaluated = await this.#evaluateGroup(group, scope, keepStarts);
			groupEvaluations.push(evaluated);
			for (const [docId, score] of evaluated.scores) {
				const current = retrievalScores.get(docId) ?? 0;
				if (score > current) retrievalScores.set(docId, score);
			}
		}

		const candidates = unionSets(groupEvaluations.map((group) => group.docs));
		const restrictedCandidates =
			selectedWorkIds.size > 0
				? new Set(
						Array.from(candidates).filter((docId) => {
							const row = this.#docRowById.get(docId);
							return row
								? selectedWorkIds.has(row[1]) &&
									matchesMetadataFilters(workMetaById.get(row[1]), metadataFilters)
								: false;
						})
					)
				: metadataFilters.hasFilters
					? new Set(
							Array.from(candidates).filter((docId) => {
								const row = this.#docRowById.get(docId);
								return row ? matchesMetadataFilters(workMetaById.get(row[1]), metadataFilters) : false;
							})
						)
					: candidates;
		const orderedCandidates = sortedNumeric(restrictedCandidates).sort(
			(a, b) => (retrievalScores.get(b) ?? 0) - (retrievalScores.get(a) ?? 0)
		);

		const verifiedCount = 0;
		const rawResults: (SearchResult & { totalOccurrences: number })[] = [];

		for (const docId of orderedCandidates) {
			const matchByKey = new Map<string, SearchResultMatch>();
			let matchedGroups = 0;
			const addMatch = (kind: SearchResultMatch['kind'], source: string, occurrences: number): void => {
				if (occurrences <= 0) return;
				const key = `${kind}:${source}`;
				const existing = matchByKey.get(key);
				if (existing) {
					existing.occurrences = Math.max(existing.occurrences, occurrences);
					return;
				}
				matchByKey.set(key, {
					kind,
					source,
					occurrences,
					...(authorSections.has(docId) ? { poemAuthorFilter: {
						authorIds: metadataFilters.traditionalAuthorIds,
						match: metadataFilters.traditionalMatch
					} } : {})
				});
			};

			for (const group of groupEvaluations) {
				if (!group.docs.has(docId)) continue;

				let groupOk = true;
				const consumedByProximity = new Set<string>();
				for (const clause of group.clauses) {
					if (clause.clause.kind === 'proximity') {
						consumedByProximity.add(this.#formatClauseSource(clause.clause.left));
					} else if (clause.clause.kind === 'proximityGroup') {
						consumedByProximity.add(this.#formatClauseSource(clause.clause.anchor));
					}
				}

				for (const clause of group.clauses) {
					const clauseSource = this.#formatClauseSource(clause.clause);
					if (clause.clause.kind === 'term') {
						if (!consumedByProximity.has(clauseSource)) {
							addMatch('term', clause.clause.pattern, clause.scores.get(docId) ?? 0);
						}
						continue;
					}
					if (clause.clause.kind === 'proximity') {
						addMatch(
							'proximity',
							this.#formatProximitySource(
								clause.clause.left,
								clause.clause.right,
								clause.clause.distance,
								clause.clause.order
							),
							clause.scores.get(docId) ?? 0
						);
						continue;
					}
					if (clause.clause.kind === 'proximityGroup') {
						addMatch(
							'proximityGroup',
							this.#formatProximityGroupSource(clause.clause),
							clause.scores.get(docId) ?? 0
						);
						continue;
					}

					const phraseCount = clause.scores.get(docId) ?? 0;
					if (phraseCount <= 0) {
						groupOk = false;
						break;
					}
					if (!consumedByProximity.has(clauseSource)) {
						addMatch('phrase', `"${clause.clause.literal}"`, phraseCount);
					}
				}

				if (!groupOk) continue;
				matchedGroups += 1;
			}

			if (matchedGroups === 0) continue;

			const row = this.#docRowById.get(docId);
			if (!row) continue;
			const workId = row[1];

			const matches = Array.from(matchByKey.values());
			let duplicateSpans = 0;
			if (keepStarts && matches.filter(m => m.kind === 'phrase').length > 1) {
				const seen = new Map<number, Set<number>>();
				const counted = new Set<string>();
				for (const group of groupEvaluations) {
					if (!group.docs.has(docId)) continue;
					for (const {clause, starts} of group.clauses) {
						if (clause.kind !== 'phrase' || !starts || counted.has(clause.literal)) continue;
						if (!matches.some(m => m.kind === 'phrase' && m.source === '"'+clause.literal+'"')) continue;
						counted.add(clause.literal);
						const width = clause.patterns.length;
						const positions = seen.get(width) ?? new Set<number>();
						for (const start of starts.get(docId) ?? []) {
							if (positions.has(start)) duplicateSpans++;
							else positions.add(start);
						}
						seen.set(width, positions);
					}
				}
			}
			rawResults.push({
				totalOccurrences: matches.reduce((sum, match) => sum + (match.occurrences ?? 0), 0) - duplicateSpans,
				workId,
				publicId: this.#publicIdByDocId.get(docId) ?? null,
				docId,
				docTokenCount: this.#filteredTokenCount(docId, authorSections),
				score: (retrievalScores.get(docId) ?? 0) + matchedGroups,
				meta: workMetaById.get(workId),
				matches
			});
		}

		rawResults.sort((a, b) => b.score - a.score || a.docId - b.docId);
		const textsWithOccurrences = rawResults.length;
		if (parsed.groups.length > 1) await this.#discountOverlappingTerms(rawResults, authorSections);
		const totalOccurrences = rawResults.reduce((sum, result) => sum + result.totalOccurrences, 0);

		const limit = options.limit ?? DEFAULT_LIMIT;
		const results = rawResults.slice(0, limit);
		if (options.includeSnippets === true) {
			await this.#fillMissingSnippets(results, parsed, options.snippetRadius);
		}

		return {
			query,
			normalizedQuery,
			parsed,
			results,
			allResults: rawResults,
			candidateCount: orderedCandidates.length,
			textsWithOccurrences,
			totalOccurrences,
			verifiedCount,
			positionsShardLoads: this.#positionsShardLoadCount - positionsShardLoadsAtStart,
			textLoads: this.#textLoadCount - textLoadsAtStart,
			elapsedMs: Math.round(performance.now() - startedAt)
		};
	}

	// The same vocabulary entry can satisfy several OR alternatives. Keep each
	// match intact for drill-down, but count its postings only once per work.
	async #discountOverlappingTerms(
		results: (SearchResult & { totalOccurrences: number })[],
		authorSections: AuthorSections
	): Promise<void> {
		const patterns = new Set<string>();
		const byDoc = new Map<number, SearchResult & { totalOccurrences: number }>();
		for (const result of results) {
			const terms = result.matches.filter((match) => match.kind === 'term');
			if (terms.length < 2) continue;
			byDoc.set(result.docId, result);
			for (const term of terms) patterns.add(term.source);
		}
		if (![...patterns].some((pattern) => /[*?]/.test(pattern))) return;

		// A universal term already covers every hit of every other term in that work.
		for (const [docId, result] of byDoc) {
			const terms = result.matches.filter(match => match.kind === 'term');
			const all = terms.find(term => anyToken(term.source));
			if (!all) continue;
			result.totalOccurrences -= terms.reduce((n, term) => n + (term.occurrences ?? 0), 0) - (all.occurrences ?? 0);
			byDoc.delete(docId);
		}
		if (!byDoc.size) return;
		const firstPattern = new Map<number, string>();
		const overlaps = new Map<number, Set<string>>();
		for (const pattern of patterns) {
			if (anyToken(pattern)) continue;
			for (const id of await this.#resolvePatternTermIds(pattern)) {
				const first = firstPattern.get(id);
				if (first === undefined) firstPattern.set(id, pattern);
				else {
					const sources = overlaps.get(id) ?? new Set([first]);
					sources.add(pattern);
					overlaps.set(id, sources);
				}
			}
		}

		for (const [id, sources] of overlaps) {
			const discount = (docId: number, count: number) => {
				const result = byDoc.get(docId);
				if (!result) return;
				// Only branches satisfied by this work contributed to its count.
				const copies = result.matches.filter((match) => match.kind === 'term' && sources.has(match.source)).length;
				if (copies > 1) result.totalOccurrences -= (copies - 1) * count;
			};
			const postings = await this.#getPostingsForTerm(id);
			for (const [docId, count] of postings) {
				if (!authorSections.has(docId)) discount(docId, count);
			}
			if (postings.some(([docId]) => byDoc.has(docId) && authorSections.has(docId))) {
				for (const [docId, , occurrences] of await this.#getPositionsForTerm(id, new Set(authorSections.keys()))) {
					if (authorSections.has(docId)) discount(docId, occurrences.filter((tokenIndex) =>
						this.#matchesAuthorSection(docId, tokenIndex, authorSections)).length);
				}
			}
		}
	}

	async ensureSnippets(results: SearchResult[], query: string, options: Pick<SearchOptions, 'snippetRadius'> = {}): Promise<void> {
		if (results.length === 0) return;
		await this.initialize();
		const parsed = parseSearchQuery(query, this.#preserveEnie);
		if (parsed.groups.length === 0) return;
		await this.#fillMissingSnippets(results, parsed, options.snippetRadius);
	}

	async getOccurrencesForMatch(
		result: Pick<SearchResult, 'docId' | 'workId' | 'publicId'>,
		match: SearchResultMatch,
		options: MatchOccurrencesOptions = {}
	): Promise<SearchMatchOccurrences> {
		await this.initialize();
		const requestedRow = this.#docRowById.get(result.docId);
		const docIdFromPublicId =
			typeof result.publicId === 'number' ? this.#docIdByPublicId.get(result.publicId) : undefined;
		const resolvedDocId =
			docIdFromPublicId ??
			(requestedRow?.[1] === result.workId ? result.docId : this.#docIdByWorkId.get(result.workId));
		const prepared = resolvedDocId === undefined ? null : await this.#getPreparedText(resolvedDocId);
		if (!prepared) {
			return {
				workId: result.workId,
				docId: result.docId,
				match,
				count: 0,
				items: [],
				truncated: false
			};
		}

		const authorSections: AuthorSections = match.poemAuthorFilter
			? new Map([[resolvedDocId!, this.#allowedAuthorSections(resolvedDocId!, match.poemAuthorFilter)]])
			: new Map();
		const matchesAuthor = (tokenIndex: number): boolean => this.#matchesAuthorSection(resolvedDocId!, tokenIndex, authorSections);

		const maxItems = options.maxItems ?? 300;
		const snippetRadius = options.snippetRadius ?? DEFAULT_SNIPPET_RADIUS;
		const snippetMode = options.snippetMode === 'lines' ? 'lines' : 'chars';
		const lineContext = options.lineContext ?? DEFAULT_LINE_CONTEXT;
		const sectionBoundaries: number[] = [];
		for (let offset = prepared.raw.indexOf('\f'); offset >= 0; offset = prepared.raw.indexOf('\f', offset + 1)) {
			sectionBoundaries.push(offset);
		}
		const nextSectionBoundaryIndex = (offset: number): number => {
			let low = 0;
			let high = sectionBoundaries.length;
			while (low < high) {
				const mid = Math.floor((low + high) / 2);
				if (sectionBoundaries[mid] < offset) low = mid + 1;
				else high = mid;
			}
			return low;
		};
		// Reuse line ranges across occurrences; a long prose work may have thousands of matches.
		const snippetSections = new Map<string, { raw: string; lineRanges: TextLineRange[] }>();
		const buildOccurrenceSnippet = (
			start: number,
			end: number,
			highlights: RawOccurrenceHighlight[]
		): Pick<SearchMatchOccurrence, 'snippet' | 'highlights'> => {
			const precedingBoundary = nextSectionBoundaryIndex(start + 1) - 1;
			const sectionStart = precedingBoundary < 0 ? 0 : sectionBoundaries[precedingBoundary] + 1;
			const sectionEnd = sectionBoundaries[nextSectionBoundaryIndex(end)] ?? prepared.raw.length;
			const sectionKey = `${sectionStart}:${sectionEnd}`;
			let section = snippetSections.get(sectionKey);
			if (!section) {
				const raw = prepared.raw.slice(sectionStart, sectionEnd);
				section = { raw, lineRanges: snippetMode === 'lines' ? buildTextLineRanges(raw) : [] };
				snippetSections.set(sectionKey, section);
			}
			const localHighlights = highlights.map((highlight) => ({
				...highlight, start: highlight.start - sectionStart, end: highlight.end - sectionStart
			}));
			return snippetMode === 'lines'
				? buildLineSnippetWithHighlights(section.raw, start - sectionStart, end - sectionStart, localHighlights, section.lineRanges, lineContext)
				: buildSnippetWithHighlights(section.raw, start - sectionStart, end - sectionStart, localHighlights, snippetRadius);
		};
		const patterns = this.#extractPatternsFromMatch(match);
		if (patterns.length === 0) {
			return {
				workId: result.workId,
				docId: result.docId,
				match,
				count: 0,
				items: [],
				truncated: false
			};
		}

		const items: SearchMatchOccurrence[] = [];
		let count = 0;

		if (match.kind === 'proximityGroup') {
			const group = this.#parseProximityGroupSource(match.source);
			if (!group) {
				return { workId: result.workId, docId: result.docId, match, count: 0, items: [], truncated: false };
			}
			const sourcePatterns = (value: string): string[] =>
				value
					.replace(/^"|"$/g, '')
					.split(/\s+/)
					.map((part) => normalizePattern(part, this.#preserveEnie))
					.filter(Boolean);
			const anchorSpans = findPreparedSpans(prepared.tokens, sourcePatterns(group.anchor))
				.filter((span) => matchesAuthor(span.tokenStart + 1) && this.#sameSection(resolvedDocId!, span.tokenStart + 1, span.tokenEnd + 1));
			const termSpans = group.terms.map((term) =>
				findPreparedSpans(prepared.tokens, sourcePatterns(term.value))
					.filter((span) => matchesAuthor(span.tokenStart + 1) && this.#sameSection(resolvedDocId!, span.tokenStart + 1, span.tokenEnd + 1))
			);
			const seenGroupOccurrences = new Set<string>();

			for (const anchor of anchorSpans) {
				const candidatesByTerm = group.terms.map((term, index) =>
					this.#groupCandidates(resolvedDocId!, anchor, termSpans[index], term, 1)
				);
				const selected = assignDistinctProximitySpans(candidatesByTerm);
				if (!selected) continue;
				const spans = [anchor, ...selected];
				const occurrenceKey = canonicalSpanSetKey(spans);
				if (seenGroupOccurrences.has(occurrenceKey)) continue;
				seenGroupOccurrences.add(occurrenceKey);
				count += 1;
				if (items.length >= maxItems) continue;
				const first = spans.reduce((current, span) => (span.start < current.start ? span : current));
				const last = spans.reduce((current, span) => (span.end > current.end ? span : current));
				const snippet = buildOccurrenceSnippet(
					first.start,
					last.end,
					spans.map((span) => ({
						start: span.start,
						end: span.end,
						tokenIndex: span.tokenStart + 1
					}))
				);
				items.push({
					start: first.start,
					end: last.end,
					tokenIndex: Math.min(...spans.map((span) => span.tokenStart)) + 1,
					tokenEndIndex: Math.max(...spans.map((span) => span.tokenEnd)) + 1,
					tokenCount: prepared.tokens.length,
					...snippet
				});
			}
		} else if (match.kind === 'proximity') {
			const proximity = this.#parseProximitySource(match.source);
			if (!proximity) {
				return {
					workId: result.workId,
					docId: result.docId,
					match,
					count: 0,
					items: [],
					truncated: false
				};
			}
			const leftSpans = findPreparedSpans(prepared.tokens, proximity.left)
				.filter((span) => matchesAuthor(span.tokenStart + 1) && this.#sameSection(resolvedDocId!, span.tokenStart + 1, span.tokenEnd + 1));
			const rightSpans = findPreparedSpans(prepared.tokens, proximity.right)
				.filter((span) => matchesAuthor(span.tokenStart + 1) && this.#sameSection(resolvedDocId!, span.tokenStart + 1, span.tokenEnd + 1));
			count = this.#countProximityPairs(resolvedDocId!, leftSpans, rightSpans, proximity, 1, (left, right) => {
				if (items.length >= maxItems) return;
				const first = left.start < right.start ? left : right;
				const last = left.start < right.start ? right : left;
				const snippet = buildOccurrenceSnippet(first.start, last.end, [
					{ start: left.start, end: left.end, tokenIndex: left.tokenStart + 1 },
					{ start: right.start, end: right.end, tokenIndex: right.tokenStart + 1 }
				]);
				items.push({
					start: first.start,
					end: last.end,
					tokenIndex: first.tokenStart + 1,
					tokenEndIndex: last.tokenEnd + 1,
					tokenCount: prepared.tokens.length,
					...snippet
				});
			});
		} else if (match.kind === 'term') {
			const matchers = patterns.map(compilePattern);
			for (let index = 0; index < prepared.tokens.length; index += 1) {
				const token = prepared.tokens[index];
				if (!matchesAuthor(index + 1) || !matchers.some(matches => matches(token.norm))) continue;
				count += 1;
				if (items.length < maxItems) {
					const snippet = buildOccurrenceSnippet(
						token.start,
						token.end,
						[{ start: token.start, end: token.end, tokenIndex: index + 1 }]
					);
					items.push({
						start: token.start,
						end: token.end,
						tokenIndex: index + 1,
						tokenEndIndex: index + 1,
						tokenCount: prepared.tokens.length,
						...snippet
					});
				}
			}
		} else {
			const matchers = patterns.map(compilePattern);
			const tokenCount = prepared.tokens.length;
			const maxStart = tokenCount - matchers.length;
			for (let start = 0; start <= maxStart; start += 1) {
				if (!matchesAuthor(start + 1)) continue;
				let matched = true;
				for (let offset = 0; offset < matchers.length; offset += 1) {
					const token = prepared.tokens[start + offset];
					if (!matchers[offset](token.norm)) {
						matched = false;
						break;
					}
				}
				if (!matched || !this.#sameSection(resolvedDocId!, start + 1, start + matchers.length)) continue;
				count += 1;
				if (items.length < maxItems) {
					const first = prepared.tokens[start];
					const last = prepared.tokens[start + matchers.length - 1];
					const snippet = buildOccurrenceSnippet(
						first.start,
						last.end,
						[{ start: first.start, end: last.end, tokenIndex: start + 1 }]
					);
					items.push({
						start: first.start,
						end: last.end,
						tokenIndex: start + 1,
						tokenEndIndex: start + matchers.length,
						tokenCount,
						...snippet
					});
				}
			}
		}

		return {
			workId: result.workId,
			docId: result.docId,
			match,
			count,
			items,
			truncated: count > items.length
		};
	}

	async #fillMissingSnippets(results: SearchResult[], parsed: ParsedQuery, snippetRadius?: number): Promise<void> {
		const fallbackPatterns = parsed.groups
			.flatMap((group) => group)
			.flatMap((clause) => this.#patternsForClause(clause))
			.slice(0, 6);

		if (fallbackPatterns.length === 0) return;

		for (const result of results) {
			if (result.snippet) continue;
			// A phrase or proximity condition must display the actual matching span.
			// A single token (especially a star) is not sufficient evidence.
			if (result.matches.some(match => match.kind !== 'term' || match.poemAuthorFilter)) {
				for (const match of result.matches) {
					const details = await this.getOccurrencesForMatch(result, match, { maxItems: 1, snippetRadius });
					if (details.items[0]) { result.snippet = details.items[0].snippet; break; }
				}
				continue;
			}
			const patterns = result.matches.length ? result.matches.flatMap(match => this.#extractPatternsFromMatch(match)) : fallbackPatterns;
			const snippet = await this.#findSnippetForPatterns(result.docId, patterns, snippetRadius);
			if (snippet) result.snippet = snippet;
		}
	}

	async #findSnippetForPatterns(
		docId: number,
		patterns: string[],
		snippetRadius = DEFAULT_SNIPPET_RADIUS
	): Promise<string | undefined> {
		const prepared = await this.#getPreparedText(docId);
		if (!prepared) return undefined;
		const matchers = patterns.map(compilePattern);
		for (const token of prepared.tokens) {
			if (matchers.some(matches => matches(token.norm))) {
				const sectionStart = prepared.raw.lastIndexOf('\f', token.start) + 1;
				const nextBoundary = prepared.raw.indexOf('\f', token.end);
				const sectionEnd = nextBoundary < 0 ? prepared.raw.length : nextBoundary;
				return buildSnippet(prepared.raw.slice(sectionStart, sectionEnd), token.start - sectionStart, token.end - sectionStart, snippetRadius);
			}
		}
		return undefined;
	}

	#extractPatternsFromMatch(match: SearchResultMatch): string[] {
		if (match.kind === 'proximityGroup') {
			const group = this.#parseProximityGroupSource(match.source);
			if (!group) return [];
			return [group.anchor, ...group.terms.map((term) => term.value)]
				.flatMap((part) => part.replace(/^"|"$/g, '').split(/\s+/))
				.map((part) => normalizePattern(part, this.#preserveEnie))
				.filter(Boolean);
		}
		if (match.kind === 'proximity') {
			const proximity = this.#parseProximitySource(match.source);
			const parts = proximity
				? [...proximity.left, ...proximity.right]
				: match.source.split(/\s+~(?:any|after|before)<=\d+\s+|\s+~\d+\s+/);
			return parts
				.flatMap((part) => part.trim().split(/\s+/))
				.map((part) => normalizePattern(part, this.#preserveEnie))
				.filter((part) => part.length > 0);
		}
		if (match.kind === 'term') {
			const normalized = normalizePattern(match.source, this.#preserveEnie);
			return normalized ? [normalized] : [];
		}

		const source = match.source.trim();
		const phraseBody =
			source.startsWith('"') && source.endsWith('"') ? source.slice(1, -1) : source;
		const patterns = phraseBody
			.split(/\s+/)
			.map((part) => normalizePattern(part, this.#preserveEnie))
			.filter((part) => part.length > 0);
		return patterns;
	}

	#patternsForClause(clause: ParsedQueryClause): string[] {
		if (clause.kind === 'term') return [clause.pattern];
		if (clause.kind === 'phrase') return clause.patterns;
		if (clause.kind === 'proximityGroup') {
			return [
				...this.#patternsForClause(clause.anchor),
				...clause.terms.flatMap((term) => this.#patternsForClause(term.right))
			];
		}
		return [...this.#patternsForClause(clause.left), ...this.#patternsForClause(clause.right)];
	}

	#parseProximityGroupSource(source: string): {
		anchor: string;
		terms: Array<{ value: string; distance: number; order: 'any' | 'after' | 'before' }>;
	} | null {
		try {
			const raw = JSON.parse(source) as Record<string, unknown>;
			if (typeof raw.anchor !== 'string' || !Array.isArray(raw.terms)) return null;
			const terms = raw.terms
				.map((item) => {
					if (!item || typeof item !== 'object') return null;
					const term = item as Record<string, unknown>;
					if (typeof term.value !== 'string' || typeof term.distance !== 'number') return null;
					const order = term.order === 'before' || term.order === 'after' ? term.order : 'any';
					return {
						value: term.value,
						distance: Math.min(100, Math.max(0, Math.floor(term.distance))),
						order
					};
				})
				.filter((term): term is { value: string; distance: number; order: 'any' | 'after' | 'before' } => Boolean(term));
			return raw.anchor.trim() && terms.length > 0 ? { anchor: raw.anchor, terms } : null;
		} catch {
			return null;
		}
	}

	#parseProximitySource(
		source: string
	): { left: string[]; right: string[]; distance: number; order: 'any' | 'after' | 'before' } | null {
		const match = source.match(/^(.*?)\s+~(any|after|before)<=(\d+)\s+(.*?)$/);
		const legacyMatch = match ? null : source.match(/^(.*?)\s+~(\d+)\s+(.*?)$/);
		const parts = match
			? { left: match[1], order: match[2] as 'any' | 'after' | 'before', distance: match[3], right: match[4] }
			: legacyMatch
				? { left: legacyMatch[1], order: 'after' as const, distance: legacyMatch[2], right: legacyMatch[3] }
				: null;
		if (!parts) return null;
		const left = parts.left
			.replace(/^"|"$/g, '')
			.split(/\s+/)
			.map((part) => normalizePattern(part, this.#preserveEnie))
			.filter(Boolean);
		const right = parts.right
			.replace(/^"|"$/g, '')
			.split(/\s+/)
			.map((part) => normalizePattern(part, this.#preserveEnie))
			.filter(Boolean);
		const parsedDistance = Number.parseInt(parts.distance, 10);
		const distance = Math.min(100, Math.max(0, Number.isFinite(parsedDistance) ? parsedDistance : 0));
		return left.length && right.length ? { left, right, distance, order: parts.order } : null;
	}

	async getPreviewsForResults(
		items: PreviewRequestItem[],
		options: PreviewOptions = {}
	): Promise<{
		items: Array<{
			docId: number;
			workId: string;
			snippets: Array<SearchMatchOccurrence & { matchKey: string }>;
		}>;
	}> {
		await this.initialize();
		const maxItemsPerDoc = Math.max(1, Math.min(options.maxItemsPerDoc ?? 3, 10));
		const snippetRadius = options.snippetRadius ?? DEFAULT_SNIPPET_RADIUS;
		const output: Array<{
			docId: number;
			workId: string;
			snippets: Array<SearchMatchOccurrence & { matchKey: string }>;
		}> = [];

		for (const item of items) {
			const snippets: Array<SearchMatchOccurrence & { matchKey: string }> = [];
			for (const match of item.matches) {
				if (snippets.length >= maxItemsPerDoc) break;
				const remainingItems = Math.max(1, maxItemsPerDoc - snippets.length);
				const details = await this.getOccurrencesForMatch(
					{ docId: item.docId, workId: item.workId, publicId: item.publicId },
					match,
					{ maxItems: remainingItems, snippetRadius }
				);
				for (const occurrence of details.items) {
					snippets.push({
						...occurrence,
						matchKey: `${match.kind}:${match.source}`
					});
					if (snippets.length >= maxItemsPerDoc) break;
				}
			}
			output.push({ docId: item.docId, workId: item.workId, snippets });
		}

		return { items: output };
	}

	#formatClauseSource(clause: ParsedQueryClause): string {
		if (clause.kind === 'term') return clause.pattern;
		if (clause.kind === 'phrase') return `"${clause.literal}"`;
		if (clause.kind === 'proximityGroup') return this.#formatProximityGroupSource(clause);
		return this.#formatProximitySource(clause.left, clause.right, clause.distance, clause.order);
	}

	#formatProximityGroupSource(clause: Extract<ParsedQueryClause, { kind: 'proximityGroup' }>): string {
		return JSON.stringify({
			anchor: this.#formatClauseSource(clause.anchor),
			terms: clause.terms.map((term) => ({
				value: this.#formatClauseSource(term.right),
				distance: term.distance,
				order: term.order
			}))
		});
	}

	#formatProximitySource(
		left: ParsedQueryClause,
		right: ParsedQueryClause,
		distance: number,
		order: 'any' | 'after' | 'before'
	): string {
		return `${this.#formatClauseSource(left)} ~${order}<=${distance} ${this.#formatClauseSource(right)}`;
	}

	async #getPreparedText(docId: number): Promise<PreparedText | null> {
		if (this.#frequencyOnly) throw new Error('El índice de frecuencias no admite acceso al texto.');
		const memory = this.#preparedTexts.get(docId);
		if (memory) return memory;
		const pending = this.#preparedTextLoads.get(docId);
		if (pending) return pending;

		const loadPromise = (async () => {
			const row = this.#docRowById.get(docId);
			if (!row) return null;
			const textKey = row[3];
			const manifest = this.#manifest;
			if (!manifest) return null;

			const cacheKey = `text:${textKey}`;
			let rawText: string | null = null;
			if (this.#cacheInIndexedDb) {
				rawText = await this.#cache.getText(cacheKey, manifest.indexVersion);
			}

			if (!rawText) {
				if (this.#textLoader) {
					rawText = await this.#textLoader(textKey);
					if (!rawText) {
						throw new Error(`Unable to fetch text ${textKey}: 404`);
					}
				} else {
					if (!this.#textsBaseUrl) {
						throw new Error('No hay cargador de TXT configurado para TEXORO.');
					}
					const response = await fetch(
						withIndexVersion(joinUrl(this.#textsBaseUrl, encodeURIComponent(textKey)), manifest.indexVersion)
					);
					if (!response.ok) {
						throw new Error(`Unable to fetch text ${textKey}: ${response.status}`);
					}
					rawText = await response.text();
				}
				if (this.#cacheInIndexedDb) {
					await this.#cache.setText(cacheKey, manifest.indexVersion, rawText);
				}
			}

			const prepared: PreparedText = {
				raw: rawText,
				tokens: tokenizeWithOffsets(rawText, this.#preserveEnie)
			};
			this.#textLoadCount += 1;
			this.#preparedTexts.set(docId, prepared);
			this.#trimPreparedTextCache();
			return prepared;
		})();

		this.#preparedTextLoads.set(docId, loadPromise);
		try {
			return await loadPromise;
		} finally {
			this.#preparedTextLoads.delete(docId);
		}
	}

	async #evaluateGroup(group: ParsedQueryClause[], scope: PositionScope = { authorSections: new Map() }, keepStarts = false): Promise<GroupEvaluation> {
		let currentDocs: Set<number> | null = null;
		let currentScores = new Map<number, number>();
		const clauses: ClauseEvaluation[] = [];

		for (const clause of group) {
			const evaluated = await this.#evaluateClause(clause, scope, keepStarts);
			clauses.push(evaluated);

			if (currentDocs === null) {
				currentDocs = new Set(evaluated.docs);
				currentScores = new Map(evaluated.scores);
				continue;
			}

			const nextDocs = intersectSets(currentDocs, evaluated.docs);
			const nextScores = new Map<number, number>();
			for (const docId of nextDocs) {
				nextScores.set(docId, (currentScores.get(docId) ?? 0) + (evaluated.scores.get(docId) ?? 0));
			}
			currentDocs = nextDocs;
			currentScores = nextScores;
		}

		return {
			clauses,
			docs: currentDocs ?? new Set<number>(),
			scores: currentScores
		};
	}

	async #evaluateClause(clause: ParsedQueryClause, scope: PositionScope, keepStarts: boolean): Promise<ClauseEvaluation> {
		if (clause.kind === 'term') {
			return this.#evaluateTermClause(clause.pattern, clause, scope.authorSections);
		}
		if (clause.kind === 'proximity') {
			return this.#evaluateProximityClause(clause, scope);
		}
		if (clause.kind === 'proximityGroup') {
			return this.#evaluateProximityGroupClause(clause, scope);
		}
		return this.#evaluatePhraseClause(clause.patterns, clause, scope, keepStarts);
	}

	#trimPreparedTextCache(): void {
		while (this.#preparedTexts.size > this.#preparedTextCacheMaxDocs) {
			const firstKey = this.#preparedTexts.keys().next().value as number | undefined;
			if (firstKey === undefined) return;
			this.#preparedTexts.delete(firstKey);
		}
	}

	async #evaluateTermClause(pattern: string, clause: ParsedQueryClause, authorSections: AuthorSections): Promise<ClauseEvaluation> {
		const docs = new Set<number>();
		const scores = new Map<number, number>();
		if (anyToken(pattern)) {
			for (const docId of this.#docRowById.keys()) {
				const count = this.#filteredTokenCount(docId, authorSections);
				if (!count) continue;
				docs.add(docId);
				scores.set(docId, count);
			}
			return { clause, docs, scores };
		}
		const termIds = await this.#resolvePatternTermIds(pattern);

		for await (const [termId, postings] of this.#postingsForPattern(termIds)) {
			const scopedCounts = new Map<number, number>();
			if (postings.some(([docId]) => authorSections.has(docId))) {
				for (const [docId, , occurrences] of await this.#getPositionsForTerm(termId, new Set(authorSections.keys()))) {
					if (!authorSections.has(docId)) continue;
					scopedCounts.set(docId, occurrences.filter((tokenIndex) =>
						this.#matchesAuthorSection(docId, tokenIndex, authorSections)).length);
				}
			}
			for (const [docId, tf] of postings) {
				const count = authorSections.has(docId) ? scopedCounts.get(docId) ?? 0 : tf;
				if (count <= 0) continue;
				docs.add(docId);
				scores.set(docId, (scores.get(docId) ?? 0) + count);
			}
		}

		return { clause, docs, scores };
	}

	async #evaluatePhraseClause(
		patterns: string[],
		clause: Extract<ParsedQueryClause, { kind: 'phrase' }>,
		scope: PositionScope, keepStarts: boolean
	): Promise<ClauseEvaluation> {
		if (patterns.length === 0) {
			return { clause, docs: new Set<number>(), scores: new Map<number, number>() };
		}

		const starts = keepStarts ? new Map<number, Uint32Array>() : undefined;
		const docs = new Set<number>();
		const scores = new Map<number, number>();
		for await (const [docId, [occurrences]] of this.#positionsForSimpleClause([clause], scope)) {
			docs.add(docId);
			scores.set(docId, occurrences.length);
			starts?.set(docId, Uint32Array.from(occurrences, span => span.tokenStart));
		}

		return { clause, docs, scores, starts };
	}

	#allowedAuthorSections(docId: number, filter: PoemAuthorFilter): boolean[] {
		const authors = this.#docRowById.get(docId)?.[7];
		if (!authors) {
			throw new Error('La búsqueda por poeta no está disponible temporalmente. Inténtalo de nuevo más tarde.');
		}
		return authors.map((ids) => matchesByMode(new Set(ids), filter.authorIds, filter.match));
	}

	#buildAuthorSections(workMetaById: Map<string, TexoroWorkMeta>, filters: NormalizedSearchMetadataFilters, selectedWorkIds: Set<string>): AuthorSections {
		const sections: AuthorSections = new Map();
		if (filters.traditionalAuthorIds.length === 0) return sections;
		for (const [docId, row] of this.#docRowById) {
			const meta = workMetaById.get(row[1]);
			if (!meta?.collectionSize || collectAuthorIds(meta.traditionalAttribution).size <= 1 ||
				!matchesMetadataFilters(meta, filters) || (selectedWorkIds.size > 0 && !selectedWorkIds.has(row[1]))) continue;
			sections.set(docId, this.#allowedAuthorSections(docId, {
				authorIds: filters.traditionalAuthorIds, match: filters.traditionalMatch
			}));
		}
		return sections;
	}

	#matchesAuthorSection(docId: number, tokenIndex: number, sections: AuthorSections): boolean {
		const allowed = sections.get(docId);
		if (!allowed) return true;
		const starts = this.#docRowById.get(docId)?.[6] ?? [1];
		let low = 0, high = starts.length;
		while (low < high) {
			const mid = Math.floor((low + high) / 2);
			if (starts[mid] <= tokenIndex) low = mid + 1;
			else high = mid;
		}
		return allowed[low - 1] === true;
	}

	#filteredTokenCount(docId: number, sections: AuthorSections): number {
		const row = this.#docRowById.get(docId)!;
		const allowed = sections.get(docId);
		if (!allowed) return row[4];
		const starts = row[6] ?? [1];
		return starts.reduce((total, start, index) => total + (allowed[index]
			? (starts[index + 1] ?? row[4] + 1) - start : 0), 0);
	}

	#sameSection(docId: number, start: number, end: number): boolean {
		const boundaries = this.#docRowById.get(docId)?.[6];
		if (!boundaries || boundaries.length < 2) return true;
		let low = 0;
		let high = boundaries.length;
		while (low < high) {
			const mid = Math.floor((low + high) / 2);
			if (boundaries[mid] <= start) low = mid + 1;
			else high = mid;
		}
		return low === boundaries.length || boundaries[low] > end;
	}

	#proximityGap(
		left: { tokenStart: number; tokenEnd: number },
		right: { tokenStart: number; tokenEnd: number },
		order: 'any' | 'after' | 'before'
	): number | null {
		if (right.tokenStart > left.tokenEnd) {
			return order === 'before' ? null : right.tokenStart - left.tokenEnd - 1;
		}
		if (right.tokenEnd < left.tokenStart) {
			return order === 'after' ? null : left.tokenStart - right.tokenEnd - 1;
		}
		return null;
	}

	#groupCandidates<T extends TokenSpan>(
		docId: number,
		anchor: TokenSpan,
		spans: readonly T[],
		{ order, distance }: { order: 'any' | 'after' | 'before'; distance: number },
		sectionOffset: 0 | 1
	): T[] {
		// Each term or phrase has fixed token width, so both endpoints are sorted.
		const minEnd = anchor.tokenStart - distance - 1;
		const maxStart = anchor.tokenEnd + distance + 1;
		let low = 0;
		let high = spans.length;
		while (low < high) {
			const mid = Math.floor((low + high) / 2);
			if (spans[mid].tokenEnd < minEnd) low = mid + 1;
			else high = mid;
		}
		const candidates: T[] = [];
		for (let index = low; index < spans.length; index++) {
			const span = spans[index];
			if (span.tokenStart > maxStart) break;
			if (this.#proximityGap(anchor, span, order) === null) continue;
			const start = Math.min(anchor.tokenStart, span.tokenStart) + sectionOffset;
			const end = Math.max(anchor.tokenEnd, span.tokenEnd) + sectionOffset;
			if (this.#sameSection(docId, start, end)) candidates.push(span);
		}
		return orderProximityCandidates(anchor, candidates);
	}

	#countProximityPairs<T extends TokenSpan>(
		docId: number,
		leftSpans: T[],
		rightSpans: T[],
		{ order, distance }: { order: 'any' | 'after' | 'before'; distance: number },
		sectionOffset: 0 | 1,
		onPair?: (left: T, right: T) => void
	): number {
		const shared = order === 'any' ? sharedSpanStarts(leftSpans, rightSpans) : null;
		let count = 0;
		let firstRight = 0;
		for (const left of leftSpans) {
			// Advance the distance window monotonically, even across section boundaries.
			while (firstRight < rightSpans.length && rightSpans[firstRight].tokenEnd < left.tokenStart - distance - 1) firstRight++;
			for (let index = firstRight; index < rightSpans.length; index++) {
				const right = rightSpans[index];
				if (right.tokenStart > left.tokenEnd + distance + 1) break;
				if (this.#proximityGap(left, right, order) === null) continue;
				if (right.tokenStart < left.tokenStart && shared?.has(left.tokenStart) && shared.has(right.tokenStart)) continue;
				const start = Math.min(left.tokenStart, right.tokenStart) + sectionOffset;
				const end = Math.max(left.tokenEnd, right.tokenEnd) + sectionOffset;
				if (!this.#sameSection(docId, start, end)) continue;
				count++;
				onPair?.(left, right);
			}
		}
		return count;
	}

	async #evaluateProximityClause(clause: Extract<ParsedQueryClause, { kind: 'proximity' }>, scope: PositionScope): Promise<ClauseEvaluation> {
		const docs = new Set<number>();
		const scores = new Map<number, number>();

		const positions = this.#positionsForSimpleClause([clause.left, clause.right], scope);
		for await (const [docId, [leftOccurrences, rightOccurrences]] of positions) {
			const count = this.#countProximityPairs(docId, leftOccurrences, rightOccurrences, clause, 0);
			if (count <= 0) continue;
			docs.add(docId);
			scores.set(docId, count);
		}

		return { clause, docs, scores };
	}

	async #evaluateProximityGroupClause(
		clause: Extract<ParsedQueryClause, { kind: 'proximityGroup' }>,
		scope: PositionScope
	): Promise<ClauseEvaluation> {
		const docs = new Set<number>();
		const scores = new Map<number, number>();

		const positions = this.#positionsForSimpleClause([clause.anchor, ...clause.terms.map((term) => term.right)], scope);
		for await (const [docId, [anchors, ...positionsForDoc]] of positions) {
			let matchingAnchors = 0;
			const seenGroupOccurrences = new Set<string>();
			for (const anchor of anchors) {
				const candidatesByTerm = clause.terms.map((term, index) =>
					this.#groupCandidates(docId, anchor, positionsForDoc[index], term, 0)
				);
				const selected = assignDistinctProximitySpans(candidatesByTerm);
				if (!selected) continue;
				const occurrenceKey = canonicalSpanSetKey([anchor, ...selected]);
				if (seenGroupOccurrences.has(occurrenceKey)) continue;
				seenGroupOccurrences.add(occurrenceKey);
				matchingAnchors += 1;
			}
			if (matchingAnchors === 0) continue;
			docs.add(docId);
			scores.set(docId, matchingAnchors);
		}

		return { clause, docs, scores };
	}

	async *#positionsForSimpleClause(
		clauses: Extract<ParsedQueryClause, { kind: 'term' | 'phrase' }>[],
		scope: PositionScope
	): AsyncGenerator<[number, TokenSpan[][]]> {
		const { authorSections, allowedDocs } = scope;
		if (this.#frequencyOnly) throw new Error('La consulta requiere el índice privado de posiciones.');
		if (allowedDocs?.size === 0) return;
		const groups = clauses.map((clause) => clause.kind === 'term' ? [clause.pattern] : clause.patterns);
		if (groups.some((patterns) => !patterns.length)) return;

		// All operands are required. Union wildcard expansions within a pattern,
		// then intersect every pattern before reading any positions.
		const terms = new Map<string, number[]>();
		// Retain only document IDs for wildcard expansions, never entire postings shards.
		const expansionDocs = new Map<number, number[]>();
		let expansionBudget = 100_000; // Bound extra references even for an unrestricted wildcard.
		let eligible = allowedDocs;
		// A standalone star consumes exactly one token in a phrase. Check bounds
		// and section breaks instead of expanding the entire vocabulary.
		const uniquePatterns = [...new Set(groups.flat())].filter(pattern => !anyToken(pattern));
		// Resolve up to three independent vocabulary and posting reads concurrently.
		// Do not expand any position lists until all required patterns intersect.
		const readPattern = async (pattern: string) => {
			const termIds = await this.#resolvePatternTermIds(pattern);
			terms.set(pattern, termIds);
			const docs = new Set<number>();
			for await (const [termId, postings] of this.#postingsForPattern(termIds)) {
				const expansion: number[] | undefined = termIds.length > 1 && expansionBudget > 0 ? [] : undefined;
				for (const [docId] of postings) {
					if (eligible && !eligible.has(docId)) continue;
					docs.add(docId);
					expansion?.push(docId);
				}
				if (expansion) {
					expansionDocs.set(termId, expansion);
					expansionBudget -= expansion.length + 1;
				}
			}
			return docs;
		};
		for (let i = 0; i < uniquePatterns.length; i += 3) {
			const lists = await Promise.all(uniquePatterns.slice(i, i + 3).map(readPattern));
			for (const docs of lists) {
				eligible = eligible ? intersectSets(eligible, docs) : docs;
				if (!eligible.size) return;
			}
		}
		eligible ??= new Set(this.#docRowById.keys());

		const candidates = eligible;
		const patternDocs = new Map<string, Map<number, Uint32Array>>();
		const expansions = new Map<string, Map<number, Uint32Array[]>>();
		// Schedule shards rather than individual terms. A broad wildcard can expand
		// to over a million forms, but there are only a few thousand distinct files.
		const targets = new Map<string, Map<string, number[]>>();
		for (const [pattern, termIds] of terms) {
			patternDocs.set(pattern, new Map());
			expansions.set(pattern, new Map());
			for (const termId of termIds) {
				if (expansionDocs.get(termId)?.some(docId => candidates.has(docId)) === false) continue;
				const shard = this.#positionFor?.(termId) ?? this.#termMetaById.get(termId)?.positionsShard;
				if (!shard) continue;
				let patterns = targets.get(shard);
				if (!patterns) targets.set(shard, patterns = new Map());
				let ids = patterns.get(pattern);
				if (!ids) patterns.set(pattern, ids = []);
				ids.push(termId);
			}
		}
		expansionDocs.clear();

		// Start large transfers first. Merge by pattern, never by arrival order.
		const queue = [...targets.keys()].sort((a, b) =>
			(this.#positionBytes.get(b) ?? 0) - (this.#positionBytes.get(a) ?? 0));
		// Widen the queue only for small remote files after the largest reads
		// have started. Keep at most three large reads in flight.
		let nextSmall = queue.findIndex(id => (this.#positionBytes.get(id) ?? Infinity) > 0 &&
			(this.#positionBytes.get(id) ?? Infinity) <= 1_100_000);
		if (nextSmall < 0 || !this.#indexLoader || queue.length < 12 ||
			queue.some(id => !this.#positionBytes.get(id))) nextSmall = queue.length;
		const largeCount = nextSmall;
		let next = 0;
		const worker = async (smallOnly: boolean) => {
			while ((!smallOnly && next < largeCount) || nextSmall < queue.length) {
				const shard = queue[!smallOnly && next < largeCount ? next++ : nextSmall++];
				const patterns = targets.get(shard)!;
				// Single-term files may be read selectively. A shared multi-term file
				// must be loaded just once even when it exceeds the cache budget.
				const file = this.#manifest?.shards.positions?.find(item => item.id === shard);
				const selective = this.#indexLoader && file?.termsCount === 1 && file.estimatedBytes > 8_000_000;
				const full = selective ? null : await this.#loadPositionsShard(shard);
				const partial = selective ? await this.#getPositionsForTerm(patterns.values().next().value![0], candidates) : null;
				for (const [pattern, termIds] of patterns) {
					const byDoc = patternDocs.get(pattern)!;
					const chunksByDoc = expansions.get(pattern)!;
					for (const termId of termIds) {
						const rows = full ? this.#compactRows(full.get(termId) ?? [], candidates)
							: partial!;
						for (const [docId, , tokens] of rows) {
							if (!tokens.length) continue;
							const first = byDoc.get(docId);
							if (!first) byDoc.set(docId, tokens);
							else {
								const chunks = chunksByDoc.get(docId) ?? [first];
								chunks.push(tokens);
								chunksByDoc.set(docId, chunks);
							}
						}
					}
				}
			}
		};
		try {
			await Promise.all([
				...Array.from({ length: Math.min(3, queue.length) }, () => worker(false)),
				...Array.from({ length: Math.min(3, queue.length - largeCount) }, () => worker(true))
			]);
		} finally {
			next = nextSmall = queue.length;
		}
		for (const [pattern, chunksByDoc] of expansions) {
			const byDoc = patternDocs.get(pattern)!;
			for (const [docId, chunks] of chunksByDoc) {
				const merged = new Uint32Array(chunks.reduce((size, chunk) => size + chunk.length, 0));
				let offset = 0;
				for (const chunk of chunks) {
					merged.set(chunk, offset);
					offset += chunk.length;
				}
				byDoc.set(docId, merged.sort());
			}
		}
		expansions.clear();

		// Keep spans alive for just one work. Each phrase cursor moves forward
		// through sorted token indices, without building a per-token map.
		const operands = groups.map(patterns => patterns.map(pattern => anyToken(pattern) ? null : patternDocs.get(pattern)!));
		documents: for (const docId of eligible) {
			const positions: TokenSpan[][] = [];
			for (const operand of operands) {
				const sets: Array<Uint32Array | null> = [];
				let anchor = -1;
				for (const byDoc of operand) {
					if (!byDoc) {
						sets.push(null);
						continue;
					}
					const tokens = byDoc.get(docId);
					if (!tokens) continue documents;
					if (anchor < 0 || tokens.length < sets[anchor]!.length) anchor = sets.length;
					sets.push(tokens);
				}
				const cursors = new Uint32Array(sets.length);
				const matches: TokenSpan[] = [];
				const lastStart = this.#docRowById.get(docId)![4] - sets.length + 1;
				const anchors = sets[anchor];
				starts: for (let i = 0; i < (anchors?.length ?? lastStart); i++) {
					const tokenStart = anchors ? anchors[i] - anchor : i + 1;
					if (tokenStart < 1 || tokenStart > lastStart) continue;
					for (let offset = 0; offset < sets.length; offset++) {
						const tokens = sets[offset];
						if (offset === anchor || !tokens) continue;
						const target = tokenStart + offset;
						while (cursors[offset] < tokens.length && tokens[cursors[offset]] < target) cursors[offset]++;
						if (cursors[offset] === tokens.length) break starts;
						if (tokens[cursors[offset]] !== target) continue starts;
					}
					const tokenEnd = tokenStart + sets.length - 1;
					// A phrase wholly in one section shares the author's scope of its start.
					if (!this.#matchesAuthorSection(docId, tokenStart, authorSections)) continue;
					if (sets.length > 1 && !this.#sameSection(docId, tokenStart, tokenEnd)) continue;
					matches.push({ tokenStart, tokenEnd });
				}
				if (!matches.length) continue documents;
				positions.push(matches);
			}
			yield [docId, positions];
		}
	}

	async #resolvePatternTermIds(pattern: string): Promise<number[]> {
		const cached = this.#patternTermIds.get(pattern);
		if (cached) return cached;

		const normalizedPattern = normalizePattern(pattern, this.#preserveEnie);
		if (!normalizedPattern) {
			this.#patternTermIds.set(pattern, [], 64 + 2 * pattern.length);
			return [];
		}

		const termIds = normalizedPattern.includes('*') || normalizedPattern.includes('?')
			? await this.#resolveWildcardPattern(normalizedPattern)
			: await this.#resolveExactPattern(normalizedPattern);

		this.#patternTermIds.set(pattern, termIds, 64 + 2 * pattern.length + 8 * termIds.length);
		return termIds;
	}

	async #resolveExactPattern(term: string): Promise<number[]> {
		const direct = this.#exactTermIds.get(term);
		if (direct !== undefined) return [direct];
		const shardMeta = this.#vocabRoot?.shards.find((shard) => term >= shard.termMin && term <= shard.termMax);
		if (!shardMeta) return [];
		const shard = await this.#loadVocabShard(shardMeta.id);
		const row = shard.terms.find((entry) => entry[0] === term);
		if (!row) return [];
		if (!this.#postingFor) this.#termMetaById.set(row[1], {
			term: row[0], termId: row[1], postingsShard: row[5], positionsShard: row[6]
		});
		return [row[1]];
	}

	async #resolveWildcardPattern(pattern: string): Promise<number[]> {
		pattern = pattern.replace(/\*+/g, '*');
		const root = this.#vocabRoot!;
		const prefix = pattern.slice(0, pattern.search(/[*?]/));
		const shards = prefix ? root.shards.filter(s => shardMayContainPrefix(s.termMin, s.termMax, prefix)) : root.shards;
		if (!shards.length) return [];

		// A narrow lexical range is cheaper than loading global auxiliary indexes.
		// Otherwise intersect mandatory grams and visit only ranges that contain candidates.
		let candidates: number[] | undefined;
		const narrow = prefix && shards.reduce((sum, s) => sum + s.estimatedBytes, 0) <= DIRECT_VOCAB_BUDGET;
		if (!narrow && !isPrefixPattern(pattern)) {
			await this.#ensureWildcardSupport();
			const grams = this.#requiredKgramsForPattern(pattern);
			if (grams.length) {
				const lists: number[][] = [];
				for (const gram of grams) {
					const ids = await this.#getTermIdsForKgram(gram);
					if (!ids.length) return [];
					lists.push(ids);
				}
				// For *abc* or *ab with k=3, a single gram including
				// its boundary is already an exact test. Do not fetch the dictionary.
				const literal = pattern.replace(/^\*|\*$/g, '');
				const padded = (pattern.startsWith('*') ? '' : '$') + literal + (pattern.endsWith('*') ? '' : '$');
				if (grams.length === 1 && grams[0] === padded && this.#postingFor) return lists[0];
				candidates = this.#intersectSortedLists(lists);
			} else if (!pattern.includes('*')) {
				await this.#ensureLengths();
				candidates = this.#candidateTermIdsByLength(pattern) ?? undefined;
			}
		}

		const matches = compilePattern(pattern);
		const output: number[] = [];
		// Term IDs follow lexical order. The bounds also allow sparse candidate
		// lists to skip whole files without retaining rejected terms in memory.
		// In older dictionaries with incomplete ranges the glob itself remains authoritative.
		if (candidates && !termRouter(root.shards, root.totalTerms)) candidates = undefined;
		const ranges: { id: string; start: number; end: number }[] = [];
		let cursor = 0;
		for (const shard of shards) {
			if (candidates) {
				while (cursor < candidates.length && candidates[cursor] < shard.minTermId) cursor++;
				const start = cursor;
				while (cursor < candidates.length && candidates[cursor] <= shard.maxTermId) cursor++;
				if (start !== cursor) ranges.push({ id: shard.id, start, end: cursor });
			} else ranges.push({ id: shard.id, start: 0, end: 0 });
		}
		await runWithConcurrency(ranges, 3, async ({ id, start, end }) => {
			const shard = await this.#loadVocabShard(id);
			let index = start;
			for (const [term, termId, , , , postingsShard, positionsShard] of shard.terms) {
				if (candidates) {
					while (index < end && candidates[index] < termId) index++;
					if (index === end) break;
					if (candidates[index] !== termId) continue;
				}
				if (!matches(term)) continue;
				if (!this.#postingFor) this.#termMetaById.set(termId, { term, termId, postingsShard, positionsShard });
				output.push(termId);
			}
		});
		return output.sort((a, b) => a - b);
	}

	#candidateTermIdsByLength(pattern: string): number[] | null {
		const lengths = this.#wildcardLengths?.lengths;
		if (!lengths || lengths.length === 0) return [];

		// Indexed lengths use UTF-16 units. Each ? matches one code point (one or two units).
		const minLength = pattern.length;
		const maxLength = minLength + (pattern.match(/\?/g)?.length ?? 0);

		const selected: number[] = [];
		for (const [length, ids] of lengths) {
			if (length < minLength) continue;
			if (length > maxLength) continue;
			for (const id of ids) selected.push(id);
		}
		return selected.length > 0 ? selected.sort((a, b) => a - b) : [];
	}

	#requiredKgramsForPattern(pattern: string): string[] {
		const k = this.#kgramsRoot?.k ?? 3;
		const hasLeadingWildcard = pattern.startsWith('*');
		const hasTrailingWildcard = pattern.endsWith('*');
		const padded = `${hasLeadingWildcard ? '' : '$'}${pattern}${hasTrailingWildcard ? '' : '$'}`;
		const pieces = padded.split(/[*?]+/).filter((piece) => piece.length > 0);
		const grams = new Set<string>();

		for (const piece of pieces) {
			if (piece.length < k) continue;
			for (let i = 0; i <= piece.length - k; i += 1) {
				grams.add(piece.slice(i, i + k));
			}
		}

		return Array.from(grams).sort();
	}

	async #getTermIdsForKgram(gram: string): Promise<number[]> {
		const shardMeta = this.#kgramsRoot?.shards.find((shard) => gram >= shard.gramMin && gram <= shard.gramMax);
		if (!shardMeta) return [];
		const shard = await this.#loadKgramShard(shardMeta.id);
		const row = shard.grams.find((entry) => entry[0] === gram);
		if (!row) return [];
		return row[1];
	}

	#intersectSortedLists(lists: number[][]): number[] {
		if (lists.length === 0) return [];
		if (lists.length === 1) return [...lists[0]];
		const sortedByLength = [...lists].sort((a, b) => a.length - b.length);
		let result = sortedByLength[0];
		for (let i = 1; i < sortedByLength.length; i += 1) {
			const set = new Set(sortedByLength[i]);
			result = result.filter((value) => set.has(value));
			if (result.length === 0) break;
		}
		return result;
	}

	async #getTermMeta(termId: number): Promise<TermMeta | undefined> {
		const cached = this.#termMetaById.get(termId);
		if (cached) return cached;

		const shardMeta = this.#vocabRoot?.shards.find(
			(shard) => termId >= shard.minTermId && termId <= shard.maxTermId
		);
		if (!shardMeta) return undefined;
		const shard = await this.#loadVocabShard(shardMeta.id);
		const row = shard.terms.find((entry) => entry[1] === termId);
		if (!row) return undefined;
		const meta: TermMeta = {
			term: row[0],
			termId: row[1],
			postingsShard: row[5],
			positionsShard: row[6]
		};
		this.#termMetaById.set(termId, meta);
		return meta;
	}

	// IDs and file ranges are sorted. Read at most three consecutive files
	// at a time and emit their rows in ID order, even with a zero-byte cache.
	async *#postingsForPattern(ids: number[]): AsyncGenerator<[number, Array<[number, number]>]> {
		const route = this.#postingFor;
		if (!route || ids.length < 2) {
			for (const id of ids) yield [id, await this.#getPostingsForTerm(id)];
			return;
		}
		let next = 0;
		while (next < ids.length) {
			const batch: { file: string; start: number; end: number }[] = [];
			while (next < ids.length && batch.length < 3) {
				const start = next;
				const file = route(ids[next++]);
				while (next < ids.length && route(ids[next]) === file) next++;
				batch.push({ file, start, end: next });
			}
			const files = await Promise.all(batch.map(part => this.#loadPostingsShard(part.file)));
			for (const [i, part] of batch.entries()) {
				for (let j = part.start; j < part.end; j++) yield [ids[j], files[i].get(ids[j]) ?? []];
			}
		}
	}

	async #getPostingsForTerm(termId: number): Promise<Array<[number, number]>> {
		const shard = this.#postingFor?.(termId) ?? (await this.#getTermMeta(termId))?.postingsShard;
		if (!shard) return [];
		const shardMap = await this.#loadPostingsShard(shard);
		return shardMap.get(termId) ?? [];
	}

	#compactRows(rows: TexoroPositionsDoc[], candidates: ReadonlySet<number>): CompactDoc[] {
		return rows.filter(([id]) => candidates.has(id)).map(([id, tf, list]) =>
			[id, tf, list instanceof Uint32Array ? list : Uint32Array.from(list, ([token]) => token)]);
	}

	async #getPositionsForTerm(termId: number, candidates: ReadonlySet<number>): Promise<CompactDoc[]> {
		if (this.#frequencyOnly) throw new Error('La consulta requiere el índice privado de posiciones.');
		const shard = this.#positionFor?.(termId) ?? this.#termMetaById.get(termId)?.positionsShard ??
			(await this.#getTermMeta(termId))?.positionsShard;
		if (!shard) return [];
		if (this.#indexLoader && this.#manifest) {
			const meta = this.#manifest.shards.positions?.find((item) => item.id === shard);
			if (meta && meta.termsCount === 1 && meta.estimatedBytes > 8_000_000) {
				// A partial shard must never populate the full shard cache.
				const part = await this.#indexLoader(meta.file, this.#manifest.indexVersion, candidates) as TexoroPositionsShard;
				if (part.indexVersion !== this.#manifest.indexVersion || part.positions[0]?.[0] !== termId)
					throw new Error('Versión o término del índice de posiciones incorrecto');
				this.#positionsShardLoadCount++;
				return this.#compactRows(part.positions[0][1], candidates);
			}
		}
		const shardMap = await this.#loadPositionsShard(shard);
		return this.#compactRows(shardMap.get(termId) ?? [], candidates);
	}

	async #loadVocabShard(shardId: string): Promise<TexoroVocabShard> {
		const cacheKey = `vocab:${shardId}`;
		const cached = this.#otherIndexShards.get(cacheKey) as TexoroVocabShard | undefined;
		if (cached) return cached;
		const pending = this.#vocabShardLoads.get(shardId);
		if (pending) return pending;
		const shardMeta = this.#vocabRoot?.shards.find((item) => item.id === shardId);
		if (!shardMeta) {
			throw new Error(`Missing vocab shard metadata for ${shardId}`);
		}
		const loadPromise = (async () => {
			const shard = await this.#fetchJson<TexoroVocabShard>(shardMeta.file, this.#manifest?.indexVersion ?? null);
			this.#otherIndexShards.set(cacheKey, shard, shardMeta.estimatedBytes);
			return shard;
		})();
		this.#vocabShardLoads.set(shardId, loadPromise);
		try {
			return await loadPromise;
		} finally {
			this.#vocabShardLoads.delete(shardId);
		}
	}

	async #loadKgramShard(shardId: string): Promise<TexoroKgramShard> {
		const cacheKey = `kgram:${shardId}`;
		const cached = this.#otherIndexShards.get(cacheKey) as TexoroKgramShard | undefined;
		if (cached) return cached;
		const pending = this.#kgramShardLoads.get(shardId);
		if (pending) return pending;
		const shardMeta = this.#kgramsRoot?.shards.find((item) => item.id === shardId);
		if (!shardMeta) {
			throw new Error(`Missing kgram shard metadata for ${shardId}`);
		}
		const loadPromise = (async () => {
			const shard = await this.#fetchJson<TexoroKgramShard>(shardMeta.file, this.#manifest?.indexVersion ?? null);
			this.#otherIndexShards.set(cacheKey, shard, shardMeta.estimatedBytes);
			return shard;
		})();
		this.#kgramShardLoads.set(shardId, loadPromise);
		try {
			return await loadPromise;
		} finally {
			this.#kgramShardLoads.delete(shardId);
		}
	}

	async #loadPostingsShard(shardId: string): Promise<PostingsMap> {
		const cacheKey = `postings:${shardId}`;
		const cached = this.#otherIndexShards.get(cacheKey) as PostingsMap | undefined;
		if (cached) return cached;
		const pending = this.#postingsShardLoads.get(shardId);
		if (pending) return pending;
		const shardMeta = this.#manifest?.shards.postings.find((item) => item.id === shardId);
		if (!shardMeta) {
			throw new Error(`Missing postings shard metadata for ${shardId}`);
		}
		const loadPromise = (async () => {
			const shard = await this.#fetchJson<TexoroPostingsShard>(shardMeta.file, this.#manifest?.indexVersion ?? null);
			const map = new Map<number, Array<[number, number]>>(shard.postings);
			this.#otherIndexShards.set(cacheKey, map, shardMeta.estimatedBytes);
			return map;
		})();
		this.#postingsShardLoads.set(shardId, loadPromise);
		try {
			return await loadPromise;
		} finally {
			this.#postingsShardLoads.delete(shardId);
		}
	}

	async #loadPositionsShard(shardId: string): Promise<PositionsMap> {
		const cached = this.#positionsShards.get(shardId);
		if (cached) return cached;
		const pending = this.#positionsShardLoads.get(shardId);
		if (pending) return pending;
		const shardMeta = this.#manifest?.shards.positions?.find((item) => item.id === shardId);
		if (!shardMeta) {
			throw new Error(`Missing positions shard metadata for ${shardId}`);
		}
		const loadPromise = (async () => {
			const shard = await this.#fetchJson<TexoroPositionsShard>(shardMeta.file, this.#manifest?.indexVersion ?? null);
			const map = new Map<number, TexoroPositionsDoc[]>(shard.positions);
			this.#positionsShards.set(shardId, map, shardMeta.estimatedBytes);
			this.#positionsShardLoadCount += 1;
			return map;
		})();
		this.#positionsShardLoads.set(shardId, loadPromise);
		try {
			return await loadPromise;
		} finally {
			this.#positionsShardLoads.delete(shardId);
		}
	}

	async #warmupVocabShards(budgetBytes: number): Promise<void> {
		const shards = this.#vocabRoot?.shards ?? [];
		if (shards.length === 0) return;
		const selected = selectShardsForBudget(shards, budgetBytes);
		if (selected.length === 0) return;
		await Promise.all(selected.map((shard) => this.#loadVocabShard(shard.id)));
	}

	async #warmupPostingsShards(budgetBytes: number): Promise<void> {
		const shards = this.#manifest?.shards.postings ?? [];
		if (shards.length === 0) return;
		const selected = selectShardsForBudget(shards, budgetBytes);
		if (selected.length === 0) return;
		await Promise.all(selected.map((shard) => this.#loadPostingsShard(shard.id)));
	}

	async #warmupKgramShards(budgetBytes: number): Promise<void> {
		const shards = this.#kgramsRoot?.shards ?? [];
		if (shards.length === 0) return;
		const selected = selectShardsForBudget(shards, budgetBytes);
		if (selected.length === 0) return;
		await Promise.all(selected.map((shard) => this.#loadKgramShard(shard.id)));
	}

	async #warmupPreparedTexts(docIds: number[], concurrency: number): Promise<void> {
		const uniqueDocIds = Array.from(new Set(docIds));
		if (uniqueDocIds.length === 0) return;

		await runWithConcurrency(uniqueDocIds, concurrency, async (docId) => {
			try {
				await this.#getPreparedText(docId);
			} catch {
				// Background warmups should stay silent; the search path will report real failures.
			}
		});
	}

	async #fetchJson<T>(relativePath: string, indexVersion: string | null): Promise<T> {
		if (this.#frequencyOnly && !isFrequencyIndexFile(relativePath)) {
			throw new Error('Archivo fuera del índice público de frecuencias de TEXORO.');
		}
		const cacheKey = `json:${relativePath}`;
		if (indexVersion && this.#cacheInIndexedDb) {
			const cached = await this.#cache.getJson<T>(cacheKey, indexVersion);
			if (cached && readPayloadIndexVersion(cached) === indexVersion) return cached;
		}

		const isManifest = relativePath === 'manifest.json';
		const requestUrl = joinUrl(this.#indexBaseUrl, relativePath);
		const fetchJsonFromUrl = async (url: string, init?: RequestInit): Promise<T> => {
			if (this.#indexLoader) return (await this.#indexLoader(relativePath, indexVersion)) as T;
			const response = await fetch(url, init);
			if (!response.ok) {
				throw new Error(`Unable to fetch ${relativePath}: ${response.status}`);
			}
			return (await response.json()) as T;
		};

		const request: { url: string; init?: RequestInit } = isManifest
			? manifestRequest(requestUrl)
			: { url: withIndexVersion(requestUrl, indexVersion) };
		let data = await fetchJsonFromUrl(request.url, request.init);

		if (indexVersion && readPayloadIndexVersion(data) !== indexVersion) {
			data = await fetchJsonFromUrl(withCacheBuster(withIndexVersion(requestUrl, indexVersion)), {
				cache: 'no-store'
			});
			const payloadIndexVersion = readPayloadIndexVersion(data);
			if (payloadIndexVersion !== indexVersion) {
				throw new Error(
					`Index version mismatch for ${relativePath}: expected ${indexVersion}, got ${payloadIndexVersion ?? 'missing'}`
				);
			}
		}

		if (indexVersion && this.#cacheInIndexedDb) {
			await this.#cache.setJson(cacheKey, indexVersion, data);
		}

		return data;
	}
}

export const buildWorkMetaMap = (items: TexoroWorkMeta[]): Map<string, TexoroWorkMeta> =>
	new Map(items.map((item) => [item.id, item]));

export const isPrefixPattern = (pattern: string): boolean => /\*$/.test(pattern) && !pattern.slice(0, -1).includes('*') && !pattern.includes('?');

export const shardMayContainPrefix = (termMin: string, termMax: string, prefix: string): boolean =>
	rangeIntersectsPrefix(termMin, termMax, prefix);
