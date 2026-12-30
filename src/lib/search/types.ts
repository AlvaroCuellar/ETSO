import type { AttributionSet } from '$lib/domain/catalog';

import type { WorkResourceLink } from '$lib/domain/catalog';

export interface TexoroManifestShard {
	id: string;
	file: string;
	termMin?: string;
	termMax?: string;
	minTermId?: number;
	maxTermId?: number;
	termsCount?: number;
	gramMin?: string;
	gramMax?: string;
	gramsCount?: number;
	estimatedBytes: number;
}

export interface TexoroIndexManifest {
	schemaVersion: string;
	indexVersion: string;
	generatedAt: string;
	normalization: {
		lowercase: boolean;
		removeDiacritics: boolean;
		preserveEnie: boolean;
	};
	tokenization: {
		regex: string;
		unicode: boolean;
	};
	stats: {
		works: number;
		tokens: number;
		chars: number;
		vocabSize: number;
		totalPostingsPairs: number;
		totalPositionEntries?: number;
		totalKgrams: number;
	};
	features?: {
		positions?: boolean;
		proximity?: boolean;
		byteOffsets?: boolean;
		publicIds?: boolean;
	};
	files: {
		manifest: string;
		works: string;
		publicIds?: string;
		vocab: string;
		kgrams: string;
		wildcardLengths: string;
	};
	directories: {
		postings: string;
		positions?: string;
		vocabShards: string;
		kgramShards: string;
	};
	shards: {
		postings: TexoroManifestShard[];
		positions?: TexoroManifestShard[];
		vocab: TexoroManifestShard[];
		kgrams: TexoroManifestShard[];
	};
}

export type TexoroWorkRow = [number, string, string, string, number, number, number[]?, string[][]?];

export interface TexoroWorksFile {
	schemaVersion: string;
	indexVersion: string;
	generatedAt: string;
	works: TexoroWorkRow[];
	totals: {
		works: number;
		tokens: number;
		chars: number;
	};
}

export interface TexoroPublicIdsFile {
	schemaVersion: string;
	indexVersion: string;
	generatedAt: string;
	publicIds: Array<[number, number]>;
}

export interface TexoroVocabRoot {
	schemaVersion: string;
	indexVersion: string;
	generatedAt: string;
	shardStrategy: string;
	totalTerms: number;
	shards: Array<{
		id: string;
		file: string;
		termMin: string;
		termMax: string;
		minTermId: number;
		maxTermId: number;
		termsCount: number;
		estimatedBytes: number;
	}>;
	lookup: {
		byLexicalRange: boolean;
		byTermIdRange: boolean;
	};
}

export type TexoroVocabShardTerm = [string, number, number, number, number, string, string?];

export interface TexoroVocabShard {
	schemaVersion: string;
	indexVersion: string;
	shard: {
		id: string;
		file: string;
		termMin: string;
		termMax: string;
		minTermId: number;
		maxTermId: number;
		termsCount: number;
		estimatedBytes: number;
	};
	terms: TexoroVocabShardTerm[];
}

export interface TexoroPostingsShard {
	schemaVersion: string;
	indexVersion: string;
	shard: {
		id: string;
		file: string;
		termMin: string;
		termMax: string;
		minTermId: number;
		maxTermId: number;
		termsCount: number;
		estimatedBytes: number;
	};
	postings: Array<[number, Array<[number, number]>]>;
}

export type TexoroTermOccurrence = [tokenIndex: number, byteStart: number, byteEnd: number];
export type TexoroPositionsDoc = [docId: number, tf: number, occurrences: TexoroTermOccurrence[]];

export interface TexoroPositionsShard {
	schemaVersion: string;
	indexVersion: string;
	shard: {
		id: string;
		file: string;
		termMin: string;
		termMax: string;
		minTermId: number;
		maxTermId: number;
		termsCount: number;
		estimatedBytes: number;
	};
	positions: Array<[number, TexoroPositionsDoc[]]>;
}

export interface TexoroKgramsRoot {
	schemaVersion: string;
	indexVersion: string;
	generatedAt: string;
	k: number;
	boundary: string;
	totalKgrams: number;
	shards: Array<{
		id: string;
		file: string;
		gramMin: string;
		gramMax: string;
		gramsCount: number;
		estimatedBytes: number;
	}>;
}

export interface TexoroKgramShard {
	schemaVersion: string;
	indexVersion: string;
	k: number;
	boundary: string;
	shard: {
		id: string;
		file: string;
		gramMin: string;
		gramMax: string;
		gramsCount: number;
		estimatedBytes: number;
	};
	grams: Array<[string, number[]]>;
}

export interface TexoroWildcardLengths {
	schemaVersion: string;
	indexVersion: string;
	generatedAt: string;
	minLength: number;
	maxLength: number;
	lengths: Array<[number, number[]]>;
}

export interface TexoroWorkMeta {
	id: string;
	inAuthorshipExam: boolean;
	title: string;
	titleVariants: string[];
	slug: string;
	genre: string;
	generalGenre?: string;
	collectionIds?: string[];
	collectionSize?: number;
	origin?: string;
	textState: string;
	shortSummary: string;
	traditionalAttribution: AttributionSet;
	stylometryAttribution: AttributionSet;
	textLinks: WorkResourceLink[];
}

export interface ParsedQueryTerm {
	kind: 'term';
	pattern: string;
}

export interface ParsedQueryPhrase {
	kind: 'phrase';
	patterns: string[];
	literal: string;
}

export interface ParsedQueryProximity {
	kind: 'proximity';
	left: ParsedQueryTerm | ParsedQueryPhrase;
	right: ParsedQueryTerm | ParsedQueryPhrase;
	distance: number;
	order: SearchProximityOrder;
}

export interface ParsedQueryProximityGroup {
	kind: 'proximityGroup';
	anchor: ParsedQueryTerm | ParsedQueryPhrase;
	terms: Array<{
		right: ParsedQueryTerm | ParsedQueryPhrase;
		distance: number;
		order: SearchProximityOrder;
	}>;
}

export type ParsedQueryClause =
	| ParsedQueryTerm
	| ParsedQueryPhrase
	| ParsedQueryProximity
	| ParsedQueryProximityGroup;

export interface ParsedQuery {
	groups: ParsedQueryClause[][];
	warnings: string[];
}

export interface SearchResultMatch {
	kind: 'term' | 'phrase' | 'proximity' | 'proximityGroup';
	source: string;
	occurrences: number;
	tokenIndex?: number;
	poemAuthorFilter?: { authorIds: string[]; match: 'or' | 'and' };
}

export interface SearchResult {
	/** Aggregate count with overlapping term alternatives counted once. */
	totalOccurrences?: number;
	workId: string;
	publicId: number | null;
	docId: number;
	docTokenCount: number;
	score: number;
	meta?: TexoroWorkMeta;
	snippet?: string;
	matches: SearchResultMatch[];
}

export interface SearchMatchOccurrence {
	start: number;
	end: number;
	tokenIndex: number;
	tokenEndIndex?: number;
	tokenCount: number;
	snippet: string;
	highlights?: Array<{
		start: number;
		end: number;
		tokenIndex: number;
	}>;
}

export interface SearchMatchOccurrences {
	workId: string;
	docId: number;
	match: SearchResultMatch;
	count: number;
	items: SearchMatchOccurrence[];
	truncated: boolean;
}

export interface SearchExecution {
	query: string;
	normalizedQuery: string;
	parsed: ParsedQuery;
	results: SearchResult[];
	allResults: SearchResult[];
	candidateCount: number;
	textsWithOccurrences: number;
	totalOccurrences: number;
	verifiedCount: number;
	positionsShardLoads?: number;
	textLoads?: number;
	elapsedMs: number;
}

export type TexoroSearchUiWorkMeta = Omit<TexoroWorkMeta, 'id' | 'titleVariants' | 'origin' | 'shortSummary'>;

export type SearchUiResult = Omit<SearchResult, 'meta'> & { meta?: TexoroSearchUiWorkMeta };

export interface SearchUiExecution extends Omit<SearchExecution, 'results' | 'allResults'> {
	results: SearchUiResult[];
	allResults: SearchUiResult[];
	indexVersion: string;
	preserveEnie: boolean;
}

export type SearchBooleanMode = 'all' | 'any';
export type AdditionalSearchMode = SearchBooleanMode | 'globalAny';
export type SearchProximityOrder = 'any' | 'after' | 'before';

export interface StructuredSearchQuery {
	main: string;
	additionalMode?: AdditionalSearchMode;
	additionalTerms?: string[];
	proximityMode?: SearchBooleanMode;
	proximityTerms?: Array<{
		value: string;
		distance: number;
		order?: SearchProximityOrder;
	}>;
}

export interface SearchOptions {
	limit?: number;
	maxPhraseVerificationDocs?: number;
	snippetRadius?: number;
	includeSnippets?: boolean;
	workIds?: string[];
	genres?: string[];
	generalGenres?: string[];
	collectionId?: string;
	states?: string[];
	traditionalAuthorIds?: string[];
	traditionalMatch?: 'or' | 'and';
	stylometryAuthorIds?: string[];
	stylometryMatch?: 'or' | 'and';
	structuredQuery?: StructuredSearchQuery;
	structuredClauses?: Array<
		| { kind: 'term'; value: string; operator?: 'and' | 'or' | null }
		| { kind: 'phrase'; value: string; operator?: 'and' | 'or' | null }
		| { kind: 'proximity'; value: string; distance: number; operator?: 'near'; order?: SearchProximityOrder }
	>;
}
