<script lang="ts">
	import { translateGenre } from '$lib/i18n-genres';
	import { TEXORO_SEO_TITLE, TEXORO_SEO_DESCRIPTION } from '$lib/seo';
	import { isPersonAuthor } from '$lib/domain/catalog';
	import { onMount, tick } from 'svelte';
	import { replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import { dev } from '$app/environment';
	import MatchToggle from '$lib/components/search/MatchToggle.svelte';
	import TokenMultiSelect from '$lib/components/search/TokenMultiSelect.svelte';
	import InlineCodeHint from '$lib/components/search/InlineCodeHint.svelte';
	import TexoroCollectionSelect from '$lib/components/search/TexoroCollectionSelect.svelte';
	import Breadcrumbs from '$lib/components/ui/Breadcrumbs.svelte';
	import AppButton from '$lib/components/ui/AppButton.svelte';
	import SeoHead from '$lib/components/seo/SeoHead.svelte';
	import FeatureHeroSection from '$lib/components/ui/FeatureHeroSection.svelte';
	import TexoroCofre from '$lib/components/ui/TexoroCofre.svelte';
	import corpusStats from '$lib/corpus-stats.json';
	import HeroStatCard from '$lib/components/ui/HeroStatCard.svelte';
	import ChartModeToggle from '$lib/components/search/ChartModeToggle.svelte';
	import ComparisonMetricToggle from '$lib/components/search/ComparisonMetricToggle.svelte';
	import TexoroLiveChart from '$lib/components/search/TexoroLiveChart.svelte';
	import TexoroComparisonChart from '$lib/components/search/TexoroComparisonChart.svelte';
	import { formatDisplayWorkTitle } from '$lib/utils/format-display-work-title';
	import { formatTraditionalAttributionCompact } from '$lib/utils/traditional-attribution-phrase';
	import {
		type AttributionSet
	} from '$lib/domain/catalog';
	import { resultTextByLocale } from '$lib/search/result-text';
	import { translateText, formatMessage } from '$lib/i18n';
	import fondoLogo from '$lib/assets/fondos/fondo-logo.webp';
	import BookOpen from 'lucide-svelte/icons/book-open';
	import ChevronDown from 'lucide-svelte/icons/chevron-down';
	import ChevronLeft from 'lucide-svelte/icons/chevron-left';
	import ChevronRight from 'lucide-svelte/icons/chevron-right';
	import CornerDownLeft from 'lucide-svelte/icons/corner-down-left';
	import Download from 'lucide-svelte/icons/download';
	import ExternalLink from 'lucide-svelte/icons/external-link';
	import Feather from 'lucide-svelte/icons/feather';
	import FolderOpen from 'lucide-svelte/icons/folder-open';
	import Search from 'lucide-svelte/icons/search';
	import LoaderCircle from 'lucide-svelte/icons/loader-circle';
	import ArrowDownAZ from 'lucide-svelte/icons/arrow-down-a-z';
	import ArrowDownZA from 'lucide-svelte/icons/arrow-down-z-a';
	import ArrowDownWideNarrow from 'lucide-svelte/icons/arrow-down-wide-narrow';
	import ArrowUpNarrowWide from 'lucide-svelte/icons/arrow-up-narrow-wide';
	import X from 'lucide-svelte/icons/x';

	import { compilePattern, normalizePattern, normalizeSearchValue, tokenizeWithOffsets } from '$lib/search';
	import { TEXORO_COLLECTIONS } from '$lib/search/collections';
	import { canSearchWithFrequencies } from '$lib/search/frequency-query';
	import {
		getTexoroClientWorkerManifest,
		initializeTexoroClientWorker,
		isTexoroClientWorkerReady,
		releaseTexoroClientWorker,
		requestTexoroClientWorker,
		terminateTexoroClientWorker
	} from '$lib/search/texoro-client-worker';
	import {
		resultSortDirectionLabel,
		resultSortLabel,
		sortSearchResults,
		type ResultSort,
		type ResultSortDirection
	} from '$lib/search/result-sort';
	import type {
		AdditionalSearchMode,
		SearchExecution,
		SearchMatchOccurrence,
		SearchMatchOccurrences,
		SearchOptions,
		SearchResultMatch,
		SearchBooleanMode,
		SearchProximityOrder,
		SearchUiExecution,
		SearchUiResult as SearchResult,
		StructuredSearchQuery,
		TexoroIndexManifest,
		TexoroWorkMeta as TexoroFullWorkMeta,
		TexoroSearchUiWorkMeta as TexoroWorkMeta
	} from '$lib/search';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const t = (value: string): string => translateText(data.locale, value);
	const genreText = (source: string) => translateGenre(data.locale, source);
	const msg = (source: string, values: Record<string, string | number>) => formatMessage(data.locale, source, values);
	const collectionLabelById = new Map<string, string>(TEXORO_COLLECTIONS.map(({ id, label }) => [id, label]));
	const resultText = $derived(resultTextByLocale[data.locale] ?? resultTextByLocale.es);
	const occurrenceRules = $derived(new Intl.PluralRules(data.locale));
	const occurrenceCountLabel = (count: number) =>
		resultText.occurrences(numberFormatter.format(count), occurrenceRules.select(count));
	const texoroIntroByLocale = {
		es: [
			'TEXORO permite realizar búsquedas textuales en obras de teatro, prosa y poesía del Siglo de Oro, reunidas en un corpus literario en expansión.',
			'El buscador permite localizar palabras, frases exactas y patrones con comodines, así como realizar consultas avanzadas mediante la combinación de términos, condiciones de proximidad y filtros por título, género, atribución tradicional, atribución estilométrica o estado del texto. De este modo, TEXORO facilita tanto búsquedas puntuales como exploraciones más complejas sobre la presencia, distribución y relación de palabras o expresiones en el conjunto del corpus.'
		],
		en: [
			'TEXORO enables textual searches across Golden Age drama, prose and poetry in an expanding literary corpus.',
			'The search engine can locate words, exact phrases and wildcard patterns, and it also supports advanced queries combining terms, proximity conditions and filters by title, genre, traditional attribution, stylometric attribution or textual condition. In this way, TEXORO supports both targeted searches and more complex explorations of the presence, distribution and relationships of words or expressions across the corpus.'
		],
		fr: [
			'TEXORO permet des recherches textuelles dans un corpus littéraire en expansion réunissant théâtre, prose et poésie du Siècle d’or espagnol.',
			'Le moteur de recherche permet de localiser des mots, des expressions exactes et des motifs avec jokers, ainsi que de lancer des requêtes avancées combinant termes, conditions de proximité et filtres par titre, genre, attribution traditionnelle, attribution stylométrique ou état du texte. TEXORO facilite ainsi aussi bien les recherches ciblées que les explorations plus complexes de la présence, de la distribution et des relations des mots ou expressions dans l’ensemble du corpus.'
		],
		pt: [
			'TEXORO permite pesquisas textuais em obras de teatro, prosa e poesia do Século de Ouro espanhol, reunidas em um corpus literário em expansão.',
			'O buscador permite localizar palavras, frases exatas e padrões com curingas, além de realizar consultas avançadas mediante a combinação de termos, condições de proximidade e filtros por título, gênero, atribuição tradicional, atribuição estilométrica ou estado do texto. Desse modo, TEXORO facilita tanto pesquisas específicas quanto explorações mais complexas sobre a presença, a distribuição e a relação de palavras ou expressões no conjunto do corpus.'
		],
		it: [
			'TEXORO consente ricerche testuali in opere teatrali, in prosa e in poesia del Secolo d’Oro spagnolo, raccolte in un corpus letterario in espansione.',
			'Il motore di ricerca consente di individuare parole, frasi esatte e pattern con caratteri jolly, nonché di effettuare ricerche avanzate combinando termini, condizioni di prossimità e filtri per titolo, genere, attribuzione tradizionale, attribuzione stilometrica o stato del testo. In questo modo, TEXORO facilita sia ricerche specifiche sia esplorazioni più complesse sulla presenza, distribuzione e relazione di parole o espressioni nell’intero corpus.'
		],
		de: [
			'TEXORO ermöglicht Textsuchen in einem wachsenden literarischen Korpus mit Theater, Prosa und Lyrik des spanischen Siglo de Oro.',
			'Die Suche findet Wörter, exakte Phrasen und Muster mit Platzhaltern und ermöglicht erweiterte Abfragen durch die Kombination von Begriffen, Nähebedingungen und Filtern nach Titel, Gattung, traditioneller Zuschreibung, stilometrischer Zuschreibung oder Textzustand. So unterstützt TEXORO sowohl gezielte Suchen als auch komplexere Untersuchungen zur Präsenz, Verteilung und Beziehung von Wörtern oder Ausdrücken im gesamten Korpus.'
		],
		zh: [
			'TEXORO 支持检索西班牙黄金时代的戏剧、散文和诗歌，涵盖不断扩充的文学语料库。',
			'检索器可以查找词语、精确短语和带通配符的模式，也支持通过组合术语、邻近条件以及标题、体裁、传统归属、文体计量归属或文本状态等筛选条件进行高级查询。通过这种方式，TEXORO 既支持有针对性的检索，也支持对整个语料库中词语或表达的出现、分布和关系进行更复杂的探索。'
		],
		ja: [
			'TEXORO は、拡充を続けるスペイン黄金世紀の文学コーパスで、演劇・散文・詩のテキスト検索を提供します。',
			'検索機能では、単語、完全一致のフレーズ、ワイルドカードを用いたパターンを探せるほか、語、近接条件、タイトル、ジャンル、伝統的帰属、文体計量による帰属、テキストの状態などのフィルターを組み合わせた高度な検索も可能です。これにより TEXORO は、対象を絞った検索と、コーパス全体における語句の出現、分布、関係についてのより複雑な探索の両方を支援します。'
		],
		ko: [
			'TEXORO는 확장 중인 스페인 황금세기 문학 코퍼스의 희곡, 산문, 시를 대상으로 텍스트 검색을 제공합니다.',
			'검색기는 단어, 정확한 구, 와일드카드 패턴을 찾을 수 있으며, 용어 조합, 근접 조건, 제목, 장르, 전통적 귀속, 문체계량 귀속 또는 텍스트 상태 필터를 결합한 고급 검색도 지원합니다. 이를 통해 TEXORO는 특정 검색뿐 아니라 전체 말뭉치에서 단어나 표현의 출현, 분포, 관계를 살피는 더 복합적인 탐색도 가능하게 합니다.'
		],
		ru: [
			'TEXORO позволяет выполнять текстовый поиск по драматургии, прозе и поэзии испанского Золотого века в расширяющемся литературном корпусе.',
			'Поиск позволяет находить слова, точные фразы и шаблоны с подстановочными знаками, а также выполнять расширенные запросы с сочетанием терминов, условий близости и фильтров по названию, жанру, традиционной атрибуции, стилометрической атрибуции или состоянию текста. Так TEXORO поддерживает как точечный поиск, так и более сложные исследования присутствия, распределения и связей слов или выражений во всем корпусе.'
		],
		ar: [
			'يتيح TEXORO البحث النصي في أعمال المسرح والنثر والشعر من العصر الذهبي الإسباني ضمن مجموعة أدبية تتوسع باستمرار.',
			'يتيح محرك البحث العثور على الكلمات والعبارات الدقيقة والأنماط ذات العلامات البديلة، كما يتيح إجراء عمليات بحث متقدمة تجمع بين المصطلحات وشروط التقارب ومرشحات العنوان والنوع والإسناد التقليدي والإسناد الأسلوبي وحالة النص. وبهذا يدعم TEXORO البحث الموجّه والاستكشافات الأكثر تعقيدًا لحضور الكلمات أو العبارات وتوزيعها وعلاقاتها داخل corpus كامل.'
		]
	} as const;
	const texoroIntro = $derived(texoroIntroByLocale[data.locale] ?? texoroIntroByLocale.es);

	const cofreDescriptionByLocale = {
		es: "reúne el corpus de frecuencias léxicas de todas las obras de TEXORO. Sus datos permiten realizar análisis léxicos, comparar obras, replicar estudios estilométricos y plantear nuevas investigaciones.",
		en: "brings together word-use frequencies for all works in the corpus. The data support lexical analysis, comparisons between works, replication of stylometric studies and new research.",
		fr: "rassemble les fréquences d’usage des mots de toutes les œuvres du corpus. Les données permettent de mener des analyses lexicales, de comparer des œuvres, de reproduire des études stylométriques et de proposer de nouvelles recherches.",
		pt: "reúne as frequências de uso das palavras de todas as obras do corpus. Os dados permitem realizar análises lexicais, comparar obras, replicar estudos estilométricos e propor novas investigações.",
		it: "raccoglie le frequenze d’uso delle parole di tutte le opere del corpus. I dati consentono di svolgere analisi lessicali, confrontare opere, replicare studi stilometrici e proporre nuove ricerche.",
		de: "bündelt die Worthäufigkeiten aller Werke des Korpus. Die Daten ermöglichen lexikalische Analysen, Werkvergleiche, die Replikation stilometrischer Studien und neue Forschungsansätze.",
		zh: "汇集语料库中所有作品的词语使用频率。这些数据可用于词汇分析、作品比较、复现文体计量研究以及开展新的研究。",
		ja: "は、コーパスに収録されたすべての作品の語彙使用頻度をまとめたものです。これらのデータは、語彙分析、作品間の比較、文体計量研究の再現、新たな研究に活用できます。",
		ko: "는 코퍼스에 수록된 모든 작품의 단어 사용 빈도를 모은 자료입니다. 이 데이터는 어휘 분석, 작품 비교, 문체계량 연구의 재현과 새로운 연구에 활용할 수 있습니다.",
		ru: "содержит частоты употребления слов во всех произведениях корпуса. Эти данные позволяют проводить лексический анализ, сравнивать произведения, воспроизводить стилометрические исследования и предлагать новые направления исследований.",
		ar: "يجمع تكرارات استخدام الكلمات في جميع أعمال المتن. وتتيح هذه البيانات إجراء التحليل المعجمي ومقارنة الأعمال وإعادة إنتاج الدراسات الأسلوبية الإحصائية واقتراح بحوث جديدة."
	} as const;
	const cofreDescription = $derived(cofreDescriptionByLocale[data.locale] ?? cofreDescriptionByLocale.es);

	const wildcardConnectorByLocale = {
		es: 'y',
		en: 'and',
		fr: 'et',
		pt: 'e',
		it: 'e',
		de: 'und',
		zh: '和',
		ja: 'と',
		ko: '및',
		ru: 'и',
		ar: 'و'
	} as const;
	const wildcardConnector = $derived(wildcardConnectorByLocale[data.locale] ?? wildcardConnectorByLocale.es);
	const wildcardHelpByLocale = {
		es: {
		asteriskLabel: 'Ayuda sobre el comodín asterisco',
		asterisk: 'El asterisco (*) sustituye cero o más caracteres. Por ejemplo, ing*laterra encuentra Inglaterra e Ingalaterra.',
		questionLabel: 'Ayuda sobre el comodín interrogación',
		question: 'La interrogación (?) sustituye exactamente un carácter. Por ejemplo, a?ora encuentra agora y ahora.'
	},
		en: {
		asteriskLabel: 'Help with the asterisk wildcard',
		asterisk: 'The asterisk (*) replaces zero or more characters. For example, ing*laterra finds Inglaterra and Ingalaterra.',
		questionLabel: 'Help with the question-mark wildcard',
		question: 'The question mark (?) replaces exactly one character. For example, a?ora finds agora and ahora.'
	},
		fr: {
		asteriskLabel: 'Aide sur le joker astérisque',
		asterisk: 'L’astérisque (*) remplace zéro ou plusieurs caractères. Par exemple, ing*laterra trouve Inglaterra et Ingalaterra.',
		questionLabel: 'Aide sur le joker point d’interrogation',
		question: 'Le point d’interrogation (?) remplace exactement un caractère. Par exemple, a?ora trouve agora et ahora.'
	},
		pt: {
		asteriskLabel: 'Ajuda sobre o curinga asterisco',
		asterisk: 'O asterisco (*) substitui zero ou mais caracteres. Por exemplo, ing*laterra encontra Inglaterra e Ingalaterra.',
		questionLabel: 'Ajuda sobre o curinga ponto de interrogação',
		question: 'O ponto de interrogação (?) substitui exatamente um caractere. Por exemplo, a?ora encontra agora e ahora.'
	},
		it: {
		asteriskLabel: 'Aiuto sul carattere jolly asterisco',
		asterisk: 'L’asterisco (*) sostituisce zero o più caratteri. Per esempio, ing*laterra trova Inglaterra e Ingalaterra.',
		questionLabel: 'Aiuto sul carattere jolly punto interrogativo',
		question: 'Il punto interrogativo (?) sostituisce esattamente un carattere. Per esempio, a?ora trova agora e ahora.'
	},
		de: {
		asteriskLabel: 'Hilfe zum Sternchen-Platzhalter',
		asterisk: 'Das Sternchen (*) ersetzt null oder mehr Zeichen. Zum Beispiel findet ing*laterra Inglaterra und Ingalaterra.',
		questionLabel: 'Hilfe zum Fragezeichen-Platzhalter',
		question: 'Das Fragezeichen (?) ersetzt genau ein Zeichen. Zum Beispiel findet a?ora agora und ahora.'
	},
		zh: {
		asteriskLabel: '星号通配符帮助',
		asterisk: '星号 (*) 可代替零个或多个字符。例如，ing*laterra 可找到 Inglaterra 和 Ingalaterra。',
		questionLabel: '问号通配符帮助',
		question: '问号 (?) 恰好代替一个字符。例如，a?ora 可找到 agora 和 ahora。'
	},
		ja: {
		asteriskLabel: 'アスタリスクのワイルドカードのヘルプ',
		asterisk: 'アスタリスク (*) は 0 文字以上の文字列を表します。例: ing*laterra は Inglaterra と Ingalaterra に一致します。',
		questionLabel: '疑問符のワイルドカードのヘルプ',
		question: '疑問符 (?) はちょうど 1 文字を表します。例: a?ora は agora と ahora に一致します。'
	},
		ko: {
		asteriskLabel: '별표 와일드카드 도움말',
		asterisk: '별표(*)는 0개 이상의 문자를 대신합니다. 예: ing*laterra는 Inglaterra와 Ingalaterra를 찾습니다.',
		questionLabel: '물음표 와일드카드 도움말',
		question: '물음표(?)는 정확히 한 문자를 대신합니다. 예: a?ora는 agora와 ahora를 찾습니다.'
	},
		ru: {
		asteriskLabel: 'Справка о подстановочном знаке «звёздочка»',
		asterisk: 'Звёздочка (*) заменяет ноль или более символов. Например, ing*laterra находит Inglaterra и Ingalaterra.',
		questionLabel: 'Справка о подстановочном знаке «вопрос»',
		question: 'Знак вопроса (?) заменяет ровно один символ. Например, a?ora находит agora и ahora.'
	},
		ar: {
		asteriskLabel: 'مساعدة حول علامة البدل النجمية',
		asterisk: 'تستبدل النجمة (*) صفرًا أو أكثر من المحارف. مثلًا، يعثر ing*laterra على Inglaterra وIngalaterra.',
		questionLabel: 'مساعدة حول علامة البدل الاستفهامية',
		question: 'تستبدل علامة الاستفهام (?) محرفًا واحدًا بالضبط. مثلًا، يعثر a?ora على agora وahora.'
	}
	} as const;
	const wildcardHelp = $derived(wildcardHelpByLocale[data.locale] ?? wildcardHelpByLocale.es);

	const numberLocale = $derived(data.locale === 'es' ? 'es-ES' : data.locale);
	const numberFormatter = $derived(new Intl.NumberFormat(numberLocale));
	const decimalFormatter = $derived(new Intl.NumberFormat(numberLocale, { maximumFractionDigits: 1 }));
	const highlightPalette = [
		{
			chip: 'background-color:#fff6df;border-color:#f2c46d;color:#7a4f00;',
			mark: 'background-color:#ffe49a;color:#4d3200;'
		},
		{
			chip: 'background-color:#eaf8eb;border-color:#79c58a;color:#1f6331;',
			mark: 'background-color:#bfeec8;color:#144321;'
		},
		{
			chip: 'background-color:#e9f2ff;border-color:#8ab6ef;color:#1e4e8e;',
			mark: 'background-color:#c8defd;color:#153b6d;'
		},
		{
			chip: 'background-color:#f7ebff;border-color:#be95eb;color:#5d2f8f;',
			mark: 'background-color:#dfc8f8;color:#46206d;'
		},
		{
			chip: 'background-color:#ffeef2;border-color:#ef9ab3;color:#8a2342;',
			mark: 'background-color:#fecfdd;color:#63142d;'
		},
		{
			chip: 'background-color:#e7f9fb;border-color:#88cfdb;color:#1d6170;',
			mark: 'background-color:#bcecf2;color:#144752;'
		}
	] as const;

	interface MatchAssignment {
		key: string;
		match: SearchResultMatch;
		patterns: string[];
		matchers: Array<(word: string) => boolean>;
		chipStyle: string;
		markStyle: string;
	}

	type MatchDisplayPartKind = 'text' | 'connector' | 'meta';

	interface MatchDisplayPart {
		kind: MatchDisplayPartKind;
		value: string;
	}

	interface HighlightRange {
		start: number;
		end: number;
		assignment: MatchAssignment;
	}

	interface OccurrenceModalState {
		result: SearchResult;
		assignment: MatchAssignment;
		details: SearchMatchOccurrences | null;
	}

	interface ResultOccurrencePreviewItem extends SearchMatchOccurrence {
		assignmentKey: string;
		centeredSnippet: string;
	}

	interface ResultOccurrencePreview {
		loading: boolean;
		items: ResultOccurrencePreviewItem[];
		error: string;
	}

	interface ChartRow {
		label: string;
		value: number;
		percentage: number;
		color: string;
	}

	interface ChartBlock {
		rows: ChartRow[];
		total: number;
	}

	interface ComparisonTerm {
		key: string;
		label: string;
		color: string;
	}

	interface ComparisonAccumulator {
		label: string;
		occurrencesByTerm: Map<string, number>;
		totalTokens: number;
		totalOccurrences: number;
	}

	interface ComparisonChartRow {
		label: string;
		occurrences: number[];
		frequency10k: number[];
		totalOccurrences: number;
	}

	interface ComparisonChartBlock {
		rows: ComparisonChartRow[];
		series: ComparisonTerm[];
	}

	interface AdditionalQueryTerm {
		id: number;
		value: string;
	}

	interface ProximityQueryTerm {
		id: number;
		value: string;
		distance: number;
		order: SearchProximityOrder;
	}

	interface TokenOption {
		id: string;
		label: string;
		searchText?: string;
	}

	interface TexoroStatsPayload {
		works: number;
		authors: number;
		tokens: number;
		vocabSize: number;
		indexVersion: string;
		preserveEnie: boolean;
	}

	interface TexoroOptionsPayload {
		titles: TokenOption[];
		authors: TokenOption[];
		generalGenres?: TokenOption[];
		genres: TokenOption[];
		states: TokenOption[];
	}

	interface SubmittedQueryTerm {
		key: string;
		label: string;
		operator: string | null;
	}

	interface TexoroSearchFilters {
		titleIds: string[];
		titleLabels: string[];
		generalGenres: string[];
		collectionId?: string;
		genres: string[];
		traditionalAuthorIds: string[];
		traditionalMatch: 'or' | 'and';
		stylometryAuthorIds: string[];
		stylometryMatch: 'or' | 'and';
		states: string[];
	}

	interface SubmittedSearch {
		query: string;
		structuredQuery: StructuredSearchQuery;
		terms: SubmittedQueryTerm[];
		filters: TexoroSearchFilters;
	}

	type InterpretedQueryPartKind = 'text' | 'term' | 'operator';

	interface InterpretedQueryPart {
		kind: InterpretedQueryPartKind;
		value: string;
	}

	interface InterpretedQueryView {
		summaryParts: InterpretedQueryPart[];
	}

	type ChartKey = 'author' | 'genre';
	type ChartMode = 'bars' | 'pie';
	type ComparisonMetric = 'frequency10k' | 'occurrences' | 'share';

	const chartPalette = ['#1f5fbf', '#2f8fca', '#3aa6a0', '#59a55c', '#d38f38', '#9a69c6', '#c45e92'];
	const exportSurface = '#edf2ff';
	const exportTitle = '#002681';
	const exportText = '#4f5562';
	const exportTextStrong = '#243b63';
	const MAX_QUERY_TERMS = 10;
	const RESULTS_PAGE_SIZE = 20;
	const TEXORO_PRIME_DEBOUNCE_MS = 500;
	const TEXORO_STATS_REFRESH_MS = 10 * 60 * 1000;
	const TEXORO_STATS_RETRY_MS = 30_000;
	const QUERY_ALLOWED_PATTERN = /^(?:[\p{L}\p{N}]\p{M}*|[*?\s\p{Pd},'‘’“”«»])+$/u;
	const SHOW_AUTOMATIC_CHARTS = false;
	const RESULT_PREVIEW_OCCURRENCE_LIMIT = 10;
	const INITIAL_PREVIEW_RESULT_COUNT = 3;
	const RESULT_PREVIEW_SCROLL_ROOT_MARGIN = '700px 0px';
	const RESULT_PREVIEW_SNIPPET_RADIUS = 115;
	const RESULT_PREVIEW_VISIBLE_RADIUS = 70;
	const OCCURRENCE_DETAILS_CACHE_LIMIT = 24;
	const OCCURRENCE_MODAL_MAX_ITEMS = 100;
	let mainQuery = $state('');
	let advancedSearchOpen = $state(false);
	let filtersOpen = $state(false);
	let additionalTerms = $state<AdditionalQueryTerm[]>([]);
	let additionalMode = $state<AdditionalSearchMode>('all');
	let additionalModeAllButton = $state<HTMLButtonElement | null>(null);
	let additionalModeAnyButton = $state<HTMLButtonElement | null>(null);
	let additionalModeGlobalAnyButton = $state<HTMLButtonElement | null>(null);
	let additionalModePillStyle = $state('opacity: 0;');
	let proximityTerms = $state<ProximityQueryTerm[]>([]);
	let proximityMode = $state<SearchBooleanMode>('all');
	let proximityModeAllButton = $state<HTMLButtonElement | null>(null);
	let proximityModeAnyButton = $state<HTMLButtonElement | null>(null);
	let proximityModePillStyle = $state('opacity: 0;');
	let nextAdditionalTermId = 1;
	let nextProximityTermId = 1;
	let selectedTitleIds = $state<string[]>([]);
	let selectedGeneralGenres = $state<string[]>([]);
	let selectedCollectionId = $state('');
	let selectedGenres = $state<string[]>([]);
	let selectedTradAuthors = $state<string[]>([]);
	let tradMatch = $state<'or' | 'and'>('or');
	let selectedEstoAuthors = $state<string[]>([]);
	let estoMatch = $state<'or' | 'and'>('or');
	let selectedStates = $state<string[]>([]);
	let submittedTerms = $state<SubmittedQueryTerm[]>([]);
	let lastSubmittedSearch = $state<SubmittedSearch | null>(null);
	let isSearching = $state(false);
	let isPreparingResults = $state(false);
	let exportController = $state<AbortController | null>(null);
	const isExporting = $derived(exportController !== null);
	let searchError = $state('');
	let exportError = $state('');
	let searchExecution = $state<SearchUiExecution | null>(null);
	let resultsPage = $state(1);
	let resultSort = $derived<ResultSort>(data.resultSort);
	let resultSortDirection = $derived<ResultSortDirection>(data.resultSortDirection);
	let resultsRegion = $state<HTMLElement | null>(null);
	let resultsPaginationRegion = $state<HTMLElement | null>(null);
	let statsPayload = $state<TexoroStatsPayload | null>(null);
	let serverFrequencyIndex = $state<Pick<TexoroStatsPayload, 'indexVersion' | 'preserveEnie'> | null>(null);
	let nextStatsRefreshAt = 0;
	const preserveEnieForHighlight = $derived(searchExecution?.preserveEnie ?? statsPayload?.preserveEnie ?? true);
	let occurrenceModal = $state<OccurrenceModalState | null>(null);
	let occurrenceModalOpener = $state<HTMLElement | null>(null);
	let openTextDropdownDocId = $state<number | null>(null);
	let occurrencePreviews = $state<Map<number, ResultOccurrencePreview>>(new Map());
	let previewLoadsByDocId = $state<Map<number, Promise<void>>>(new Map());
	let queuedPreviewDocIds = $state<Set<number>>(new Set());
	let occurrenceLoading = $state(false);
	let occurrenceError = $state('');
	let occurrenceDetailsCache = $state<Map<string, SearchMatchOccurrences>>(new Map());
	let occurrenceDetailsLoads = $state<Map<string, Promise<SearchMatchOccurrences>>>(new Map());
	let occurrenceDetailsVersion = 0;
	let openingOccurrenceKey = $state<string | null>(null);
	let chartMode = $state<ChartMode>('bars');
	let comparisonMetric = $state<ComparisonMetric>('frequency10k');
	let chartCopyPending = $state<Record<ChartKey, boolean>>({ author: false, genre: false });
	let authorChartRef = $state<TexoroLiveChart | null>(null);
	let genreChartRef = $state<TexoroLiveChart | null>(null);
	let infoModalOpen = $state(false);
	const indexVersion = $derived(searchExecution?.indexVersion ?? statsPayload?.indexVersion ?? 'n/d');
	let frequencyWorkerInitPromise: Promise<TexoroIndexManifest | null> | null = null;
	let frequencyWorkerInUse = false;
	let statsLoadPromise: Promise<void> | null = null;
	let optionsLoadStatus = $state<'idle' | 'loading' | 'error'>('idle');
	let optionsLoadPromise: Promise<void> | null = null;
	let titleOptionItems = $state<TokenOption[]>([]);
	let authorOptionItems = $state<TokenOption[]>([]);
	let generalGenreOptionItems = $state<TokenOption[]>(['Teatro', 'Prosa', 'Poesía'].map((id) => ({ id, label: id })));
	let genreOptionItems = $state<TokenOption[]>([]);
	let stateOptionItems = $state<TokenOption[]>([]);
	let searchRequestId = 0;
	let visiblePreviewRequestId = 0;
	let previewRequestVersion = 0;

	const sumResultOccurrences = (result: SearchResult): number =>
		result.totalOccurrences ?? result.matches.reduce((sum, match) => sum + (match.occurrences ?? 0), 0);

	const collectStylometryAuthors = (result: SearchResult): string[] => {
		const set = result.meta?.stylometryAttribution;
		if (!set || set.unresolved) return [];
		const authorById = new Map<string, string>();
		for (const group of set.groups) {
			for (const member of group.members) {
				const id = member.authorId?.trim();
				const name = member.authorName?.trim();
				if (!id || !name) continue;
				if (!authorById.has(id)) authorById.set(id, name);
			}
		}
		return Array.from(authorById.values());
	};

	const parseProximityMatchSource = (
		source: string
	): { left: string; right: string; distance: number; order: SearchProximityOrder } | null => {
		const match = source.match(/^(.*?)\s+~(any|after|before)<=(\d+)\s+(.*?)$/);
		const legacyMatch = match ? null : source.match(/^(.*?)\s+~(\d+)\s+(.*?)$/);
		if (match) {
			return {
				left: match[1].replace(/^"|"$/g, ''),
				right: match[4].replace(/^"|"$/g, ''),
				distance: Number.parseInt(match[3], 10),
				order: match[2] as SearchProximityOrder
			};
		}
		if (legacyMatch) {
			return {
				left: legacyMatch[1].replace(/^"|"$/g, ''),
				right: legacyMatch[3].replace(/^"|"$/g, ''),
				distance: Number.parseInt(legacyMatch[2], 10),
				order: 'after'
			};
		}
		return null;
	};

	const parseProximityGroupMatchSource = (
		source: string
	): { anchor: string; terms: Array<{ value: string; distance: number; order: SearchProximityOrder }> } | null => {
		try {
			const raw = JSON.parse(source) as Record<string, unknown>;
			if (typeof raw.anchor !== 'string' || !Array.isArray(raw.terms)) return null;
			const terms = raw.terms
				.map((item) => {
					if (!item || typeof item !== 'object') return null;
					const term = item as Record<string, unknown>;
					if (typeof term.value !== 'string' || typeof term.distance !== 'number') return null;
					return {
						value: term.value.replace(/^"|"$/g, ''),
						distance: term.distance,
						order: (term.order === 'before' || term.order === 'after' ? term.order : 'any') as SearchProximityOrder
					};
				})
				.filter((term): term is { value: string; distance: number; order: SearchProximityOrder } => Boolean(term));
			return terms.length > 0 ? { anchor: raw.anchor.replace(/^"|"$/g, ''), terms } : null;
		} catch {
			return null;
		}
	};

	const proximityLabel = (right: string, left: string, distance: number, order: SearchProximityOrder): string =>
		msg('{right} cerca de {left} (máx. {distance}, {order})', {
			right, left, distance: numberFormatter.format(distance), order: t(proximityOrderLabel(order))
		});

	const formatMatchSource = (match: Pick<SearchResultMatch, 'kind' | 'source'>): string => {
		const source = match.source.trim();
		if (match.kind === 'proximityGroup') {
			const group = parseProximityGroupMatchSource(source);
			if (group) {
				return msg('{terms} junto a {anchor}', { terms: group.terms.map((term) => term.value).join(', '), anchor: group.anchor });
			}
		}
		if (match.kind === 'proximity') {
			const proximity = parseProximityMatchSource(source);
			if (proximity) {
				return proximityLabel(proximity.right, proximity.left, proximity.distance, proximity.order);
			}
		}
		if (match.kind === 'phrase' && source.startsWith('"') && source.endsWith('"')) {
			return source.slice(1, -1);
		}
		return source;
	};

	const formatMatchDisplayLabel = (match: Pick<SearchResultMatch, 'kind' | 'source'>): string =>
		submittedTermLabelByKey.get(`${match.kind}:${match.source}`) ?? formatMatchSource(match);

	const matchDisplayParts = (
		match: Pick<SearchResultMatch, 'kind' | 'source'>,
		options: { includeProximityMeta?: boolean } = {}
	): MatchDisplayPart[] => {
		if (match.kind !== 'proximity') {
			return [{ kind: 'text', value: formatMatchDisplayLabel(match) }];
		}

		const proximity = parseProximityMatchSource(match.source.trim());
		if (!proximity) {
			return [{ kind: 'text', value: formatMatchDisplayLabel(match) }];
		}

		const parts: MatchDisplayPart[] = [
			{ kind: 'text', value: proximity.right },
			{ kind: 'connector', value: t('cerca de') },
			{ kind: 'text', value: proximity.left }
		];
		if (options.includeProximityMeta !== false) {
			parts.push(
				{ kind: 'meta', value: msg('máx. {distance}', { distance: numberFormatter.format(proximity.distance) }) },
				{ kind: 'meta', value: t(proximityOrderLabel(proximity.order)) }
			);
		}
		return parts;
	};

	const toChartBlock = (source: Map<string, number>, limit: number, localize = false): ChartBlock => {
		const sorted = Array.from(source.entries())
			.filter((entry) => entry[1] > 0)
			.sort((a, b) => b[1] - a[1]);

		const top = sorted.slice(0, limit).map(([label, value]) => ({ label, value }));
		if (sorted.length > limit) {
			const others = sorted.slice(limit).reduce((sum, entry) => sum + entry[1], 0);
			if (others > 0) {
				top.push({ label: t('Otros'), value: others });
			}
		}

		const total = top.reduce((sum, row) => sum + row.value, 0);

		return {
			total,
			rows: top.map((row, index) => ({
				label: localize ? genreText(row.label) : row.label,
				value: row.value,
				percentage: total > 0 ? (row.value / total) * 100 : 0,
				color: chartPalette[index % chartPalette.length]
			}))
		};
	};

	const authorOptions = $derived(authorOptionItems);
	const traditionalAuthorOptions = $derived(authorOptions.filter((option) => isPersonAuthor(option.id)));
	const titleOptions = $derived(titleOptionItems);
	const generalGenreOptions = $derived(generalGenreOptionItems);
	const generalGenreLabelById = $derived(new Map(generalGenreOptions.map((option) => [option.id, option.label])));
	const genreOptions = $derived(genreOptionItems);
	const stateOptions = $derived(stateOptionItems);
	const authorLabelById = $derived.by(() => new Map(authorOptions.map((option) => [option.id, option.label] as const)));
	const titleLabelById = $derived.by(() => new Map(titleOptions.map((option) => [option.id, option.label] as const)));
	const genreLabelById = $derived.by(() => new Map(genreOptions.map((option) => [option.id, option.label] as const)));
	const stateLabelById = $derived.by(() => new Map(stateOptions.map((option) => [option.id, option.label] as const)));
	const selectedTitleLabels = $derived.by(() =>
		selectedTitleIds.map((id) => titleLabelById.get(id) ?? id)
	);

	const searchRowCount = $derived(1 + additionalTerms.length + proximityTerms.length);
	const activeSearchTermCount = $derived.by(() => {
		let count = mainQuery.trim() ? 1 : 0;
		for (const term of additionalTerms) {
			if (term.value.trim()) count += 1;
		}
		for (const term of proximityTerms) {
			if (term.value.trim()) count += 1;
		}
		return count;
	});

	const hasActivePanelFilters = $derived.by(
		() =>
			selectedTitleIds.length > 0 ||
			selectedGenres.length > 0 ||
			selectedTradAuthors.length > 0 ||
			selectedEstoAuthors.length > 0 ||
			selectedStates.length > 0
	);
	const filtersHaveValues = (filters: TexoroSearchFilters): boolean =>
		filters.titleIds.length > 0 ||
		filters.generalGenres.length > 0 ||
		Boolean(filters.collectionId) ||
		filters.genres.length > 0 ||
		filters.traditionalAuthorIds.length > 0 ||
		filters.stylometryAuthorIds.length > 0 ||
		filters.states.length > 0;
	const submittedHasActiveFilters = $derived.by(() =>
		lastSubmittedSearch ? filtersHaveValues(lastSubmittedSearch.filters) : false
	);

	const buildCurrentSearchFilters = (): TexoroSearchFilters => ({
		titleIds: [...selectedTitleIds],
		titleLabels: [...selectedTitleLabels],
		generalGenres: [...selectedGeneralGenres],
		collectionId: selectedCollectionId || undefined,
		genres: [...selectedGenres],
		traditionalAuthorIds: [...selectedTradAuthors],
		traditionalMatch: tradMatch,
		stylometryAuthorIds: [...selectedEstoAuthors],
		stylometryMatch: estoMatch,
		states: [...selectedStates]
	});

	const buildSearchFilterOptions = (filters: TexoroSearchFilters): Pick<
		SearchOptions,
		| 'workIds'
		| 'generalGenres'
		| 'collectionId'
		| 'genres'
		| 'states'
		| 'traditionalAuthorIds'
		| 'traditionalMatch'
		| 'stylometryAuthorIds'
		| 'stylometryMatch'
	> => ({
		workIds: filters.titleIds,
		generalGenres: filters.generalGenres,
		collectionId: filters.collectionId,
		genres: filters.genres,
		states: filters.states,
		traditionalAuthorIds: filters.traditionalAuthorIds,
		traditionalMatch: filters.traditionalMatch,
		stylometryAuthorIds: filters.stylometryAuthorIds,
		stylometryMatch: filters.stylometryMatch
	});

	$effect(() => {
		if (additionalTerms.length > 0 || proximityTerms.length > 0) {
			advancedSearchOpen = true;
		}
	});

	$effect(() => {
		if (hasActivePanelFilters) {
			filtersOpen = true;
		}
	});

	const filteredResults = $derived.by(() => {
		if (!searchExecution) return [] as SearchResult[];
		return sortSearchResults(searchExecution.allResults, resultSort, resultSortDirection, numberLocale, genreText);
	});

	const resultPageCount = $derived.by(() =>
		filteredResults.length > 0 ? Math.ceil(filteredResults.length / RESULTS_PAGE_SIZE) : 1
	);
	const resultPageStart = $derived.by(() =>
		filteredResults.length === 0 ? 0 : (resultsPage - 1) * RESULTS_PAGE_SIZE + 1
	);
	const resultPageEnd = $derived.by(() => Math.min(filteredResults.length, resultsPage * RESULTS_PAGE_SIZE));
	const visibleResults = $derived.by(() => {
		const start = (resultsPage - 1) * RESULTS_PAGE_SIZE;
		return filteredResults.slice(start, start + RESULTS_PAGE_SIZE);
	});
	const visiblePreviewSignature = $derived.by(() =>
		visibleResults
			.map((result) =>
				[
					result.docId,
					result.matches.map((match) => `${match.kind}:${match.source}:${match.occurrences}`).join('\u0003')
				].join('\u0004')
			)
			.join('\u0005')
	);
	const filteredTextsWithOccurrences = $derived.by(() => filteredResults.length);
	const filteredTotalOccurrences = $derived.by(() =>
		filteredResults.reduce((sum, result) => sum + sumResultOccurrences(result), 0)
	);

	$effect(() => {
		if (resultsPage > resultPageCount) {
			resultsPage = resultPageCount;
		}
	});

	const liveCharts = $derived.by(() => {
		if (filteredResults.length === 0) {
			return null;
		}

		const byAuthor = new Map<string, number>();
		const byGenre = new Map<string, number>();

		for (const result of filteredResults) {
			const occurrences = sumResultOccurrences(result);
			if (occurrences <= 0) continue;

			const genre = result.meta?.genre?.trim() || t('Sin género');
			byGenre.set(genre, (byGenre.get(genre) ?? 0) + occurrences);

			const authors = collectStylometryAuthors(result);
			if (authors.length === 0) {
				byAuthor.set(
					t('Sin atribución estilométrica'),
					(byAuthor.get(t('Sin atribución estilométrica')) ?? 0) + occurrences
				);
				continue;
			}

			const proportionalShare = occurrences / authors.length;
			for (const author of authors) {
				byAuthor.set(author, (byAuthor.get(author) ?? 0) + proportionalShare);
			}
		}

		return {
			author: toChartBlock(byAuthor, 10),
			genre: toChartBlock(byGenre, 8, true)
		};
	});

	const chartTitles: Record<ChartKey, string> = $derived({
		author: t('Ocurrencias por autor'),
		genre: t('Ocurrencias por subgénero')
	});

	const chartEmptyMessages: Record<ChartKey, string> = $derived({
		author: t('No hay datos de autoría estilométrica para graficar.'),
		genre: t('No hay datos de subgénero para graficar.')
	});

	const modePillButtonClass =
		'relative z-10 min-w-0 rounded-full border-0 [border-width:0px] bg-transparent px-3 py-1.5 text-[0.78rem] font-semibold outline-none ring-0 transition-colors focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 max-sm:w-full max-sm:text-left';
	const modePillIndicatorClass =
		'pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-white shadow-soft transition-[opacity,transform,width] duration-200 ease-out max-sm:hidden';
	const additionalModePillIndicatorClass =
		'pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-white shadow-soft transition-[opacity,transform,width] duration-200 ease-out max-sm:hidden';
	const interpretedQueryTermClass =
		'inline-flex max-w-full items-center rounded-full bg-surface-accent-purple px-2.5 py-1 font-semibold leading-none text-text-accent-purple align-middle';
	const queryClauseCount = $derived.by(() => submittedTerms.length);

	const queryLabelNoun = $derived.by(() => (queryClauseCount === 1 ? t('Término') : t('Términos')));

	const queryTermsLabel = $derived.by(() => {
		if (submittedTerms.length === 0) return '';
		const connectorLabel = (operator: string | null): string => {
			if (operator === 'all') return 'AND';
			if (operator === 'any') return 'OR';
			if (operator === 'globalAny') return 'OR';
			return operator?.toUpperCase() ?? '';
		};
		const expression = submittedTerms
			.map((term, index) => (index === 0 ? term.label : `${connectorLabel(term.operator)} ${term.label}`))
			.join(' ');
		return expression.length > 240 ? `${expression.slice(0, 237)}...` : expression;
	});

	const comparisonTerms = $derived.by(() => {
		if (submittedTerms.length === 0) return [] as ComparisonTerm[];
		const output: ComparisonTerm[] = [];
		const seen = new Set<string>();
		for (const term of submittedTerms) {
			if (seen.has(term.key)) continue;
			seen.add(term.key);
			output.push({
				key: term.key,
				label: term.label,
				color: chartPalette[output.length % chartPalette.length]
			});
		}
		return output.slice(0, 6);
	});

	const comparisonTermsOverflow = $derived.by(() => {
		if (submittedTerms.length === 0) return false;
		const seen = new Set<string>();
		for (const term of submittedTerms) seen.add(term.key);
		return seen.size > comparisonTerms.length;
	});

	const submittedTermLabelByKey = $derived.by(() => {
		const labels = new Map<string, string>();
		for (const term of submittedTerms) {
			if (!labels.has(term.key)) labels.set(term.key, term.label);
		}
		return labels;
	});

	const ensureComparisonAccumulator = (
		target: Map<string, ComparisonAccumulator>,
		label: string
	): ComparisonAccumulator => {
		const existing = target.get(label);
		if (existing) return existing;
		const created: ComparisonAccumulator = {
			label,
			occurrencesByTerm: new Map<string, number>(),
			totalTokens: 0,
			totalOccurrences: 0
		};
		target.set(label, created);
		return created;
	};

	const addComparisonValue = (
		acc: ComparisonAccumulator,
		term: ComparisonTerm,
		occurrences: number
	): void => {
		if (occurrences <= 0) return;
		acc.occurrencesByTerm.set(term.key, (acc.occurrencesByTerm.get(term.key) ?? 0) + occurrences);
		acc.totalOccurrences += occurrences;
	};

	const toComparisonChartBlock = (
		source: Map<string, ComparisonAccumulator>,
		terms: ComparisonTerm[],
		limit: number,
		localize = false
	): ComparisonChartBlock => {
		const sorted = Array.from(source.values())
			.filter((entry) => entry.totalOccurrences > 0)
			.sort((a, b) => b.totalOccurrences - a.totalOccurrences || a.label.localeCompare(b.label, 'es'));

		const top = sorted.slice(0, limit);
		if (sorted.length > limit) {
			const others: ComparisonAccumulator = {
				label: t('Otros'),
				occurrencesByTerm: new Map<string, number>(),
				totalTokens: 0,
				totalOccurrences: 0
			};
			for (const row of sorted.slice(limit)) {
				others.totalTokens += row.totalTokens;
				for (const term of terms) {
					addComparisonValue(others, term, row.occurrencesByTerm.get(term.key) ?? 0);
				}
			}
			if (others.totalOccurrences > 0) top.push(others);
		}

		return {
			series: terms,
			rows: top.map((row) => ({
				label: localize ? genreText(row.label) : row.label,
				occurrences: terms.map((term) => row.occurrencesByTerm.get(term.key) ?? 0),
				frequency10k: terms.map((term) =>
					row.totalTokens > 0 ? ((row.occurrencesByTerm.get(term.key) ?? 0) * 10_000) / row.totalTokens : 0
				),
				totalOccurrences: row.totalOccurrences
			}))
		};
	};

	const multiTermComparison = $derived.by(() => {
		if (filteredResults.length === 0) return null;
		if (comparisonTerms.length < 2) return null;

		const byAuthor = new Map<string, ComparisonAccumulator>();
		const byGenre = new Map<string, ComparisonAccumulator>();

		for (const result of filteredResults) {
			const matchesByKey = new Map<string, number>(
				result.matches.map((match) => [`${match.kind}:${match.source}`, match.occurrences])
			);

			const tokenCount = Math.max(0, result.docTokenCount || 0);
			const genre = result.meta?.genre?.trim() || t('Sin género');
			const genreAcc = ensureComparisonAccumulator(byGenre, genre);

			const authors = collectStylometryAuthors(result);
			const authorLabels = authors.length > 0 ? authors : [t('Sin atribución estilométrica')];
			const authorShare = 1 / authorLabels.length;
			const authorAccs = authorLabels.map((label) => ensureComparisonAccumulator(byAuthor, label));

			// Cada obra cuenta una vez, incluso para los términos sin coincidencias en ella.
			genreAcc.totalTokens += tokenCount;
			for (const authorAcc of authorAccs) authorAcc.totalTokens += tokenCount * authorShare;

			for (const term of comparisonTerms) {
				const occurrences = matchesByKey.get(term.key) ?? 0;
				if (occurrences <= 0) continue;
				addComparisonValue(genreAcc, term, occurrences);
				for (const authorAcc of authorAccs) {
					addComparisonValue(authorAcc, term, occurrences * authorShare);
				}
			}
		}

		return {
			author: toComparisonChartBlock(byAuthor, comparisonTerms, 10),
			genre: toComparisonChartBlock(byGenre, comparisonTerms, 8, true)
		};
	});

	const comparisonMetricLabel = $derived.by(() => {
		if (comparisonMetric === 'occurrences') return t('Ocurrencias');
		if (comparisonMetric === 'share') return t('Reparto porcentual');
		return t('Frecuencia por 10.000 palabras');
	});

	const chartTitleWithQuery = (chartKey: ChartKey): string => {
		const suffix = queryTermsLabel.trim();
		return suffix ? `${chartTitles[chartKey]} · ${queryLabelNoun}: ${suffix}` : chartTitles[chartKey];
	};

	const formatCompactAttribution = (set: AttributionSet, emptyLabel = 'Sin datos'): string => {
		const attribution = formatTraditionalAttributionCompact(set, t(set.unresolved ? 'No apunta hacia ningún autor' : emptyLabel), { and: t('y'), or: t('o') });
		return set.groups.some((group) => group.members.some((member) => isPersonAuthor(member.authorId))) ? attribution : t(attribution);
	};

	const resultAuthorshipLabel = (meta: TexoroWorkMeta): string =>
		!meta.inAuthorshipExam ? 'Autoría' : meta.collectionSize ? 'Autores de la colección' : 'Atribución tradicional';

	const resultMetadataLine = (result: SearchResult): string => {
		const meta = result.meta;
		if (!meta) return t('Sin metadatos');
		const traditional = meta.collectionSize && new Set(meta.traditionalAttribution.groups.flatMap((group) => group.members.map((member) => member.authorId))).size > 1 ? t('Varios') : formatCompactAttribution(meta.traditionalAttribution);
		const stylometry = formatCompactAttribution(meta.stylometryAttribution, 'No analizada');
		const genre = genreText(meta.genre.trim() || 'Sin género');
		const stylometryLabel = meta.inAuthorshipExam ? ` · ${t('Atribución estilométrica')} ${stylometry}` : '';
		return `${t(resultAuthorshipLabel(meta))} ${traditional}${stylometryLabel} · ${t('Género')} ${t(meta.generalGenre || 'Teatro')} · ${t('Subgénero')} ${genre}`;
	};

	const closeTextDropdown = (): void => {
		openTextDropdownDocId = null;
	};

	const toggleTextDropdown = (event: MouseEvent, docId: number): void => {
		event.stopPropagation();
		openTextDropdownDocId = openTextDropdownDocId === docId ? null : docId;
	};

	const resultTextLinks = (result: SearchResult): TexoroWorkMeta['textLinks'] =>
		(result.meta?.textLinks ?? []).filter((link) => link.href.trim().length > 0);

	const createAdditionalTerm = (): AdditionalQueryTerm => ({
		id: nextAdditionalTermId++,
		value: ''
	});

	const createProximityTerm = (): ProximityQueryTerm => ({
		id: nextProximityTermId++,
		value: '',
		distance: 7,
		order: 'any'
	});

	const addAdditionalTerm = (): void => {
		if (searchRowCount >= MAX_QUERY_TERMS) return;
		additionalTerms = [...additionalTerms, createAdditionalTerm()];
		advancedSearchOpen = true;
	};

	const removeAdditionalTerm = (termId: number): void => {
		additionalTerms = additionalTerms.filter((term) => term.id !== termId);
	};

	const updateAdditionalTermValue = (termId: number, value: string): void => {
		additionalTerms = additionalTerms.map((term) => (term.id === termId ? { ...term, value } : term));
	};

	const setAdditionalMode = (event: MouseEvent, mode: AdditionalSearchMode): void => {
		additionalMode = mode;
		(event.currentTarget as HTMLButtonElement).blur();
	};

	const getAdditionalModeButton = (mode: AdditionalSearchMode): HTMLButtonElement | null => {
		if (mode === 'any') return additionalModeAnyButton;
		if (mode === 'globalAny') return additionalModeGlobalAnyButton;
		return additionalModeAllButton;
	};

	const updateAdditionalModePill = async (): Promise<void> => {
		await tick();
		const button = getAdditionalModeButton(additionalMode);
		if (!button) {
			additionalModePillStyle = 'opacity: 0;';
			return;
		}
		additionalModePillStyle = `width: ${button.offsetWidth}px; transform: translateX(${button.offsetLeft}px); opacity: 1;`;
	};

	const addProximityTerm = (): void => {
		if (searchRowCount >= MAX_QUERY_TERMS) return;
		proximityTerms = [...proximityTerms, createProximityTerm()];
		advancedSearchOpen = true;
	};

	const removeProximityTerm = (termId: number): void => {
		proximityTerms = proximityTerms.filter((term) => term.id !== termId);
	};

	const updateProximityTermValue = (termId: number, value: string): void => {
		proximityTerms = proximityTerms.map((term) => (term.id === termId ? { ...term, value } : term));
	};

	const updateProximityTermDistance = (termId: number, distance: number): void => {
		const clean = Math.min(100, Math.max(0, Number.isFinite(distance) ? Math.floor(distance) : 5));
		proximityTerms = proximityTerms.map((term) => (term.id === termId ? { ...term, distance: clean } : term));
	};

	const updateProximityTermOrder = (termId: number, order: SearchProximityOrder): void => {
		proximityTerms = proximityTerms.map((term) => (term.id === termId ? { ...term, order } : term));
	};

	const setProximityMode = (event: MouseEvent, mode: SearchBooleanMode): void => {
		proximityMode = mode;
		(event.currentTarget as HTMLButtonElement).blur();
	};

	const getProximityModeButton = (mode: SearchBooleanMode): HTMLButtonElement | null =>
		mode === 'any' ? proximityModeAnyButton : proximityModeAllButton;

	const updateProximityModePill = async (): Promise<void> => {
		await tick();
		const button = getProximityModeButton(proximityMode);
		if (!button) {
			proximityModePillStyle = 'opacity: 0;';
			return;
		}
		proximityModePillStyle = `width: ${button.offsetWidth}px; transform: translateX(${button.offsetLeft}px); opacity: 1;`;
	};

	const formatFormulaValue = (value: string): string => {
		const normalized = normalizeSearchValue(value);
		return /\s/.test(normalized) ? `"${normalized}"` : normalized;
	};

	const formatClauseSourceForValue = (value: string): string => {
		const normalized = normalizeSearchValue(value);
		return /\s/.test(normalized) ? `"${normalized}"` : normalizePattern(normalized, preserveEnieForHighlight);
	};

	const formatProximitySourceForValue = (
		main: string,
		term: Pick<ProximityQueryTerm, 'value' | 'distance' | 'order'>
	): string =>
		`${formatClauseSourceForValue(main)} ~${term.order}<=${term.distance} ${formatClauseSourceForValue(term.value)}`;

	const proximityOrderLabel = (order: SearchProximityOrder): string => {
		if (order === 'after') return 'después';
		if (order === 'before') return 'antes';
		return 'en cualquier orden';
	};

	const proximityFormulaName = (order: SearchProximityOrder): string => {
		if (order === 'after') return 'NEAR_AFTER';
		if (order === 'before') return 'NEAR_BEFORE';
		return 'NEAR_ANY';
	};

	const formatProximityDisplayLabel = (
		main: string,
		term: Pick<ProximityQueryTerm, 'value' | 'distance' | 'order'>
	): string =>
		proximityLabel(formatFormulaValue(term.value), formatFormulaValue(main), term.distance, term.order);

	const uniqueSearchValues = (values: string[]): string[] => {
		const seen = new Set<string>();
		const output: string[] = [];
		for (const value of values) {
			const normalized = normalizeSearchValue(value);
			if (!normalized || seen.has(normalized)) continue;
			seen.add(normalized);
			output.push(normalized);
		}
		return output;
	};

	const proximityBaseValuesForQuery = (query: StructuredSearchQuery): string[] =>
		uniqueSearchValues([query.main]).map(formatFormulaValue);

	const textPart = (value: string, parameters: Record<string, number | string> = {}): InterpretedQueryPart => {
		const connector = value.trim();
		const translated = connector === 'y' || connector === 'o'
			? `${value.match(/^\s*/)?.[0] ?? ''}${t(connector)}${value.match(/\s*$/)?.[0] ?? ''}`
			: t(value);
		return {
			kind: 'text',
			value: translated.replace(/\{(\w+)\}/g, (placeholder, name: string) => String(parameters[name] ?? placeholder))
		};
	};
	const termPart = (value: string): InterpretedQueryPart => ({ kind: 'term', value });
	const quoteTerm = (value: string): string => `“${normalizeSearchValue(value)}”`;
	const isPatternTerm = (value: string): boolean => /[*?]/.test(value);
	const isExactPhraseTerm = (value: string): boolean => /\s/.test(normalizeSearchValue(value));

	const appendHumanTermList = (
		parts: InterpretedQueryPart[],
		terms: string[],
		conjunction: 'y' | 'o'
	): void => {
		terms.forEach((term, index) => {
			if (index > 0) {
				parts.push(textPart(index === terms.length - 1 ? ` ${conjunction} ` : ', '));
			}
			parts.push(termPart(term));
		});
	};

	const appendProximityTargets = (
		parts: InterpretedQueryPart[],
		baseTerms: string[],
		mode: SearchBooleanMode,
		options: { repeatPrefix: string }
	): void => {
		const quotedBaseTerms = baseTerms.map((base) => quoteTerm(base));
		if (quotedBaseTerms.length <= 1) {
			parts.push(termPart(quotedBaseTerms[0] ?? quoteTerm('')));
			return;
		}
		if (mode === 'any') {
			parts.push(textPart(`al menos uno de estos términos: `));
			appendHumanTermList(parts, quotedBaseTerms, 'o');
			return;
		}
		parts.push(termPart(quotedBaseTerms[0]));
		for (let index = 1; index < quotedBaseTerms.length; index += 1) {
			parts.push(textPart(index === quotedBaseTerms.length - 1 ? ` y ${options.repeatPrefix}` : `, ${options.repeatPrefix}`));
			parts.push(termPart(quotedBaseTerms[index]));
		}
	};

	const appendProximityRelativeToBases = (
		parts: InterpretedQueryPart[],
		baseTerms: string[],
		mode: SearchBooleanMode,
		term: Pick<ProximityQueryTerm, 'value' | 'distance'> & { order?: SearchProximityOrder }
	): void => {
		const cleanOrder = term.order ?? 'any';
		parts.push(termPart(quoteTerm(term.value)));
		if (data.locale === 'es') {
			const relation = cleanOrder === 'after' ? 'después de' : cleanOrder === 'before' ? 'antes de' : 'cerca de';
			parts.push(textPart(` aparezca ${relation} `));
			appendProximityTargets(parts, baseTerms, mode, { repeatPrefix: 'de ' });
			if (cleanOrder === 'any') parts.push(textPart(', en cualquier orden'));
			const gap = term.distance === 0
				? 'sin palabras intermedias'
				: term.distance === 1
					? 'con un máximo de 1 palabra intermedia'
					: `con un máximo de ${term.distance} palabras intermedias`;
			parts.push(textPart(`, ${gap}`));
			return;
		}
		if (cleanOrder === 'after') {
			parts.push(textPart(' aparezca hasta {distance} palabras después de ', { distance: term.distance }));
			appendProximityTargets(parts, baseTerms, mode, { repeatPrefix: 'de ' });
			return;
		}
		if (cleanOrder === 'before') {
			parts.push(textPart(' aparezca hasta {distance} palabras antes de ', { distance: term.distance }));
			appendProximityTargets(parts, baseTerms, mode, { repeatPrefix: 'de ' });
			return;
		}
		parts.push(textPart(' aparezca a un máximo de {distance} palabras de ', { distance: term.distance }));
		appendProximityTargets(parts, baseTerms, mode, { repeatPrefix: 'de ' });
		parts.push(textPart(', en cualquier orden'));
	};

	const resolveFilterLabels = (ids: string[], labelById: Map<string, string>): string[] => {
		const output: string[] = [];
		const seen = new Set<string>();
		for (const id of ids) {
			const label = (labelById.get(id) ?? id).trim();
			if (!label || seen.has(label)) continue;
			seen.add(label);
			output.push(label);
		}
		return output;
	};

	interface InterpretedFilterView {
		titles: string[];
		generalGenres: string[];
		collectionLabel?: string;
		genres: string[];
		traditionalAuthors: string[];
		traditionalMatch: 'or' | 'and';
		stylometryAuthors: string[];
		stylometryMatch: 'or' | 'and';
		states: string[];
	}

	const buildTextualClause = (query: StructuredSearchQuery): InterpretedQueryPart[] => {
		const parts: InterpretedQueryPart[] = [];
		const main = normalizeSearchValue(query.main);
		const additionalRaw = (query.additionalTerms ?? []).map(normalizeSearchValue).filter(Boolean);
		const proximityBaseTerms = uniqueSearchValues([main]);
		const quotedMain = quoteTerm(main);
		const quotedAdditional = additionalRaw.map((term) => quoteTerm(term));

		if (query.additionalMode === 'globalAny' && additionalRaw.length > 0) {
			parts.push(textPart('Buscar textos que incluyan al menos uno de estos términos: '));
			appendHumanTermList(parts, [quotedMain, ...quotedAdditional], 'o');
		} else {
			if (isPatternTerm(main)) {
				parts.push(textPart('Buscar textos que incluyan el patrón '));
			} else if (isExactPhraseTerm(main)) {
				parts.push(textPart('Buscar textos que incluyan la frase exacta '));
			} else {
				parts.push(textPart('Buscar textos que incluyan '));
			}
			parts.push(termPart(quotedMain));
			if (quotedAdditional.length > 0) {
				if (query.additionalMode === 'any') {
					parts.push(textPart(' y que incluyan al menos uno de estos términos: '));
					appendHumanTermList(parts, quotedAdditional, 'o');
				} else {
					parts.push(textPart(' y que también incluyan '));
					appendHumanTermList(parts, quotedAdditional, 'y');
				}
			}
		}

		const proximity = (query.proximityTerms ?? [])
			.map((term) => ({
				value: normalizeSearchValue(term.value),
				distance: term.distance,
				order: term.order ?? 'any'
			}))
			.filter((term) => term.value);
		if (proximity.length === 1) {
			parts.push(textPart(' y en los que '));
			appendProximityRelativeToBases(parts, proximityBaseTerms, query.proximityMode ?? 'all', proximity[0]);
		} else if (proximity.length > 1) {
			if (query.proximityMode === 'any') {
				parts.push(textPart(' y en los que se cumpla al menos una de estas cercanías: '));
				proximity.forEach((term, index) => {
					if (index > 0) parts.push(textPart(' o '));
					appendProximityRelativeToBases(parts, proximityBaseTerms, query.proximityMode ?? 'all', term);
				});
			} else {
				parts.push(textPart(' y en los que todas estas cercanías se cumplan alrededor de la búsqueda principal: '));
				proximity.forEach((term, index) => {
					if (index > 0) parts.push(textPart(' y '));
					appendProximityRelativeToBases(parts, proximityBaseTerms, query.proximityMode ?? 'all', term);
				});
			}
		}

		return parts;
	};

	// These are display labels, not search tokens. Preserve punctuation and title disambiguators.
	const quoteLabel = (label: string): string => `“${label}”`;

	const buildFiltersClause = (filters: InterpretedFilterView): InterpretedQueryPart[] => {
		const parts: InterpretedQueryPart[] = [];
		const hasFilters =
			filters.titles.length > 0 ||
			filters.generalGenres.length > 0 ||
			Boolean(filters.collectionLabel) ||
			filters.genres.length > 0 ||
			filters.states.length > 0 ||
			filters.traditionalAuthors.length > 0 ||
			filters.stylometryAuthors.length > 0;
		if (!hasFilters) return parts;

		parts.push(textPart('Limitar a obras '));
		let hasPrevious = false;
		const pushJoin = () => {
			if (hasPrevious) parts.push(textPart('y '));
			hasPrevious = true;
		};

		if (filters.titles.length > 0) {
			pushJoin();
			parts.push(textPart('tituladas '));
			appendHumanTermList(parts, filters.titles.map(quoteLabel), 'o');
			parts.push(textPart(' '));
		}
		if (filters.generalGenres.length > 0) {
			pushJoin();
			parts.push(textPart('de género '));
			appendHumanTermList(parts, filters.generalGenres.map(quoteLabel), 'o');
			parts.push(textPart(' '));
		}
		if (filters.collectionLabel) {
			pushJoin();
			parts.push(textPart('de la colección '), termPart(quoteLabel(filters.collectionLabel)), textPart(' '));
		}
		if (filters.genres.length > 0) {
			pushJoin();
			if (filters.genres.length === 1) {
				parts.push(textPart('del subgénero '));
				parts.push(termPart(quoteLabel(filters.genres[0])));
			} else {
				parts.push(textPart('de los subgéneros '));
				appendHumanTermList(parts, filters.genres.map(quoteLabel), 'o');
			}
			parts.push(textPart(' '));
		}
		if (filters.states.length > 0) {
			pushJoin();
			parts.push(textPart('en estado '));
			appendHumanTermList(parts, filters.states.map(quoteLabel), 'o');
			parts.push(textPart(' '));
		}
		if (filters.traditionalAuthors.length > 0) {
			pushJoin();
			parts.push(
				textPart(
					filters.traditionalMatch === 'and'
						? 'con atribución tradicional conjunta a '
						: 'con atribución tradicional a '
				)
			);
			appendHumanTermList(
				parts,
				filters.traditionalAuthors.map(quoteLabel),
				filters.traditionalMatch === 'and' ? 'y' : 'o'
			);
			parts.push(textPart(' '));
		}
		if (filters.stylometryAuthors.length > 0) {
			pushJoin();
			parts.push(
				textPart(
					filters.stylometryMatch === 'and'
						? 'con atribución estilométrica conjunta a '
						: 'con atribución estilométrica a '
				)
			);
			appendHumanTermList(
				parts,
				filters.stylometryAuthors.map(quoteLabel),
				filters.stylometryMatch === 'and' ? 'y' : 'o'
			);
			parts.push(textPart(' '));
		}

		if (parts.length > 0 && parts[parts.length - 1].kind === 'text') {
			parts[parts.length - 1].value = parts[parts.length - 1].value.replace(/\s+$/, '');
		}
		return parts;
	};

	const buildTechnicalFormula = (query: StructuredSearchQuery): string => {
		const main = formatFormulaValue(query.main);
		const additional = (query.additionalTerms ?? []).map(formatFormulaValue).filter(Boolean);
		const parts =
			query.additionalMode === 'globalAny' && additional.length > 0
				? [`(${[main, ...additional].join(' OR ')})`]
				: [main];
		if (additional.length > 0 && query.additionalMode !== 'globalAny') {
			if (additional.length === 1) {
				parts.push(additional[0]);
			} else if (query.additionalMode === 'all') {
				parts.push(...additional);
			} else {
				parts.push(`(${additional.join(' OR ')})`);
			}
		}
		const proximityBaseTerms = proximityBaseValuesForQuery(query);
		const proximity = (query.proximityTerms ?? [])
			.filter((term) => term.value.trim())
			.flatMap((term) =>
				proximityBaseTerms.map(
					(base) =>
						`${proximityFormulaName(term.order ?? 'any')}(${base}, ${formatFormulaValue(term.value)}, <=${term.distance})`
				)
			);
		if (proximity.length > 0) {
			parts.push(
				proximity.length === 1
					? proximity[0]
					: query.proximityMode === 'any'
						? `(${proximity.join(' OR ')})`
						: `MISMA_APARICION(${main}; ${proximity.join('; ')})`
			);
		}
		return parts.join(' AND ');
	};

	const buildInterpretedSummaryParts = (
		query: StructuredSearchQuery,
		filters: InterpretedFilterView
	): InterpretedQueryPart[] => {
		const parts: InterpretedQueryPart[] = [];
		parts.push(...buildTextualClause(query));
		const filterParts = buildFiltersClause(filters);
		if (filterParts.length > 0) {
			parts.push(textPart('. '));
			parts.push(...filterParts);
		}
		parts.push(textPart('.'));
		return parts;
	};

	const buildTermDescriptor = (
		value: string,
		label: string,
		operator: string | null
	): SubmittedQueryTerm => {
		const trimmed = normalizeSearchValue(value);
		if (/\s/.test(trimmed)) {
			return {
				key: `phrase:"${trimmed}"`,
				label,
				operator
			};
		}

		return {
			key: `term:${normalizePattern(trimmed, preserveEnieForHighlight)}`,
			label,
			operator
		};
	};

	const buildCurrentStructuredQuery = (): StructuredSearchQuery => ({
		main: normalizeSearchValue(mainQuery),
		additionalMode,
		additionalTerms: additionalTerms.map((term) => normalizeSearchValue(term.value)).filter(Boolean),
		proximityMode,
		proximityTerms: proximityTerms
			.map((term) => ({
				value: normalizeSearchValue(term.value),
				distance: term.distance,
				order: term.order
			}))
			.filter((term) => term.value)
	});

	const describeSubmittedTerms = (query: StructuredSearchQuery): SubmittedQueryTerm[] => {
		const terms = [buildTermDescriptor(query.main, query.main, null)];
		for (const term of query.additionalTerms ?? []) {
			terms.push(buildTermDescriptor(term, term, query.additionalMode ?? 'all'));
		}
		for (const term of query.proximityTerms ?? []) {
			const orderedTerm = { ...term, order: term.order ?? 'any' };
			terms.push({
				key: `proximity:${formatProximitySourceForValue(query.main, orderedTerm)}`,
				label: formatProximityDisplayLabel(query.main, orderedTerm),
				operator: query.proximityMode ?? 'all'
			});
		}
		return terms;
	};

	const interpretedQuery = $derived.by(() => {
		const structuredQuery = buildCurrentStructuredQuery();
		if (!structuredQuery.main) return null as InterpretedQueryView | null;
		const collectionLabel = collectionLabelById.get(selectedCollectionId);
		const interpretedFilters: InterpretedFilterView = {
			titles: resolveFilterLabels(selectedTitleIds, titleLabelById),
			generalGenres: resolveFilterLabels(selectedGeneralGenres, generalGenreLabelById).map(t),
			collectionLabel: collectionLabel ? t(collectionLabel) : undefined,
			genres: resolveFilterLabels(selectedGenres, genreLabelById).map(genreText),
			traditionalAuthors: resolveFilterLabels(selectedTradAuthors, authorLabelById),
			traditionalMatch: tradMatch,
			stylometryAuthors: resolveFilterLabels(selectedEstoAuthors, authorLabelById).map((label) =>
				selectedEstoAuthors.some((id) => !isPersonAuthor(id) && authorLabelById.get(id) === label) ? t(label) : label
			),
			stylometryMatch: estoMatch,
			states: resolveFilterLabels(selectedStates, stateLabelById).map(t)
		};
		return {
			summaryParts: buildInterpretedSummaryParts(structuredQuery, interpretedFilters)
		};
	});

	const validateSearchTerm = (value: string, label: string): string => {
		const trimmed = value.trim();
		if (!normalizeSearchValue(trimmed)) return msg('{label}: introduce un término.', { label });
		if (!QUERY_ALLOWED_PATTERN.test(trimmed)) {
			return msg('{label}: caracteres no admitidos. {allowed}', { label, allowed: t('Se admiten letras, números, espacios, guiones, comas, apóstrofos, comillas curvas o angulares y los comodines * y ?.') });
		}
		return '';
	};

	const resetSearchControls = (): void => {
		mainQuery = '';
		advancedSearchOpen = false;
		filtersOpen = false;
		additionalTerms = [];
		additionalMode = 'all';
		proximityTerms = [];
		proximityMode = 'all';
		selectedTitleIds = [];
		selectedGeneralGenres = [];
		selectedCollectionId = '';
		selectedGenres = [];
		selectedTradAuthors = [];
		tradMatch = 'or';
		selectedEstoAuthors = [];
		estoMatch = 'or';
		selectedStates = [];
		submittedTerms = [];
		lastSubmittedSearch = null;
		searchExecution = null;
		resultsPage = 1;
		resultSort = 'occurrences';
		resultSortDirection = 'desc';
		syncResultSortUrl(true);
		isSearching = false;
		isPreparingResults = false;
		searchError = '';
		cancelExport();
		occurrencePreviews = new Map();
		previewLoadsByDocId = new Map();
		queuedPreviewDocIds = new Set();
		occurrenceDetailsCache = new Map();
		occurrenceDetailsLoads = new Map();
		occurrenceDetailsVersion += 1;
		closeOccurrenceModal();
		openingOccurrenceKey = null;
		searchRequestId += 1;
		visiblePreviewRequestId += 1;
		previewRequestVersion += 1;
	};

	const drawWrappedText = (
		ctx: CanvasRenderingContext2D,
		text: string,
		x: number,
		y: number,
		maxWidth: number,
		lineHeight: number
	): number => {
		const words = text.split(/\s+/);
		const lines: string[] = [];
		let current = '';
		for (const word of words) {
			const candidate = current ? `${current} ${word}` : word;
			if (ctx.measureText(candidate).width <= maxWidth || !current) {
				current = candidate;
			} else {
				lines.push(current);
				current = word;
			}
		}
		if (current) lines.push(current);
		for (let i = 0; i < lines.length; i += 1) {
			ctx.fillText(lines[i], x, y + i * lineHeight);
		}
		return y + lines.length * lineHeight;
	};

	const toCanvasBlob = async (canvas: HTMLCanvasElement): Promise<Blob> =>
		new Promise((resolve, reject) => {
			canvas.toBlob((blob) => {
				if (blob) {
					resolve(blob);
					return;
				}
				reject(new Error(t('No se pudo generar el PNG')));
			}, 'image/png');
		});

	const loadImageFromDataUrl = async (dataUrl: string): Promise<HTMLImageElement> =>
		new Promise((resolve, reject) => {
			const image = new Image();
			image.onload = () => resolve(image);
			image.onerror = () => reject(new Error(t('No se pudo renderizar la imagen del gráfico')));
			image.src = dataUrl;
		});

	const getChartRefByKey = (chartKey: ChartKey): TexoroLiveChart | null =>
		chartKey === 'author' ? authorChartRef : genreChartRef;

	const downloadChartPng = async (chartKey: ChartKey, chart: ChartBlock): Promise<void> => {
		if (!searchExecution || chart.rows.length === 0) return;
		chartCopyPending[chartKey] = true;

		try {
			const chartRef = getChartRefByKey(chartKey);
			if (!chartRef) throw new Error(t('El gráfico aún no está listo'));
			const chartDataUrl = chartRef.getPngDataUrl(5);
			if (!chartDataUrl) throw new Error(t('No se pudo generar el gráfico para exportación'));
			const chartImage = await loadImageFromDataUrl(chartDataUrl);

			const canvas = document.createElement('canvas');
			canvas.width = 1680;
			canvas.height = 1220;
			const ctx = canvas.getContext('2d');
			if (!ctx) throw new Error(t('Canvas no disponible'));

			ctx.fillStyle = '#ffffff';
			ctx.fillRect(0, 0, canvas.width, canvas.height);

			ctx.fillStyle = exportSurface;
			ctx.fillRect(56, 176, 1568, 760);

			const titleWithQuery = chartTitleWithQuery(chartKey);
			ctx.fillStyle = exportTitle;
			ctx.font = '700 44px Roboto, sans-serif';
			const subtitleTop = drawWrappedText(ctx, titleWithQuery, 64, 84, 1554, 50) + 4;

			const summaryTop = subtitleTop + 6;

			ctx.fillStyle = exportTextStrong;
			ctx.font = '600 22px Roboto, sans-serif';
			ctx.fillText(
				msg('Total de ocurrencias en gráfico: {total} · Modo: {mode}', {
					total: decimalFormatter.format(chart.total),
					mode: chartMode === 'bars' ? t('Barras') : t('Circular %')
				}),
				64,
				summaryTop
			);

			const drawFrame = {
				x: 78,
				y: 192,
				width: 1524,
				height: 728
			};
			const scale = Math.min(drawFrame.width / chartImage.width, drawFrame.height / chartImage.height);
			const drawWidth = chartImage.width * scale;
			const drawHeight = chartImage.height * scale;
			const drawX = drawFrame.x + (drawFrame.width - drawWidth) / 2;
			const drawY = drawFrame.y + (drawFrame.height - drawHeight) / 2;
			ctx.drawImage(chartImage, drawX, drawY, drawWidth, drawHeight);

			const now = new Date();
			const dateText = now.toLocaleString(numberLocale);
			const sourceUrl = typeof window !== 'undefined' ? `${window.location.origin}/texoro` : '/texoro';
			const citation = msg(
				'Cita sugerida: ETSO, TEXORO. "{title}". Consulta: "{query}". Generado el {date}. Textos: {texts}. Ocurrencias: {count}. Índice: {index}. Fuente: {url}.',
				{
					title: titleWithQuery, query: queryTermsLabel, date: dateText,
					texts: decimalFormatter.format(filteredTextsWithOccurrences),
					count: decimalFormatter.format(filteredTotalOccurrences), index: indexVersion, url: sourceUrl
				}
			);

			ctx.fillStyle = exportText;
			ctx.font = '500 18px Roboto, sans-serif';
			drawWrappedText(ctx, citation, 64, 986, 1554, 28);

			const blob = await toCanvasBlob(canvas);
			const url = URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = url;
			link.download = `texoro-${chartKey}-${chartMode}.png`;
			link.click();
			URL.revokeObjectURL(url);
		} catch {
			// Evita ruido en UI si la descarga falla.
		} finally {
			chartCopyPending[chartKey] = false;
		}
	};

	const escapeHtml = (value: string): string =>
		value
			.replaceAll('&', '&amp;')
			.replaceAll('<', '&lt;')
			.replaceAll('>', '&gt;')
			.replaceAll('"', '&quot;')
			.replaceAll("'", '&#39;');

	const extractMatchPatterns = (match: SearchResultMatch): string[] => {
		const source = match.source.trim();
		if (match.kind === 'proximityGroup') {
			const group = parseProximityGroupMatchSource(source);
			if (!group) return [];
			return Array.from(
				new Set(
					[group.anchor, ...group.terms.map((term) => term.value)]
						.flatMap((part) => part.split(/\s+/))
						.map((chunk) => normalizePattern(chunk, preserveEnieForHighlight))
						.filter(Boolean)
				)
			);
		}
		if (match.kind === 'proximity') {
			const proximity = parseProximityMatchSource(source);
			const chunks = proximity
				? [proximity.left, proximity.right].flatMap((part) => part.split(/\s+/))
				: source
						.split(/\s+~(?:any|after|before)<=\d+\s+|\s+~\d+\s+/)
						.flatMap((part) => part.replace(/^"|"$/g, '').split(/\s+/))
						.filter((chunk) => chunk.length > 0);
			const normalized = chunks
				.map((chunk) => normalizePattern(chunk, preserveEnieForHighlight))
				.filter((chunk) => chunk.length > 0);
			return Array.from(new Set(normalized));
		}

		const phraseBody =
			match.kind === 'phrase' && source.startsWith('"') && source.endsWith('"')
				? source.slice(1, -1)
				: source;
		const chunks =
			match.kind === 'phrase'
				? phraseBody.split(/\s+/).filter((chunk) => chunk.length > 0)
				: [phraseBody];
		const normalized = chunks
			.map((chunk) => normalizePattern(chunk, preserveEnieForHighlight))
			.filter((chunk) => chunk.length > 0);
		return Array.from(new Set(normalized));
	};

	const buildMatchAssignments = (matches: SearchResultMatch[]): MatchAssignment[] => {
		const unique = new Map<string, SearchResultMatch>();
		for (const match of matches) {
			const key = `${match.kind}:${match.source}`;
			if (!unique.has(key)) unique.set(key, match);
		}

		return Array.from(unique.entries()).map(([key, match], index) => {
			const palette = highlightPalette[index % highlightPalette.length];
			const patterns = extractMatchPatterns(match);
			return {
				key,
				match,
				patterns,
				matchers: patterns.map(compilePattern),
				chipStyle: palette.chip,
				markStyle:
					match.kind === 'proximity' || match.kind === 'proximityGroup'
						? `${palette.mark}text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:2px;`
						: palette.mark
			};
		});
	};

	const snippetInnerBounds = (snippet: string): { start: number; end: number } => {
		const leadingEllipsis = snippet.match(/^\.\.\.\s*/u)?.[0].length ?? 0;
		const trailingEllipsis = snippet.match(/\s*\.\.\.$/u)?.[0].length ?? 0;
		return {
			start: leadingEllipsis,
			end: Math.max(leadingEllipsis, snippet.length - trailingEllipsis)
		};
	};

	const trimSnippetSlice = (snippet: string, start: number, end: number): { start: number; end: number } => {
		let trimmedStart = start;
		let trimmedEnd = end;
		while (trimmedStart < trimmedEnd && /\s/u.test(snippet[trimmedStart])) trimmedStart += 1;
		while (trimmedEnd > trimmedStart && /\s/u.test(snippet[trimmedEnd - 1])) trimmedEnd -= 1;
		return { start: trimmedStart, end: trimmedEnd };
	};

	const buildCenteredOccurrencePreview = (
		occurrence: SearchMatchOccurrence,
		assignments: MatchAssignment[],
		radius: number
	): Pick<SearchMatchOccurrence, 'snippet' | 'highlights'> => {
		const snippet = occurrence.snippet;
		const inner = snippetInnerBounds(snippet);
		const exactRanges =
			occurrence.highlights
				?.map((highlight) => ({
					start: Math.max(inner.start, Math.min(inner.end, highlight.start)),
					end: Math.max(inner.start, Math.min(inner.end, highlight.end)),
					tokenIndex: highlight.tokenIndex
				}))
				.filter((range) => range.end > range.start) ?? [];
		const inferredRanges = exactRanges.length
			? []
			: collectHighlightRanges(snippet, assignments).filter(
					(range) => range.end > inner.start && range.start < inner.end
				);
		const ranges = exactRanges.length ? exactRanges : inferredRanges;
		if (ranges.length === 0) return { snippet, highlights: occurrence.highlights ?? [] };

		const center = snippet.length / 2;
		const selected =
			exactRanges.length > 1
				? {
						start: Math.min(...exactRanges.map((range) => range.start)),
						end: Math.max(...exactRanges.map((range) => range.end))
					}
				: ranges
						.slice()
						.sort(
							(a, b) =>
								Math.abs((a.start + a.end) / 2 - center) -
									Math.abs((b.start + b.end) / 2 - center) ||
								a.start - b.start
						)[0];
		const visibleStart = Math.max(inner.start, selected.start - radius);
		const visibleEnd = Math.min(inner.end, selected.end + radius);
		const bodyBounds = trimSnippetSlice(snippet, visibleStart, visibleEnd);
		const prefix = bodyBounds.start > inner.start || snippet.trimStart().startsWith('...') ? '... ' : '';
		const suffix = bodyBounds.end < inner.end || snippet.trimEnd().endsWith('...') ? ' ...' : '';
		const body = snippet.slice(bodyBounds.start, bodyBounds.end);
		const adjustedHighlights = exactRanges
			.map((range) => ({
				start: Math.max(bodyBounds.start, Math.min(bodyBounds.end, range.start)),
				end: Math.max(bodyBounds.start, Math.min(bodyBounds.end, range.end)),
				tokenIndex: range.tokenIndex
			}))
			.filter((range) => range.end > range.start)
			.map((range) => ({
				start: range.start - bodyBounds.start + prefix.length,
				end: range.end - bodyBounds.start + prefix.length,
				tokenIndex: range.tokenIndex
			}));

		return {
			snippet: `${prefix}${body}${suffix}`,
			highlights: adjustedHighlights
		};
	};

	class TexoroRequestError extends Error {}

	const requestErrorText = (cause: unknown, fallback: string): string =>
		cause instanceof TexoroRequestError ? cause.message : t(fallback);

	const localizedRequestError = (url: string, status: number, detail: string): string => {
		if (status === 400) {
			const terms = /^La consulta admite un máximo de (\d+) términos en total\.$/.exec(detail);
			if (terms) return msg('La consulta admite un máximo de {n} términos en total.', { n: terms[1] });
			const values = /^Cada filtro admite un máximo de (\d+) valores distintos\.$/.exec(detail);
			if (values) return msg('Cada filtro admite un máximo de {n} valores distintos.', { n: values[1] });
			switch (detail) {
				case 'Consulta vacia':
					return msg('{label}: introduce un término.', { label: t('Búsqueda principal') });
				case 'Consulta estructurada no válida':
				case 'Condiciones de búsqueda no válidas':
				case 'Selección de filtro no válida':
				case 'Colección no válida':
					return t(detail);
				case 'Parametros de previews invalidos':
				case 'Parametros de ocurrencias invalidos':
					return t('Parámetros de las ocurrencias no válidos');
			}
		}
		const message = url === '/api/texoro/search-ui'
			? t('Error ejecutando la búsqueda')
			: t('No se pudieron cargar las ocurrencias');
		return `${message} (HTTP ${status})`;
	};


	async function requestError(response: Response, url: string): Promise<Error> {
		const text = await response.text().catch(() => '');
		let detail = '';
		if (response.status < 500) {
			try {
				const message = JSON.parse(text)?.message;
				if (typeof message === 'string') detail = message.trim();
			} catch {
				if (!text.trimStart().startsWith('<')) detail = text.trim();
			}
		}
		if (url.startsWith('/api/texoro/export.xlsx')) {
			return new TexoroRequestError(detail || t('No se pudo exportar la búsqueda'));
		}
		return new TexoroRequestError(localizedRequestError(url, response.status, detail));
	}

	async function postJson<T>(url: string, body: unknown): Promise<T> {
		const response = await fetch(url, {
			method: 'POST',
			headers: {
				'content-type': 'application/json'
			},
			body: JSON.stringify(body)
		});
		if (!response.ok) {
			throw await requestError(response, url);
		}
		return (await response.json()) as T;
	}

	async function postBlob(url: string, body: unknown, signal: AbortSignal): Promise<Blob> {
		const response = await fetch(url, {
			signal,
			method: 'POST',
			headers: {
				'content-type': 'application/json'
			},
			body: JSON.stringify(body)
		});
		if (!response.ok) {
			throw await requestError(response, url);
		}
		return await response.blob();
	}

	const formatDownloadStamp = (date: Date): string => {
		const pad = (value: number): string => String(value).padStart(2, '0');
		return [
			date.getFullYear(),
			pad(date.getMonth() + 1),
			pad(date.getDate()),
			pad(date.getHours()),
			pad(date.getMinutes()),
			pad(date.getSeconds())
		].join('-');
	};

	const loadTexoroStats = async (): Promise<void> => {
		if (statsLoadPromise) return statsLoadPromise;
		if (Date.now() < nextStatsRefreshAt) return;
		statsLoadPromise = (async () => {
			try {
				const response = await fetch('/api/texoro/stats', { cache: dev ? 'no-store' : 'no-cache' });
				if (!response.ok) throw new Error(`No se pudieron cargar los indicadores de TEXORO: ${response.status}`);
				const stats = (await response.json()) as TexoroStatsPayload;
				if (statsPayload && stats.indexVersion !== statsPayload.indexVersion) {
					serverFrequencyIndex = null;
				}
				statsPayload = stats;
				nextStatsRefreshAt = Date.now() + TEXORO_STATS_REFRESH_MS;
			} catch (cause) {
				console.warn('[texoro] stats load failed', cause);
				nextStatsRefreshAt = Date.now() + TEXORO_STATS_RETRY_MS;
			} finally {
				statsLoadPromise = null;
			}
		})();
		return statsLoadPromise;
	};

	const ensureTexoroOptionsLoaded = async (): Promise<void> => {
		// Revalidate on each page visit; reuse the result within this visit only.
		if (optionsLoadPromise) return optionsLoadPromise;
		optionsLoadStatus = 'loading';
		optionsLoadPromise = (async () => {
			try {
				const response = await fetch('/api/texoro/options', { cache: dev ? 'no-store' : 'no-cache' });
				if (!response.ok) throw new Error(`No se pudieron cargar los filtros de TEXORO: ${response.status}`);
				const payload = (await response.json()) as TexoroOptionsPayload;
				titleOptionItems = payload.titles;
				authorOptionItems = payload.authors;
				generalGenreOptionItems = payload.generalGenres ?? generalGenreOptionItems;
				genreOptionItems = payload.genres;
				stateOptionItems = payload.states;
				optionsLoadStatus = 'idle';
			} catch (cause) {
				console.warn('[texoro] options load failed', cause);
				optionsLoadStatus = 'error';
				optionsLoadPromise = null;
			}
		})();
		return optionsLoadPromise;
	};

	const fetchWorksMeta = async (version?: string): Promise<TexoroFullWorkMeta[]> => {
		const suffix = version ? `?indexVersion=${encodeURIComponent(version)}` : '';
		const response = await fetch(`/api/texoro/work-meta${suffix}`, {
			cache: dev ? 'no-store' : 'no-cache'
		});
		if (!response.ok) throw new Error(`No se pudieron cargar los metadatos de TEXORO: ${response.status}`);
		return (await response.json()) as TexoroFullWorkMeta[];
	};

	const getFrequencyIndex = () => serverFrequencyIndex ?? statsPayload;
	const isCurrentFrequencyIndex = (manifest: TexoroIndexManifest): boolean => {
		const index = getFrequencyIndex();
		return !index || manifest.indexVersion === index.indexVersion;
	};

	const initializeFrequencyWorker = async (): Promise<TexoroIndexManifest | null> => {
		if (!data.frequencyIndexBaseUrl || !frequencyWorkerInUse) return null;
		if (data.frequencyIndexVersioned) await loadTexoroStats();
		if (!frequencyWorkerInUse) return null;
		if (isTexoroClientWorkerReady()) {
			const manifest = getTexoroClientWorkerManifest();
			if (manifest && isCurrentFrequencyIndex(manifest)) return manifest;
			terminateTexoroClientWorker('El índice de frecuencias de TEXORO se ha actualizado');
		}
		if (!frequencyWorkerInitPromise) {
			frequencyWorkerInitPromise = (async () => {
				let baseUrl = data.frequencyIndexBaseUrl;
				if (data.frequencyIndexVersioned) {
					const index = getFrequencyIndex();
					if (!index) return null;
					baseUrl = `${baseUrl}/${encodeURIComponent(index.indexVersion)}`;
				}
				const worksMeta = await fetchWorksMeta();
				if (!frequencyWorkerInUse) return null;
				return initializeTexoroClientWorker({
					indexBaseUrl: new URL(baseUrl, window.location.origin).href,
					worksMeta,
					refreshWorksMeta: fetchWorksMeta
				});
			})().finally(() => {
				frequencyWorkerInitPromise = null;
			});
		}
		return frequencyWorkerInitPromise;
	};

	const canUseFrequencyWorker = (query: StructuredSearchQuery, filters: TexoroSearchFilters): boolean =>
		Boolean(data.frequencyIndexBaseUrl) &&
		canSearchWithFrequencies(query, filters.traditionalAuthorIds, getFrequencyIndex()?.preserveEnie);

	const runSearch = async (
		query: string,
		structuredQuery: StructuredSearchQuery,
		filters: TexoroSearchFilters
	): Promise<SearchUiExecution> => {
		const options: SearchOptions = {
			limit: RESULTS_PAGE_SIZE,
			maxPhraseVerificationDocs: 220,
			snippetRadius: 115,
			includeSnippets: false,
			...buildSearchFilterOptions(filters)
		};

		if (canUseFrequencyWorker(structuredQuery, filters)) {
			try {
				const manifest = await initializeFrequencyWorker();
				if (manifest && isCurrentFrequencyIndex(manifest)) {
					const { execution } = await requestTexoroClientWorker<{ execution?: SearchExecution }>({
						action: 'search',
						query,
						structuredQuery,
						options
					});
					const effectiveManifest = getTexoroClientWorkerManifest();
					if (execution && effectiveManifest && isCurrentFrequencyIndex(effectiveManifest)) {
						return {
							...execution,
							indexVersion: effectiveManifest.indexVersion,
							preserveEnie: effectiveManifest.normalization.preserveEnie
						};
					}
				}
			} catch (cause) {
				console.warn('[texoro] frequency search failed; using server search', cause);
				terminateTexoroClientWorker('Índice de frecuencias de TEXORO no disponible');
			}
		}

		const execution = await postJson<SearchUiExecution>('/api/texoro/search-ui', {
			query,
			structuredQuery,
			options
		});
		const knownVersion = getFrequencyIndex()?.indexVersion;
		// Releases use a timestamp. A warm server may still answer with an older one.
		if (data.frequencyIndexVersioned && (!knownVersion ||
			execution.indexVersion.slice(execution.indexVersion.indexOf('-') + 1) >
			knownVersion.slice(knownVersion.indexOf('-') + 1))) {
			serverFrequencyIndex = {
				indexVersion: execution.indexVersion,
				preserveEnie: execution.preserveEnie
			};
		}
		return execution;
	};

	const buildOccurrencePreviewMap = async (
		results: SearchResult[]
	): Promise<Map<number, ResultOccurrencePreview>> => {
		const previews = new Map<number, ResultOccurrencePreview>();
		const eligible = results.filter((result) => result.matches.length > 0);
		if (eligible.length === 0) return previews;
		try {
			const response = await postJson<{
				items: Array<{
					docId: number;
					workId: string;
					snippets: Array<SearchMatchOccurrence & { matchKey: string }>;
				}>;
			}>('/api/texoro/previews', {
				items: eligible.map((result) => ({
					docId: result.docId,
					workId: result.workId,
					publicId: result.publicId,
					matches: result.matches
				})),
				options: {
					maxItemsPerDoc: 3,
					snippetRadius: RESULT_PREVIEW_SNIPPET_RADIUS
				}
			});
			const byDoc = new Map(response.items.map((item) => [item.docId, item]));
			for (const result of eligible) {
				const assignments = buildMatchAssignments(result.matches);
				const item = byDoc.get(result.docId);
				const previewItems =
					item?.snippets
						.map((snippet) => {
							const assignment = assignments.find((candidate) => candidate.key === snippet.matchKey);
							const centered = buildCenteredOccurrencePreview(
								snippet,
								assignment ? [assignment] : assignments,
								RESULT_PREVIEW_VISIBLE_RADIUS
							);
							return {
								...snippet,
								snippet: centered.snippet,
								highlights: centered.highlights,
								assignmentKey: snippet.matchKey,
								centeredSnippet: centered.snippet
							};
						})
						.sort((a, b) => a.start - b.start || a.end - b.end) ?? [];
				previews.set(result.docId, { loading: false, items: previewItems, error: '' });
			}
		} catch (cause) {
			for (const result of eligible) {
				previews.set(result.docId, {
					loading: false,
					items: [],
					error: requestErrorText(cause, 'No se pudieron cargar las ocurrencias')
				});
			}
		}
		return previews;
	};

	const mergeOccurrencePreviewMap = (previews: Map<number, ResultOccurrencePreview>): void => {
		if (previews.size === 0) return;
		const next = new Map(occurrencePreviews);
		for (const [docId, preview] of previews) {
			next.set(docId, preview);
		}
		occurrencePreviews = next;
	};

	const getResultsForPage = (page: number): SearchResult[] => {
		const start = (Math.max(1, page) - 1) * RESULTS_PAGE_SIZE;
		return filteredResults.slice(start, start + RESULTS_PAGE_SIZE);
	};

	const prefetchResultPreviews = (results: SearchResult[], retryFailed = false): Promise<void> => {
		const eligible = results.filter(
			(result) =>
				result.matches.length > 0 &&
				(!occurrencePreviews.has(result.docId) || (retryFailed && occurrencePreviews.get(result.docId)?.error)) &&
				!previewLoadsByDocId.has(result.docId)
		);
		if (eligible.length === 0) return Promise.resolve();

		const version = previewRequestVersion;
		const docIds = eligible.map((result) => result.docId);
		const pending = (async () => {
			try {
				const previews = await buildOccurrencePreviewMap(eligible);
				if (version !== previewRequestVersion) return;
				mergeOccurrencePreviewMap(previews);
			} finally {
				if (version !== previewRequestVersion) return;
				const nextLoads = new Map(previewLoadsByDocId);
				const nextQueued = new Set(queuedPreviewDocIds);
				for (const docId of docIds) {
					nextLoads.delete(docId);
					nextQueued.delete(docId);
				}
				previewLoadsByDocId = nextLoads;
				queuedPreviewDocIds = nextQueued;
			}
		})();

		const nextLoads = new Map(previewLoadsByDocId);
		const nextQueued = new Set(queuedPreviewDocIds);
		for (const docId of docIds) {
			nextLoads.set(docId, pending);
			nextQueued.add(docId);
		}
		previewLoadsByDocId = nextLoads;
		queuedPreviewDocIds = nextQueued;
		return pending;
	};

	const prefetchResultsPage = (page: number, mode: 'top' | 'all' = 'top'): void => {
		const pageResults = getResultsForPage(page);
		if (pageResults.length === 0) return;
		const candidates =
			mode === 'all' ? pageResults : pageResults.slice(0, INITIAL_PREVIEW_RESULT_COUNT);
		void prefetchResultPreviews(candidates);
	};

	const prefetchAdjacentPage = (page: number): void => {
		const nextPage = Math.min(Math.max(1, page), resultPageCount);
		if (nextPage === resultsPage) return;
		prefetchResultsPage(nextPage, 'all');
	};

	// The previews endpoint accepts at most 20 documents per request.
	const OBSERVED_PREVIEW_BATCH_SIZE = 20;
	const observedPreviews = new Map<HTMLElement, { result: SearchResult; version: number }>();
	let previewFrame: number | null = null;

	const flushObservedPreviews = (): void => {
		previewFrame = null;
		const batch = new Map<number, SearchResult>();
		for (const { result, version } of observedPreviews.values()) {
			if (version === previewRequestVersion) batch.set(result.docId, result);
		}
		observedPreviews.clear();
		const results = [...batch.values()];
		for (let i = 0; i < results.length; i += OBSERVED_PREVIEW_BATCH_SIZE) {
			void prefetchResultPreviews(results.slice(i, i + OBSERVED_PREVIEW_BATCH_SIZE));
		}
	};

	const observeResultRow = (node: HTMLElement, result: SearchResult) => {
		let current = result;
		let version = previewRequestVersion;
		let destroyed = false;
		let observer: IntersectionObserver | null = null;
		const cancelPreview = (): void => {
			observedPreviews.delete(node);
			if (observedPreviews.size === 0 && previewFrame !== null) {
				cancelAnimationFrame(previewFrame);
				previewFrame = null;
			}
		};
		const loadPreview = (): void => {
			if (destroyed || version !== previewRequestVersion || current.matches.length === 0 ||
				occurrencePreviews.has(current.docId) || previewLoadsByDocId.has(current.docId)) return;
			observedPreviews.set(node, { result: current, version });
			previewFrame ??= requestAnimationFrame(flushObservedPreviews);
		};

		if (typeof IntersectionObserver === 'undefined') {
			loadPreview();
		} else {
			observer = new IntersectionObserver(
				(entries) => {
					if (entries.at(-1)?.isIntersecting) loadPreview();
					else cancelPreview();
				},
				{ rootMargin: RESULT_PREVIEW_SCROLL_ROOT_MARGIN }
			);
			observer.observe(node);
		}

		return {
			update(next: SearchResult) {
				const changed = next.docId !== current.docId || version !== previewRequestVersion;
				current = next;
				version = previewRequestVersion;
				if (changed) {
					cancelPreview();
					loadPreview();
				}
			},
			destroy() {
				destroyed = true;
				observer?.disconnect();
				cancelPreview();
			}
		};
	};

	const collectHighlightRanges = (snippet: string, assignments: MatchAssignment[]): HighlightRange[] => {
		const eligible = assignments.filter((assignment) => assignment.matchers.length > 0);
		if (eligible.length === 0) return [];

		const tokens = tokenizeWithOffsets(snippet, preserveEnieForHighlight);

		if (tokens.length === 0) return [];

		const ranges: HighlightRange[] = [];
		const overlapsExistingRange = (start: number, end: number): boolean =>
			ranges.some((range) => start < range.end && end > range.start);

		for (const assignment of eligible.filter((entry) => entry.match.kind === 'phrase')) {
			const phraseLength = assignment.matchers.length;
			if (phraseLength === 0 || tokens.length < phraseLength) continue;

			for (let startIndex = 0; startIndex <= tokens.length - phraseLength; startIndex += 1) {
				let matches = true;
				for (let offset = 0; offset < phraseLength; offset += 1) {
					if (!assignment.matchers[offset](tokens[startIndex + offset].norm)) {
						matches = false;
						break;
					}
				}
				if (!matches) continue;

				const start = tokens[startIndex].start;
				const end = tokens[startIndex + phraseLength - 1].end;
				if (overlapsExistingRange(start, end)) continue;
				ranges.push({ start, end, assignment });
			}
		}

		for (const token of tokens) {
			if (overlapsExistingRange(token.start, token.end)) continue;
			const assignment = eligible.find(
				(entry) =>
					(entry.match.kind === 'term' || entry.match.kind === 'proximity') &&
					entry.matchers.some(matches => matches(token.norm))
			);
			if (!assignment) continue;
			ranges.push({ start: token.start, end: token.end, assignment });
		}

		ranges.sort((a, b) => a.start - b.start || a.end - b.end);
		return ranges;
	};

	const renderHighlightedRanges = (snippet: string, ranges: HighlightRange[]): string => {
		if (ranges.length === 0) return escapeHtml(snippet);
		let output = '';
		let cursor = 0;
		for (const range of ranges) {
			output += escapeHtml(snippet.slice(cursor, range.start));
			output += `<mark class="rounded-[4px] px-[2px]" style="${range.assignment.markStyle}">${escapeHtml(
				snippet.slice(range.start, range.end)
			)}</mark>`;
			cursor = range.end;
		}

		if (cursor < snippet.length) {
			output += escapeHtml(snippet.slice(cursor));
		}

		return output;
	};

	const highlightSnippet = (snippet: string, assignments: MatchAssignment[]): string => {
		if (!snippet.trim()) return '';
		return renderHighlightedRanges(snippet, collectHighlightRanges(snippet, assignments));
	};

	const highlightSingleOccurrenceSnippet = (
		snippet: string,
		assignment: MatchAssignment | undefined
	): string => {
		if (!snippet.trim()) return '';
		if (!assignment) return escapeHtml(snippet);

		const ranges = collectHighlightRanges(snippet, [assignment]);
		if (ranges.length === 0) return escapeHtml(snippet);
		if (assignment.match.kind === 'proximity') return renderHighlightedRanges(snippet, ranges);

		const center = snippet.length / 2;
		const selected = ranges.sort(
			(a, b) =>
				Math.abs((a.start + a.end) / 2 - center) -
					Math.abs((b.start + b.end) / 2 - center) ||
				a.start - b.start
		)[0];

		return renderHighlightedRanges(snippet, [selected]);
	};

	const highlightExactOccurrenceSnippet = (
		snippet: string,
		assignment: MatchAssignment | undefined,
		occurrence: SearchMatchOccurrence
	): string => {
		if (!snippet.trim()) return '';
		if (!assignment || !occurrence.highlights?.length) {
			return highlightSingleOccurrenceSnippet(snippet, assignment);
		}

		const ranges = occurrence.highlights
			.map((highlight) => ({
				start: Math.max(0, Math.min(snippet.length, highlight.start)),
				end: Math.max(0, Math.min(snippet.length, highlight.end)),
				assignment
			}))
			.filter((range) => range.end > range.start)
			.sort((a, b) => a.start - b.start || a.end - b.end);

		return ranges.length > 0 ? renderHighlightedRanges(snippet, ranges) : escapeHtml(snippet);
	};

	const occurrencePositionLabel = (occurrence: SearchMatchOccurrence): string => {
		const highlightIndexes = occurrence.highlights?.map((highlight) => highlight.tokenIndex) ?? [];
		const start = Math.min(occurrence.tokenIndex, ...highlightIndexes);
		const end = Math.max(occurrence.tokenEndIndex ?? occurrence.tokenIndex, ...highlightIndexes);
		const total = numberFormatter.format(occurrence.tokenCount);
		const range = start === end ? numberFormatter.format(start) : `${numberFormatter.format(start)}-${numberFormatter.format(end)}`;
		return resultText.occurrencePosition(range, total, start !== end);
	};

	const closeOccurrenceModal = (): void => {
		occurrenceModal = null;
		occurrenceLoading = false;
		occurrenceError = '';
		openingOccurrenceKey = null;
	};

	const occurrenceDetailsKey = (result: SearchResult, assignment: MatchAssignment): string => {
		const filter = assignment.match.poemAuthorFilter;
		return JSON.stringify([
			indexVersion,
			result.workId,
			result.docId,
			assignment.key,
			filter ? [filter.match, [...filter.authorIds].sort()] : null
		]);
	};

	const rememberOccurrenceDetails = (
		key: string,
		details: SearchMatchOccurrences
	): SearchMatchOccurrences => {
		const next = new Map(occurrenceDetailsCache);
		next.set(key, details);
		while (next.size > OCCURRENCE_DETAILS_CACHE_LIMIT) {
			const oldestKey = next.keys().next().value;
			if (!oldestKey) break;
			next.delete(oldestKey);
		}
		occurrenceDetailsCache = next;
		return details;
	};

	const loadOccurrenceDetails = async (
		result: SearchResult,
		assignment: MatchAssignment
	): Promise<SearchMatchOccurrences> => {
		const key = occurrenceDetailsKey(result, assignment);
		const cached = occurrenceDetailsCache.get(key);
		if (cached) return cached;

		const existing = occurrenceDetailsLoads.get(key);
		if (existing) return existing;
		const requestVersion = occurrenceDetailsVersion;

		const pending = postJson<SearchMatchOccurrences>('/api/texoro/occurrences', {
			docId: result.docId,
			workId: result.workId,
			publicId: result.publicId,
			match: assignment.match,
			options: {
				maxItems: OCCURRENCE_MODAL_MAX_ITEMS,
				snippetRadius: 115,
				snippetMode: 'lines',
				lineContext: 3
			}
		});

		const nextLoads = new Map(occurrenceDetailsLoads);
		nextLoads.set(key, pending);
		occurrenceDetailsLoads = nextLoads;

		try {
			const details = await pending;
			return requestVersion === occurrenceDetailsVersion ? rememberOccurrenceDetails(key, details) : details;
		} finally {
			if (occurrenceDetailsLoads.get(key) === pending) {
				const remainingLoads = new Map(occurrenceDetailsLoads);
				remainingLoads.delete(key);
				occurrenceDetailsLoads = remainingLoads;
			}
		}
	};

	const prefetchOccurrenceDetails = (result: SearchResult, assignment: MatchAssignment): void => {
		void loadOccurrenceDetails(result, assignment).catch(() => {
			// La interacción real mostrará el error si sigue ocurriendo.
		});
	};

	const openOccurrenceModal = async (
		result: SearchResult,
		assignment: MatchAssignment,
		opener: HTMLElement
	): Promise<void> => {
		occurrenceModalOpener = opener;
		const key = occurrenceDetailsKey(result, assignment);
		const requestVersion = occurrenceDetailsVersion;
		const cached = occurrenceDetailsCache.get(key) ?? null;
		occurrenceError = '';
		occurrenceLoading = false;
		if (cached) {
			openingOccurrenceKey = null;
			occurrenceModal = {
				result,
				assignment,
				details: cached
			};
			return;
		}

		openingOccurrenceKey = key;
		try {
			const details = await loadOccurrenceDetails(result, assignment);
			if (requestVersion !== occurrenceDetailsVersion || openingOccurrenceKey !== key) return;
			occurrenceModal = {
				result,
				assignment,
				details
			};
		} catch (cause) {
			if (requestVersion !== occurrenceDetailsVersion || openingOccurrenceKey !== key) return;
			occurrenceModal = {
				result,
				assignment,
				details: null
			};
			occurrenceError =
				requestErrorText(cause, 'No se pudieron cargar las ocurrencias');
		} finally {
			if (requestVersion === occurrenceDetailsVersion && openingOccurrenceKey === key) {
				openingOccurrenceKey = null;
				occurrenceLoading = false;
			}
		}
	};

	const closeInfoModal = (): void => {
		infoModalOpen = false;
	};

	const accessibleDialog = (node: HTMLElement, options: { close: () => void; returnFocus?: HTMLElement | null }) => {
		const { close } = options;
		const previousFocus = options.returnFocus ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
		const focusableElements = (): HTMLElement[] =>
			Array.from(node.querySelectorAll<HTMLElement>(
				'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
			)).filter((element) => element.tabIndex >= 0 && element.getClientRects().length > 0);
		const focusInitial = (): void => {
			(node.querySelector<HTMLElement>('button[aria-label]') ?? focusableElements()[0] ?? node).focus();
		};
		const onKeydown = (event: KeyboardEvent): void => {
			if (event.key === 'Escape') {
				event.preventDefault();
				event.stopImmediatePropagation();
				close();
				return;
			}
			if (event.key !== 'Tab') return;
			const elements = focusableElements();
			const first = elements[0];
			const last = elements.at(-1);
			if (!first || !last) {
				event.preventDefault();
				node.focus();
			} else if (!node.contains(document.activeElement) || document.activeElement === node) {
				event.preventDefault();
				(event.shiftKey ? last : first).focus();
			} else if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		};
		const onFocusin = (event: FocusEvent): void => {
			if (event.target instanceof Node && !node.contains(event.target)) focusInitial();
		};
		let active = true;
		void tick().then(() => { if (active) focusInitial(); });
		document.addEventListener('keydown', onKeydown, true);
		document.addEventListener('focusin', onFocusin);
		return {
			destroy() {
				active = false;
				document.removeEventListener('keydown', onKeydown, true);
				document.removeEventListener('focusin', onFocusin);
				if (previousFocus?.isConnected) previousFocus.focus();
			}
		};
	};

	$effect(() => {
		if (!infoModalOpen && !occurrenceModal) return;
		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = previousOverflow;
		};
	});

	const scrollToResults = async (): Promise<void> => {
		await tick();
		(resultsPaginationRegion ?? resultsRegion)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
	};

	const navigateResultsPage = async (page: number): Promise<void> => {
		const nextPage = Math.min(Math.max(1, page), resultPageCount);
		if (nextPage === resultsPage) return;
		visiblePreviewRequestId += 1;
		resultsPage = nextPage;
		await scrollToResults();
		prefetchResultsPage(nextPage, 'top');
	};

	const syncResultSortUrl = (clearLinkedSearch = false): void => {
		const url = new URL(window.location.href);
		if (clearLinkedSearch && url.searchParams.has('coleccion')) {
			url.searchParams.delete('coleccion');
			url.searchParams.delete('q');
		}
		if (resultSort === 'occurrences' && resultSortDirection === 'desc') {
			url.searchParams.delete('orden');
			url.searchParams.delete('direccion');
		} else {
			url.searchParams.set('orden', resultSort);
			url.searchParams.set('direccion', resultSortDirection);
		}
		replaceState(url, page.state);
	};

	const changeResultSort = (event: Event): void => {
		const nextSort = (event.currentTarget as HTMLSelectElement).value as ResultSort;
		resultSort = nextSort;
		resultSortDirection = nextSort === 'occurrences' ? 'desc' : 'asc';
		visiblePreviewRequestId += 1;
		resultsPage = 1;
		syncResultSortUrl();
		void scrollToResults().then(() => prefetchResultsPage(1, 'all'));
	};

	const toggleResultSortDirection = (): void => {
		resultSortDirection = resultSortDirection === 'asc' ? 'desc' : 'asc';
		visiblePreviewRequestId += 1;
		resultsPage = 1;
		syncResultSortUrl();
		void scrollToResults().then(() => prefetchResultsPage(1, 'all'));
	};

	const cancelExport = (): void => {
		exportController?.abort();
		exportController = null;
		exportError = '';
	};

	const exportCurrentSearch = async (): Promise<void> => {
		if (!lastSubmittedSearch || !searchExecution || isExporting) return;
		exportError = '';
		const controller = new AbortController();
		exportController = controller;
		try {
			const blob = await postBlob(`/api/texoro/export.xlsx?locale=${data.locale}`, {
				query: lastSubmittedSearch.query,
				structuredQuery: lastSubmittedSearch.structuredQuery,
				terms: lastSubmittedSearch.terms,
				filters: lastSubmittedSearch.filters,
				sort: resultSort,
				sortDirection: resultSortDirection
			}, controller.signal);
			if (controller.signal.aborted) return;
			const downloadUrl = URL.createObjectURL(blob);
			const anchor = document.createElement('a');
			const stamp = formatDownloadStamp(new Date());
			anchor.href = downloadUrl;
			anchor.download = `texoro-${t('Resultados').toLocaleLowerCase(data.locale)}-${stamp}.xlsx`;
			document.body.append(anchor);
			anchor.click();
			anchor.remove();
			URL.revokeObjectURL(downloadUrl);
		} catch (cause) {
			if (controller.signal.aborted) return;
			exportError = requestErrorText(cause, 'No se pudo exportar la búsqueda');
		} finally {
			if (exportController === controller) exportController = null;
		}
	};

	$effect(() => {
		const signature = visiblePreviewSignature;
		if (!searchExecution || isSearching || !signature || visibleResults.length === 0) {
			return;
		}
		prefetchResultsPage(resultsPage, 'top');
	});

	$effect(() => {
		if (isSearching || !data.frequencyIndexBaseUrl) return;
		const structuredQuery = buildCurrentStructuredQuery();
		const filters = buildCurrentSearchFilters();
		const terms = [mainQuery, ...additionalTerms.map((term) => term.value).filter((value) => value.trim())];
		if (structuredQuery.main.replace(/[*?\s]/g, '').length < 3 ||
			terms.length > MAX_QUERY_TERMS ||
			terms.some((term) => validateSearchTerm(term, '')) ||
			!canUseFrequencyWorker(structuredQuery, filters)) return;

		const query = buildTechnicalFormula(structuredQuery);
		let cancelled = false;
		const timer = window.setTimeout(() => {
			void initializeFrequencyWorker().then((manifest) => {
				if (cancelled || !manifest || !isCurrentFrequencyIndex(manifest)) return;
				return requestTexoroClientWorker<void>({
					action: 'prime',
					query,
					structuredQuery,
					options: buildSearchFilterOptions(filters),
					prefetchTexts: false
				});
			}).catch((cause) => console.warn('[texoro] frequency prime failed', cause));
		}, TEXORO_PRIME_DEBOUNCE_MS);

		return () => {
			cancelled = true;
			window.clearTimeout(timer);
		};
	});

	$effect(() => {
		additionalMode;
		additionalModeAllButton;
		additionalModeAnyButton;
		additionalModeGlobalAnyButton;
		void updateAdditionalModePill();
	});

	$effect(() => {
		proximityMode;
		proximityModeAllButton;
		proximityModeAnyButton;
		void updateProximityModePill();
	});

	onMount(() => {
		frequencyWorkerInUse = true;
		const collection = page.url.searchParams.get('coleccion');
		if (collection && collectionLabelById.has(collection)) {
			selectedCollectionId = collection;
			mainQuery = page.url.searchParams.get('q')?.trim() ?? '';
			if (mainQuery) void submitSearch();
		}
		const frequencyWarmupTimer = data.frequencyIndexBaseUrl
			? window.setTimeout(() => {
				void initializeFrequencyWorker()
					.then((manifest) => {
						if (manifest && frequencyWorkerInUse && !isSearching) {
							return requestTexoroClientWorker<void>({ action: 'warmup' });
						}
					})
					.catch((cause) => console.warn('[texoro] frequency warmup failed', cause));
			}, 2500)
			: undefined;
		const handleResize = (): void => {
			void updateAdditionalModePill();
			void updateProximityModePill();
		};
		const onDocumentClick = (event: MouseEvent): void => {
			if (!openTextDropdownDocId) return;
			const target = event.target as HTMLElement | null;
			if (!target) {
				closeTextDropdown();
				return;
			}
			if (target.closest('.texoro-textos-dropdown-wrapper')) return;
			if (target.closest('.texoro-textos-dropdown')) return;
			closeTextDropdown();
		};
		const onEscape = (event: KeyboardEvent): void => {
			if (event.key !== 'Escape') return;
			closeTextDropdown();
		};
		window.addEventListener('resize', handleResize);
		document.addEventListener('click', onDocumentClick);
		document.addEventListener('keydown', onEscape);
		void updateAdditionalModePill();
		void updateProximityModePill();
		void loadTexoroStats();
		return () => {
			cancelExport();
			frequencyWorkerInUse = false;
			window.clearTimeout(frequencyWarmupTimer);
			releaseTexoroClientWorker();
			window.removeEventListener('resize', handleResize);
			document.removeEventListener('click', onDocumentClick);
			document.removeEventListener('keydown', onEscape);
		};
	});

	const submitSearch = async (event?: SubmitEvent): Promise<void> => {
		event?.preventDefault();
		if (event && page.url.searchParams.has('coleccion')) syncResultSortUrl(true);
		searchError = '';
		cancelExport();
		searchExecution = null;
		resultsPage = 1;
		isPreparingResults = false;
		submittedTerms = [];
		lastSubmittedSearch = null;
		occurrencePreviews = new Map();
		previewLoadsByDocId = new Map();
		queuedPreviewDocIds = new Set();
		occurrenceDetailsCache = new Map();
		occurrenceDetailsLoads = new Map();
		occurrenceDetailsVersion += 1;
		closeOccurrenceModal();
		closeTextDropdown();
		openingOccurrenceKey = null;
		previewRequestVersion += 1;
		chartCopyPending = { author: false, genre: false };
		const mainValidationError = validateSearchTerm(mainQuery, t('Búsqueda principal'));
		if (mainValidationError) {
			searchError = mainValidationError;
			return;
		}

		let nonEmptyAdvancedTerms = 0;
		for (let index = 0; index < additionalTerms.length; index += 1) {
			const term = additionalTerms[index];
			if (!term.value.trim()) continue;
			nonEmptyAdvancedTerms += 1;
			const validationError = validateSearchTerm(term.value, msg('Término adicional {n}', { n: index + 1 }));
			if (validationError) {
				searchError = validationError;
				return;
			}
		}
		for (let index = 0; index < proximityTerms.length; index += 1) {
			const term = proximityTerms[index];
			if (!term.value.trim()) continue;
			nonEmptyAdvancedTerms += 1;
			const validationError = validateSearchTerm(term.value, msg('Proximidad {n}', { n: index + 1 }));
			if (validationError) {
				searchError = validationError;
				return;
			}
		}

		if (1 + nonEmptyAdvancedTerms > MAX_QUERY_TERMS) {
			searchError = msg('La consulta admite un máximo de {n} términos en total.', { n: MAX_QUERY_TERMS });
			return;
		}

		const structuredQuery = buildCurrentStructuredQuery();
		const query = buildTechnicalFormula(structuredQuery);
		const filters = buildCurrentSearchFilters();
		const requestId = ++searchRequestId;
		visiblePreviewRequestId += 1;
		isSearching = true;
		isPreparingResults = false;
		try {
			const execution = await runSearch(query, structuredQuery, filters);
			if (requestId !== searchRequestId) return;
			searchExecution = execution;
			const terms = describeSubmittedTerms(structuredQuery);
			submittedTerms = terms;
			lastSubmittedSearch = { query, structuredQuery, terms, filters };
			void tick().then(() => {
				if (requestId !== searchRequestId) return;
				prefetchResultsPage(1, 'top');
			});
		} catch (cause) {
			if (requestId !== searchRequestId) return;
			submittedTerms = [];
			lastSubmittedSearch = null;
			searchError = requestErrorText(cause, 'Error ejecutando la búsqueda');
		} finally {
			if (requestId === searchRequestId) {
				isSearching = false;
				isPreparingResults = false;
			}
		}
	};
</script>

<SeoHead title={TEXORO_SEO_TITLE} description={TEXORO_SEO_DESCRIPTION} path="/texoro" />

{#snippet resultMetadataBlock(meta: TexoroWorkMeta, metadataTitle: string)}
	<div
		class="grid min-w-0 max-w-full grid-cols-1 gap-2 font-['Roboto',sans-serif] sm:flex sm:flex-wrap sm:items-start sm:gap-x-4 sm:gap-y-1 md:gap-x-5"
		title={metadataTitle}
	>
		<div class="grid min-w-0 max-w-full content-start">
			<p class="m-0 text-[0.68rem] leading-[1.2] font-semibold uppercase text-text-accent-purple">
				{t(resultAuthorshipLabel(meta))}
			</p>
			<p class="m-0 text-[0.86rem] leading-[1.2] text-text-main" data-i18n-skip>
				{meta.collectionSize && new Set(meta.traditionalAttribution.groups.flatMap((group) => group.members.map((member) => member.authorId))).size > 1 ? t('Varios') : formatCompactAttribution(meta.traditionalAttribution)}
			</p>
		</div>
		{#if meta.inAuthorshipExam}
			<div class="grid min-w-0 max-w-full content-start">
				<p class="m-0 text-[0.68rem] leading-[1.2] font-semibold uppercase text-text-accent-purple">
					Atribución estilométrica
				</p>
				<p class="m-0 text-[0.86rem] leading-[1.2] text-text-main" data-i18n-skip>
					{formatCompactAttribution(meta.stylometryAttribution, 'No analizada')}
				</p>
			</div>
		{/if}
		<div class="grid min-w-0 max-w-full content-start">
			<p class="m-0 text-[0.68rem] leading-[1.2] font-semibold uppercase text-text-accent-purple">Género</p>
			<p class="m-0 text-[0.86rem] leading-[1.2] text-text-main">{t(meta.generalGenre || 'Teatro')}</p>
		</div>
		<div class="grid min-w-0 max-w-full content-start">
			<p class="m-0 text-[0.68rem] leading-[1.2] font-semibold uppercase text-text-accent-purple">
				Subgénero
			</p>
			<p class="m-0 text-[0.86rem] leading-[1.2] text-text-main">
				{genreText(meta.genre.trim() || 'Sin género')}
			</p>
		</div>
		<div class="grid min-w-0 max-w-full content-start">
			<p class="m-0 text-[0.68rem] leading-[1.2] font-semibold uppercase text-text-accent-purple">
				Estado del texto
			</p>
			<p class="m-0 text-[0.86rem] leading-[1.2] text-text-main">
				{t(meta.textState.trim() || 'Sin estado')}
			</p>
		</div>
	</div>
{/snippet}

{#snippet resultTextAccessControl(docId: number, textLinks: TexoroWorkMeta['textLinks'])}
	<div class="texoro-textos-dropdown-wrapper relative w-full max-w-full md:w-auto">
		{#if textLinks.length > 0}
			<button
				type="button"
				class="grid w-full max-w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 rounded-[8px] border border-border-accent-blue bg-white px-[10px] py-2 text-left font-['Roboto',sans-serif] text-[12px] font-normal text-text-main transition-all hover:bg-surface-accent-blue focus:outline-3 focus:outline-brand-blue/15 focus:outline-offset-1 md:w-auto"
				aria-haspopup="true"
				aria-expanded={openTextDropdownDocId === docId ? 'true' : 'false'}
				title="Acceso al texto"
				onclick={(event) => toggleTextDropdown(event, docId)}
			>
				<span class="inline-flex h-[14px] w-[14px] flex-none items-center justify-center text-brand-blue-dark" aria-hidden="true">
					<FolderOpen class="h-[14px] w-[14px] stroke-[2.1]" />
				</span>
				<span class="block overflow-hidden text-ellipsis whitespace-nowrap leading-[1.2] text-[0.82rem]">Acceso al texto</span>
				{#if openTextDropdownDocId === docId}
					<span class="inline-flex h-[13px] w-[13px] items-center justify-center text-text-soft" aria-hidden="true">
						<ChevronDown class="h-[13px] w-[13px] stroke-[2.2]" />
					</span>
				{:else}
					<span class="inline-flex h-[13px] w-[13px] items-center justify-center text-text-soft" aria-hidden="true">
						<ChevronRight class="h-[13px] w-[13px] stroke-[2.2]" />
					</span>
				{/if}
			</button>
			{#if openTextDropdownDocId === docId}
				<div
					class="texoro-textos-dropdown absolute left-0 top-[calc(100%+4px)] z-20 max-h-[min(300px,calc(100vh-24px))] w-full min-w-0 max-w-full overflow-x-hidden overflow-y-auto rounded-[8px] border border-border-accent-blue bg-white p-1.5 font-['Roboto',sans-serif] shadow-[0_10px_28px_rgba(7,36,110,0.16)] md:left-auto md:right-0 md:w-auto md:min-w-[220px] md:max-w-[320px]"
				>
					{#each textLinks as link}
						<a
							href={link.href}
							data-sveltekit-preload-data={link.kind === 'biteso' ? 'off' : undefined}
							class="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2 rounded-[6px] px-2.5 py-[9px] text-[12px] font-normal text-text-main no-underline transition-all hover:bg-surface-accent-blue hover:text-text-main hover:no-underline focus:bg-surface-accent-blue focus:text-text-main focus:no-underline focus:outline-none focus-visible:bg-surface-accent-blue focus-visible:text-text-main focus-visible:no-underline focus-visible:outline-none"
							target="_blank"
							rel="noopener noreferrer"
						>
							<span class="inline-flex h-[14px] w-[14px] flex-none items-center justify-center text-brand-blue-dark" aria-hidden="true">
								{#if link.kind === 'biteso'}
									<BookOpen class="h-[14px] w-[14px] stroke-[2.1]" />
								{:else}
									<ExternalLink class="h-[14px] w-[14px] stroke-[2.1]" />
								{/if}
							</span>
							<span class="block min-w-0 whitespace-normal break-words leading-[1.35]">{link.label}</span>
							<span class="mt-[2px] inline-flex h-3 w-3 flex-none items-center justify-center text-text-soft" aria-hidden="true">
								<ChevronRight class="h-3 w-3 stroke-[2.1]" />
							</span>
						</a>
					{/each}
				</div>
			{/if}
		{:else}
			<span
				class="grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 rounded-[8px] border border-[rgba(91,111,132,0.22)] bg-[#f8f9fb] px-[10px] py-2 text-left font-['Roboto',sans-serif] text-[12px] font-normal text-[rgba(73,90,108,0.62)] opacity-[0.78] md:w-auto"
				aria-disabled="true"
				title="Sin acceso al texto"
			>
				<span class="inline-flex h-[14px] w-[14px] flex-none items-center justify-center text-[rgba(114,130,145,0.75)]" aria-hidden="true">
					<FolderOpen class="h-[14px] w-[14px] stroke-[2.1]" />
				</span>
				<span class="block overflow-hidden text-ellipsis whitespace-nowrap leading-[1.2] text-[0.82rem]">Acceso al texto</span>
				<span class="inline-flex h-[13px] w-[13px] items-center justify-center text-[rgba(114,130,145,0.75)]" aria-hidden="true">
					<ChevronRight class="h-[13px] w-[13px] stroke-[2.2]" />
				</span>
			</span>
		{/if}
	</div>
{/snippet}

{#snippet resultMobileMetadata(meta: TexoroWorkMeta | null | undefined, metadataLine: string, textLinks: TexoroWorkMeta['textLinks'])}
	<div class="texoro-mobile-metadata grid min-w-0 gap-2">
		{#if meta}
			<dl class="m-0 grid min-w-0 grid-cols-[8rem_minmax(0,1fr)] items-baseline gap-x-2.5 gap-y-1 font-['Roboto',sans-serif]">
				<dt class="text-[0.64rem] font-semibold uppercase leading-snug text-text-accent-purple">{t(resultAuthorshipLabel(meta))}</dt>
				<dd class="m-0 min-w-0 break-words text-[0.83rem] leading-snug text-text-main" data-i18n-skip>{meta.collectionSize && new Set(meta.traditionalAttribution.groups.flatMap((group) => group.members.map((member) => member.authorId))).size > 1 ? t('Varios') : formatCompactAttribution(meta.traditionalAttribution)}</dd>
				{#if meta.inAuthorshipExam}
					<dt class="text-[0.64rem] font-semibold uppercase leading-snug text-text-accent-purple">Atribución estilométrica</dt>
					<dd class="m-0 min-w-0 break-words text-[0.83rem] leading-snug text-text-main" data-i18n-skip>{formatCompactAttribution(meta.stylometryAttribution, 'No analizada')}</dd>
				{/if}
			</dl>
			<p class="m-0 flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5 font-['Roboto',sans-serif] text-[0.75rem] leading-snug text-text-soft">
				<span title="Género">{t(meta.generalGenre || 'Teatro')}</span>
				<span aria-hidden="true" class="opacity-40">·</span>
				<span title="Subgénero">{genreText(meta.genre.trim() || 'Sin género')}</span>
				<span aria-hidden="true" class="opacity-40">·</span>
				<span title="Estado del texto">{t(meta.textState.trim() || 'Sin estado')}</span>
			</p>
		{:else}
			<p class="m-0 text-[0.8rem] leading-[1.35] text-text-soft">{metadataLine}</p>
		{/if}
		<div class="flex min-w-0 flex-wrap items-center gap-1.5 border-t border-brand-blue/10 pt-2">
			{#each textLinks as link}
				<a href={link.href} target="_blank" rel="noopener noreferrer"
					data-sveltekit-preload-data={link.kind === 'biteso' ? 'off' : undefined}
					class="inline-flex min-h-8 max-w-full items-center gap-1.5 rounded-md border border-border-accent-blue bg-white px-2 py-1 text-[0.76rem] leading-tight text-brand-blue no-underline hover:bg-surface-accent-blue">
					{#if link.kind === 'biteso'}<BookOpen class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{:else}<ExternalLink class="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{/if}
					<span class="min-w-0 break-words">{link.label}</span>
				</a>
			{:else}
				<span class="text-[0.76rem] text-text-soft">Sin acceso al texto</span>
			{/each}
		</div>
	</div>
{/snippet}

<div class="grid gap-6">
	<Breadcrumbs items={[{ label: 'Inicio', href: '/' }, { label: 'TEXORO' }]} />

	<FeatureHeroSection
		eyebrow=""
		title="TEXORO"
		subtitle="Búsquedas textuales en teatro, prosa y poesía del Siglo de Oro"
		backgroundImage={fondoLogo}
		statsAriaLabel="Indicadores de TEXORO"
		statsLayout="three"
	>
			<div data-i18n-skip>
				{#each texoroIntro as paragraph, index}
					<p class={`${index === 0 ? 'mt-[1.8rem]' : 'mt-[1.25rem]'} mb-0 max-w-[64ch] font-['Lora',serif] text-[1.01rem] leading-[1.62] text-text-main`} dir={data.locale === 'ar' ? 'rtl' : undefined}>{paragraph}</p>
				{/each}
				<div class="mt-[1.25rem] flex items-start gap-3 border-t border-brand-blue/10 pt-4 sm:gap-4" dir={data.locale === 'ar' ? 'rtl' : undefined}>
					<TexoroCofre />
					<p data-cofre-explanation class="m-0 min-w-0 max-w-[64ch] font-['Lora',serif] text-[1.01rem] leading-[1.62] text-text-main">
						{data.locale === 'es' ? 'El ' : ''}<a href="https://doi.org/10.5281/zenodo.23771582" target="_blank" rel="noopener noreferrer" class="font-bold text-brand-blue-dark no-underline hover:underline focus-visible:underline">COFRE del TEXORO</a> {cofreDescription}
					</p>
				</div>
			</div>
		<div class="mt-[1.25rem]">
			<AppButton
				type="button"
				variant="secondary"
				className="!h-[38px] !rounded-[10px] !px-4 !py-1.5 font-['Roboto',sans-serif] text-[0.83rem] font-semibold"
				onclick={() => (infoModalOpen = true)}
			>
				Guía de búsqueda
			</AppButton>
		</div>

		{#snippet stats()}
			<HeroStatCard
				Icon={BookOpen}
				href="/texoro/obras"
				ariaLabel="Ver listado de obras indexadas"
				value={numberFormatter.format(statsPayload?.works ?? corpusStats.texoroWorks)}
				label="Obras indexadas"
				desktopOffset="up"
			/>

			<HeroStatCard
				Icon={Search}
				value={numberFormatter.format(statsPayload?.tokens ?? corpusStats.texoroWords)}
				label="Palabras indexadas"
				desktopOffset="down"
			/>

			<HeroStatCard
				Icon={Feather}
				href="/texoro/autores"
				ariaLabel="Ver listado de autores"
				value={numberFormatter.format(statsPayload?.authors ?? corpusStats.texoroAuthors)}
				label="Autores"
				desktopOffset="up"
			/>
		{/snippet}
	</FeatureHeroSection>

	<section class="rounded-[14px] px-0 py-5 font-['Roboto',sans-serif] md:p-5">
		<h2 class="m-0 font-['Roboto',sans-serif] text-[1.45rem] font-bold text-brand-blue-dark">{t('Buscar en TEXORO')}</h2>
		<p class="mt-2 mb-0 text-[0.98rem] text-text-soft">
			{t('Busca una palabra, frase exacta o patrón con comodines')}
			<InlineCodeHint
				id="texoro-wildcard-asterisk-help"
				symbol="*"
				label={wildcardHelp.asteriskLabel}
				text={wildcardHelp.asterisk}
			/>
			{wildcardConnector}
			<InlineCodeHint
				id="texoro-wildcard-question-help"
				symbol="?"
				label={wildcardHelp.questionLabel}
				text={wildcardHelp.question}
			/>.
			{t('Si escribes varias palabras, se buscan como frase exacta.')}
		</p>

		<form class="mt-5 grid gap-4" onsubmit={submitSearch}>
			<div class="grid gap-4">
				<div class="relative">
					<input
						type="search" dir="auto"
						bind:value={mainQuery}
						aria-label={t('Buscar en TEXORO')}
						placeholder="Ejemplos: amor | amor constante | am*"
						class="h-[46px] w-full appearance-none rounded-[10px] border border-border bg-white py-2 pr-12 pl-11 text-[15px] text-text-main outline-none shadow-none transition focus:border-brand-blue/35 focus:shadow-none focus:outline-none focus-visible:border-brand-blue/35 focus-visible:outline-none"
					/>
					<span class="pointer-events-none absolute inset-y-0 left-3 inline-flex items-center text-text-accent-purple">
						<Search class="h-4.5 w-4.5" />
					</span>
					<button
						type="submit"
						class="absolute inset-y-1.5 right-1.5 inline-flex w-9 items-center justify-center rounded-[8px] border-0 bg-surface-accent-blue text-brand-blue-dark transition hover:bg-border-accent-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue/25 disabled:cursor-not-allowed disabled:opacity-55"
						aria-label={isPreparingResults ? 'Preparando resultados' : isSearching ? 'Buscando' : 'Buscar'}
						title={isPreparingResults ? 'Preparando resultados' : isSearching ? 'Buscando' : 'Buscar'}
						disabled={isSearching || isPreparingResults}
					>
						{#if isSearching || isPreparingResults}
							<LoaderCircle class="h-4 w-4 animate-spin" aria-hidden="true" />
						{:else}
							<CornerDownLeft class="h-4.5 w-4.5" aria-hidden="true" />
						{/if}
					</button>
				</div>
			</div>


			<div class="flex flex-wrap items-center gap-x-6 gap-y-3">
				<div class="flex w-full flex-wrap items-center gap-3 md:w-auto">
					<label for="texoro-main-genre" class="text-[0.88rem] font-semibold text-brand-blue-dark">{t('Género')}</label>
					<select
						id="texoro-main-genre"
						name="texoro-genero-general"
						value={selectedGeneralGenres[0] ?? ''}
						class="h-[42px] w-full rounded-[10px] border border-border bg-white px-3 text-[15px] text-text-main outline-none transition focus:border-brand-blue/35 md:w-52"
						onchange={(event) => {
							const genre = event.currentTarget.value;
							selectedGeneralGenres = genre ? [genre] : [];
						}}
					>
						<option value="">{t('Cualquiera')}</option>
						<option value="Teatro">{t('Teatro')}</option>
						<option value="Prosa">{t('Prosa')}</option>
						<option value="Poesía">{t('Poesía')}</option>
					</select>
				</div>
				<TexoroCollectionSelect locale={data.locale} bind:value={selectedCollectionId} />
			</div>

			<p class="m-0 text-[0.84rem] text-text-soft">
				{t('Para combinar varios términos o buscar cercanías, abre la búsqueda avanzada.')}
			</p>

			<div
				class={`rounded-[10px] border border-border/70 bg-[var(--color-surface-subtle)] transition-[background-color,box-shadow] duration-200 ${
					advancedSearchOpen ? 'overflow-visible shadow-[0_8px_24px_rgba(25,46,80,0.06)]' : 'overflow-hidden'
				}`}
			>
				<button
					type="button"
					class="flex w-full items-center justify-between gap-3 border-0 bg-transparent px-4 py-3 text-left font-['Roboto',sans-serif] text-[0.92rem] font-semibold text-brand-blue-dark transition hover:rounded-[10px] hover:bg-surface-accent-blue"
					aria-expanded={advancedSearchOpen}
					onclick={() => {
						advancedSearchOpen = !advancedSearchOpen;
					}}
				>
					<span>{t('Búsqueda avanzada')}</span>
					<span class={`inline-flex items-center justify-center transition-transform duration-200 ${advancedSearchOpen ? 'rotate-180' : ''}`} aria-hidden="true">
						<ChevronDown class="h-[15px] w-[15px] stroke-[2.2]" />
					</span>
				</button>

				<div
					class={`border-t px-4 transition-[max-height,padding,opacity] duration-300 ease-out ${
						advancedSearchOpen
							? 'max-h-[2200px] overflow-visible border-border-accent-blue py-5 opacity-100'
							: 'max-h-0 border-transparent py-0 opacity-0'
					}`}
				>
					<p class="m-0 text-[0.86rem] leading-[1.5] text-text-soft">
						{t('Añade términos y condiciones de cercanía sin escribir operadores. El límite total es de')} {MAX_QUERY_TERMS}
						{t('condiciones contando la búsqueda principal.')}
					</p>
					<p class="mt-1 mb-0 text-[0.82rem] text-text-soft" aria-live="polite">
						{msg('Filas utilizadas: {used}/{max} · Condiciones activas: {active}', { used: searchRowCount, max: MAX_QUERY_TERMS, active: activeSearchTermCount })}
					</p>

					<div class="mt-5 grid gap-6">
						<div class="grid gap-3">
							<div class="flex flex-wrap items-center justify-between gap-3">
								<div>
									<h3 class="m-0 font-['Roboto',sans-serif] text-[0.98rem] font-semibold text-brand-blue-dark">
										Términos adicionales
									</h3>
									<p class="mt-1 mb-0 text-[0.82rem] text-text-soft">
										Cada término puede ser una palabra, frase o patrón.
									</p>
								</div>
								<div
									role="group"
									aria-label="Modo de combinación de términos adicionales"
									class="relative grid w-full min-w-0 max-w-full grid-cols-1 rounded-[12px] bg-surface-soft p-1 sm:w-auto sm:grid-cols-[auto_auto_auto] sm:rounded-full"
								>
									<span
										class={additionalModePillIndicatorClass}
										style={additionalModePillStyle}
										aria-hidden="true"
									></span>
									<button
										type="button"
										bind:this={additionalModeAllButton}
										aria-pressed={additionalMode === 'all'}
										class={`${modePillButtonClass} ${additionalMode === 'all' ? 'text-brand-blue-dark max-sm:bg-white max-sm:shadow-soft' : 'text-text-soft hover:text-brand-blue-dark'}`}
										onclick={(event) => setAdditionalMode(event, 'all')}
									>
										Principal + adicionales
									</button>
									<button
										type="button"
										bind:this={additionalModeAnyButton}
										aria-pressed={additionalMode === 'any'}
										class={`${modePillButtonClass} ${additionalMode === 'any' ? 'text-brand-blue-dark max-sm:bg-white max-sm:shadow-soft' : 'text-text-soft hover:text-brand-blue-dark'}`}
										onclick={(event) => setAdditionalMode(event, 'any')}
									>
										Principal + algún adicional
									</button>
									<button
										type="button"
										bind:this={additionalModeGlobalAnyButton}
										aria-pressed={additionalMode === 'globalAny'}
										class={`${modePillButtonClass} ${additionalMode === 'globalAny' ? 'text-brand-blue-dark max-sm:bg-white max-sm:shadow-soft' : 'text-text-soft hover:text-brand-blue-dark'}`}
										onclick={(event) => setAdditionalMode(event, 'globalAny')}
									>
										Cualquiera
									</button>
								</div>
							</div>

							{#if additionalTerms.length === 0}
								<button
									type="button"
									class="rounded-[9px] border border-dashed border-border-accent-blue bg-surface px-3 py-2 text-left text-[0.78rem] font-semibold text-text-soft transition hover:bg-surface-accent-blue hover:text-text-main disabled:cursor-not-allowed disabled:opacity-55"
									disabled={searchRowCount >= MAX_QUERY_TERMS}
									onclick={addAdditionalTerm}
								>
									Añadir términos adicionales
								</button>
							{:else}
								{#each additionalTerms as term, index}
									<div class="grid gap-2 rounded-[10px] bg-surface-soft p-2 md:bg-transparent md:p-0 md:grid-cols-[minmax(0,1fr)_auto]">
										<div class="flex items-center justify-between gap-2 md:hidden">
											<span class="font-['Roboto',sans-serif] text-[0.76rem] font-semibold text-text-soft">
												{msg('Término adicional {n}', { n: index + 1 })}
											</span>
											<button
												type="button"
												class="rounded-[8px] border-0 bg-transparent px-2 py-1 text-[0.76rem] font-semibold text-text-soft transition hover:bg-[#fff5f7] hover:text-[#8f1e36]"
												onclick={() => removeAdditionalTerm(term.id)}
											>
												Eliminar
											</button>
										</div>
										<label class="sr-only" for={`additional-query-${term.id}`}>{msg('Término adicional {n}', { n: index + 1 })}</label>
										<input
											id={`additional-query-${term.id}`}
											type="search" dir="auto"
											value={term.value}
											placeholder="Ej: honra | honra constante | desdich?"
											class="h-[42px] rounded-[10px] border border-border bg-white px-3 text-[15px] text-text-main outline-none transition focus:border-brand-blue/35"
											oninput={(event) =>
												updateAdditionalTermValue(term.id, (event.currentTarget as HTMLInputElement).value)}
										/>
										<button
											type="button"
											class="hidden h-[42px] rounded-[10px] border border-border bg-white px-3 text-[0.84rem] font-semibold text-text-soft transition hover:border-[#d7b5bf] hover:bg-[#fff5f7] hover:text-[#8f1e36] md:block"
											onclick={() => removeAdditionalTerm(term.id)}
										>
											Eliminar
										</button>
									</div>
								{/each}

								<div class="grid gap-2">
									<button
										type="button"
										class="rounded-[9px] border border-dashed border-border-accent-blue bg-surface px-3 py-2 text-left text-[0.78rem] font-semibold text-text-soft transition hover:bg-surface-accent-blue hover:text-text-main disabled:cursor-not-allowed disabled:opacity-55"
										disabled={searchRowCount >= MAX_QUERY_TERMS}
										onclick={addAdditionalTerm}
									>
										Añadir términos adicionales
									</button>
								</div>
							{/if}
						</div>

						<div class="grid gap-3 border-t border-border-accent-blue pt-5">
							<div class="flex flex-wrap items-center justify-between gap-3">
								<div>
									<h3 class="m-0 font-['Roboto',sans-serif] text-[0.98rem] font-semibold text-brand-blue-dark">
										Proximidad respecto a la búsqueda principal
									</h3>
									<p class="mt-1 mb-0 text-[0.82rem] text-text-soft">
										Busca términos cercanos a la palabra o frase principal.
									</p>
								</div>
								<div
									role="group"
									aria-label="Modo de combinación de condiciones de proximidad"
									class="relative grid w-full min-w-0 max-w-full grid-cols-1 rounded-[12px] bg-surface-soft p-1 sm:w-auto sm:grid-cols-[auto_auto] sm:rounded-full"
								>
									<span
										class={modePillIndicatorClass}
										style={proximityModePillStyle}
										aria-hidden="true"
									></span>
									<button
										type="button"
										bind:this={proximityModeAllButton}
										aria-pressed={proximityMode === 'all'}
										class={`${modePillButtonClass} ${proximityMode === 'all' ? 'text-brand-blue-dark max-sm:bg-white max-sm:shadow-soft' : 'text-text-soft hover:text-brand-blue-dark'}`}
										onclick={(event) => setProximityMode(event, 'all')}
									>
						{t('Todas junto a la principal')}
									</button>
									<button
										type="button"
										bind:this={proximityModeAnyButton}
										aria-pressed={proximityMode === 'any'}
										class={`${modePillButtonClass} ${proximityMode === 'any' ? 'text-brand-blue-dark max-sm:bg-white max-sm:shadow-soft' : 'text-text-soft hover:text-brand-blue-dark'}`}
										onclick={(event) => setProximityMode(event, 'any')}
									>
										Basta con una
									</button>
								</div>
							</div>

							{#if proximityTerms.length === 0}
								<button
									type="button"
									class="rounded-[9px] border border-dashed border-border-accent-blue bg-surface px-3 py-2 text-left text-[0.78rem] font-semibold text-text-soft transition hover:bg-surface-accent-blue hover:text-text-main disabled:cursor-not-allowed disabled:opacity-55"
									disabled={searchRowCount >= MAX_QUERY_TERMS}
									onclick={addProximityTerm}
								>
									Añadir términos de distancia
								</button>
							{:else}
								{#each proximityTerms as term, index}
									<div class="grid gap-2 rounded-[10px] bg-surface-soft p-2 md:bg-transparent md:p-0 md:grid-cols-[minmax(0,1fr)_112px_150px_auto]">
										<div class="flex items-center justify-between gap-2 md:hidden">
											<span class="font-['Roboto',sans-serif] text-[0.76rem] font-semibold text-text-soft">
												{msg('Proximidad {n}', { n: index + 1 })}
											</span>
											<button
												type="button"
												class="rounded-[8px] border-0 bg-transparent px-2 py-1 text-[0.76rem] font-semibold text-text-soft transition hover:bg-[#fff5f7] hover:text-[#8f1e36]"
												onclick={() => removeProximityTerm(term.id)}
											>
												Eliminar
											</button>
										</div>
										<label class="sr-only" for={`proximity-query-${term.id}`}>Término cercano</label>
										<input
											id={`proximity-query-${term.id}`}
											type="search" dir="auto"
											value={term.value}
											placeholder="Término cercano"
											class="h-[42px] rounded-[10px] border border-border bg-white px-3 text-[15px] text-text-main outline-none transition focus:border-brand-blue/35"
											oninput={(event) =>
												updateProximityTermValue(term.id, (event.currentTarget as HTMLInputElement).value)}
										/>
										<label class="sr-only" for={`proximity-distance-${term.id}`}>Distancia máxima</label>
										<input
											id={`proximity-distance-${term.id}`}
											type="number"
											min="0"
											max="100"
											value={term.distance}
											title="Distancia máxima en palabras intermedias"
											class="h-[42px] rounded-[10px] border border-border bg-white px-3 text-[15px] text-text-main outline-none transition focus:border-brand-blue/35"
											oninput={(event) =>
												updateProximityTermDistance(term.id, Number((event.currentTarget as HTMLInputElement).value))}
										/>
										<label class="sr-only" for={`proximity-order-${term.id}`}>Orden</label>
										<select
											id={`proximity-order-${term.id}`}
											class="h-[42px] rounded-[10px] border border-border bg-white px-3 text-[15px] text-text-main outline-none transition focus:border-brand-blue/35"
											value={term.order}
											onchange={(event) =>
												updateProximityTermOrder(
													term.id,
													(event.currentTarget as HTMLSelectElement).value as SearchProximityOrder
												)}
										>
											<option value="any">Cualquiera</option>
											<option value="after">Después</option>
											<option value="before">Antes</option>
										</select>
										<button
											type="button"
											class="hidden h-[42px] rounded-[10px] border border-border bg-white px-3 text-[0.84rem] font-semibold text-text-soft transition hover:border-[#d7b5bf] hover:bg-[#fff5f7] hover:text-[#8f1e36] md:block"
											onclick={() => removeProximityTerm(term.id)}
										>
											Eliminar
										</button>
									</div>
								{/each}

								<div class="grid gap-2">
									<button
										type="button"
										class="rounded-[9px] border border-dashed border-border-accent-blue bg-surface px-3 py-2 text-left text-[0.78rem] font-semibold text-text-soft transition hover:bg-surface-accent-blue hover:text-text-main disabled:cursor-not-allowed disabled:opacity-55"
										disabled={searchRowCount >= MAX_QUERY_TERMS}
										onclick={addProximityTerm}
									>
										Añadir términos de distancia
									</button>
								</div>
							{/if}
						</div>
					</div>
				</div>
			</div>

			<div
				class={`rounded-[10px] border border-border/70 bg-[var(--color-surface-subtle)] transition-[background-color,box-shadow] duration-200 ${
					filtersOpen ? 'overflow-visible shadow-[0_8px_24px_rgba(25,46,80,0.06)]' : 'overflow-hidden'
				}`}
			>
				<button
					type="button"
					class="flex w-full items-center justify-between gap-3 border-0 bg-transparent px-4 py-3 text-left font-['Roboto',sans-serif] text-[0.92rem] font-semibold text-brand-blue-dark transition hover:rounded-[10px] hover:bg-surface-accent-blue"
					aria-expanded={filtersOpen}
					onclick={() => {
						const nextOpen = !filtersOpen;
						filtersOpen = nextOpen;
						if (nextOpen) void ensureTexoroOptionsLoaded();
					}}
				>
					<span>Filtros</span>
					<span class={`inline-flex items-center justify-center transition-transform duration-200 ${filtersOpen ? 'rotate-180' : ''}`} aria-hidden="true">
						<ChevronDown class="h-[15px] w-[15px] stroke-[2.2]" />
					</span>
				</button>

				<div
					class={`border-t px-4 transition-[max-height,padding,opacity] duration-300 ease-out ${
						filtersOpen
							? 'max-h-[1600px] overflow-visible border-border-accent-blue py-5 opacity-100'
							: 'max-h-0 border-transparent py-0 opacity-0'
					}`}
				>
					<div class="grid gap-6">
						{#if filtersOpen && optionsLoadStatus === 'error'}
							<p role="alert" class="m-0 rounded-[9px] border border-[#f3c0ca] bg-[#fff5f7] px-3 py-2 text-[0.88rem] text-[#8f1e36]">
								{t('No se pudieron cargar las opciones de los filtros.')}
								<button type="button" class="ml-2 underline" onclick={() => void ensureTexoroOptionsLoaded()}>
									{t('Reintentar')}
								</button>
							</p>
						{:else if filtersOpen && optionsLoadStatus === 'loading'}
							<p role="status" class="m-0 text-sm">{t('Cargando filtros…')}</p>
						{/if}
						<div class="grid gap-5 md:grid-cols-2">
							<TokenMultiSelect
								name="texoro-title"
								label="Título"
								placeholder="Escribe y selecciona títulos"
								options={titleOptions}
								preserveOptions
								selectedIds={selectedTitleIds}
								helpText="Selecciona una o varias obras para limitar la búsqueda textual a esos títulos."
								inputClass="js-static-multiselect"
								onIntent={() => {
									void ensureTexoroOptionsLoaded();
								}}
								onChange={(nextIds) => {
									selectedTitleIds = nextIds;
								}}
							/>


							<TokenMultiSelect
								name="texoro-genero"
								label="Subgénero"
								placeholder="Escribe y selecciona subgéneros"
								options={genreOptions}
								selectedIds={selectedGenres}
								helpText="Selecciona uno o varios subgéneros para limitar los resultados."
								inputClass="js-static-multiselect"
								onIntent={() => {
									void ensureTexoroOptionsLoaded();
								}}
								onChange={(nextIds) => {
									selectedGenres = nextIds;
								}}
							/>
						</div>

						<div class="grid gap-5 md:grid-cols-2">
							<div class="flex flex-col gap-4 rounded-[8px] border border-border bg-[var(--color-surface-subtle)] p-4">
								<TokenMultiSelect
									name="texoro-traditional-attribution"
									label="Atribución tradicional"
									placeholder="Escribe y selecciona autores"
									options={traditionalAuthorOptions}
									preserveOptions
									selectedIds={selectedTradAuthors}
									helpText="Autores propuestos por la tradición filológica. En poesía, busca solo en los poemas de los autores seleccionados dentro de cada colección."
									inputClass="js-author-multiselect"
									onIntent={() => {
										void ensureTexoroOptionsLoaded();
									}}
									onChange={(nextIds) => {
										selectedTradAuthors = nextIds;
									}}
								/>

								<MatchToggle
									name="texoro-trad-match"
									value={tradMatch}
									helpText="OR admite cualquiera de los autores seleccionados. AND exige que todos figuren en una misma atribución."
									onChange={(next) => {
										tradMatch = next;
									}}
								/>
							</div>

							<div class="flex flex-col gap-4 rounded-[8px] border border-border bg-[var(--color-surface-subtle)] p-4">
								<TokenMultiSelect
									name="texoro-stylometry-attribution"
									label="Atribución estilométrica"
									placeholder="Escribe y selecciona autores"
									options={authorOptions}
									preserveOptions
									selectedIds={selectedEstoAuthors}
									helpText="Autores sugeridos por el análisis estilométrico."
									inputClass="js-author-multiselect"
									onIntent={() => {
										void ensureTexoroOptionsLoaded();
									}}
									onChange={(nextIds) => {
										selectedEstoAuthors = nextIds;
									}}
								/>

								<MatchToggle
									name="texoro-esto-match"
									value={estoMatch}
									helpText="OR admite cualquiera de los autores seleccionados. AND exige que todos figuren en una misma atribución."
									onChange={(next) => {
										estoMatch = next;
									}}
								/>
							</div>
						</div>

						<TokenMultiSelect
							name="texoro-text-state"
							label="Estado del texto"
							placeholder="Escribe y selecciona estados"
							options={stateOptions}
							selectedIds={selectedStates}
							helpText="Limita los resultados al estado del texto utilizado en TEXORO."
							inputClass="js-static-multiselect"
							onIntent={() => {
								void ensureTexoroOptionsLoaded();
							}}
							onChange={(nextIds) => {
								selectedStates = nextIds;
							}}
						/>
					</div>
				</div>
			</div>

			{#if interpretedQuery}
				<div class="rounded-[10px] bg-surface-soft px-4 py-3">
					<p class="m-0 font-['Roboto',sans-serif] text-[0.84rem] font-semibold text-brand-blue-dark">{t('Consulta interpretada')}</p>
					<p class="mt-1 mb-0 text-[0.9rem] leading-[1.75] text-text-main">
						{#each interpretedQuery.summaryParts as part}
							{#if part.kind === 'term'}
								<span data-i18n-skip dir="auto" class={interpretedQueryTermClass} title={part.value}>{part.value}</span>
							{:else}
								<span data-i18n-skip>{part.value}</span>
							{/if}
						{/each}
					</p>
				</div>
			{/if}

			<div class="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:justify-end">
				<AppButton
					href="/texoro"
					variant="secondary"
					className="!h-[40px] !min-w-0 !w-full !rounded-[10px] !border-transparent !px-3 !py-2 font-['Roboto',sans-serif] text-[0.86rem] font-semibold tracking-[0.02em] shadow-none sm:!min-w-[136px] sm:!w-auto sm:!px-5 sm:text-[0.9rem]"
					onclick={(event) => {
						event.preventDefault();
						resetSearchControls();
					}}
				>
					Limpiar campos
				</AppButton>
				<AppButton
					type="submit"
					variant="primary"
					disabled={isSearching || isPreparingResults}
					className="!h-[40px] !min-w-0 !w-full gap-2 !rounded-[10px] !px-3 !py-2 font-['Roboto',sans-serif] text-[0.86rem] font-semibold tracking-[0.02em] sm:!min-w-[136px] sm:!w-auto sm:!px-5 sm:text-[0.9rem]"
				>
					{#if isSearching || isPreparingResults}
						<LoaderCircle class="h-4.5 w-4.5 animate-spin" />
						{t('Buscando')}...
					{:else}
						Buscar
					{/if}
				</AppButton>
			</div>
		</form>

		{#if searchError}
			<p class="mt-3 mb-0 rounded-[9px] border border-[#f3c0ca] bg-[#fff5f7] px-3 py-2 text-[0.92rem] text-[#8f1e36]">{t(searchError)}</p>
		{/if}

		{#if (isSearching || isPreparingResults) && !searchExecution}
			<div
				id="texoro-resultados"
				bind:this={resultsRegion}
				class="mt-14 flex scroll-mt-6 items-center gap-3 rounded-[12px] border border-border-accent-blue bg-white px-4 py-5 text-brand-blue-dark shadow-[0_6px_16px_rgba(25,46,80,0.07)]"
				aria-live="polite"
				aria-busy="true"
			>
				<LoaderCircle class="h-5 w-5 animate-spin" aria-hidden="true" />
				<p class="m-0 font-['Roboto',sans-serif] text-[0.95rem] font-semibold">
					{isPreparingResults ? t('Preparando resultados y contextos...') : t('Buscando en TEXORO...')}
				</p>
			</div>
		{/if}

		{#if searchExecution}
			<div
				id="texoro-resultados"
				bind:this={resultsRegion}
				class="mt-14 grid scroll-mt-6 gap-4"
				aria-live="polite"
			>
				<div class="flex flex-wrap items-center justify-between gap-3 max-md:flex-col max-md:justify-center max-md:text-center">
					<div class="max-md:w-full">
						<h2 class="m-0 font-['Roboto',sans-serif] text-[1.45rem] font-bold text-brand-blue-dark">
							Resultados de búsqueda
						</h2>
					</div>
					<AppButton
						type="button"
						variant="secondary"
						disabled={isExporting || isPreparingResults || !lastSubmittedSearch || filteredResults.length === 0}
						className="!h-[40px] !rounded-[10px] !px-4 !py-2 font-['Roboto',sans-serif] text-[0.88rem] font-semibold max-md:!mx-auto"
						title="Exportar resultados filtrados"
						onclick={() => {
							void exportCurrentSearch();
						}}
					>
						{#if isExporting}
							<LoaderCircle class="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
							{t('Exportando...')}
						{:else}
							<Download class="mr-2 h-4 w-4" aria-hidden="true" />
							{t('Exportar resultados')}
						{/if}
					</AppButton>
				</div>

				{#if exportError}
					<p class="m-0 rounded-[9px] border border-[#f3c0ca] bg-[#fff5f7] px-3 py-2 text-[0.92rem] text-[#8f1e36]">{t(exportError)}</p>
				{/if}

				<div class="grid gap-3 text-center md:grid-cols-2">
					<div class="rounded-[12px] bg-surface-soft px-4 py-5">
						<p class="m-0 font-['Roboto',sans-serif] text-[2.4rem] leading-none font-bold text-brand-blue-dark">
							{numberFormatter.format(filteredTotalOccurrences)}
						</p>
						<p class="mt-2 mb-0 text-[0.9rem] font-semibold tracking-[0.03em] text-text-soft uppercase">
							{t('Ocurrencias')}
						</p>
					</div>
					<div class="rounded-[12px] bg-surface-soft px-4 py-5">
						<p class="m-0 font-['Roboto',sans-serif] text-[2.4rem] leading-none font-bold text-brand-blue-dark">
							{numberFormatter.format(filteredTextsWithOccurrences)}
						</p>
						<p class="mt-2 mb-0 text-[0.9rem] font-semibold tracking-[0.03em] text-text-soft uppercase">
							{t('Textos con ocurrencias')}
						</p>
					</div>
				</div>

				{#if submittedHasActiveFilters}
					<p class="m-0 rounded-[9px] border border-border-accent-blue bg-surface px-3 py-2 text-[0.84rem] text-text-soft">
						Los resultados están recalculados sobre el subconjunto filtrado.
					</p>
				{/if}

				{#if searchExecution.parsed.warnings.length > 0}
					<p data-i18n-skip class="m-0 rounded-[9px] border border-border bg-surface px-3 py-2 text-[0.88rem] text-text-soft">
						{searchExecution.parsed.warnings.map((warning) => {
							const prefix = 'No se pudo interpretar: ';
							if (warning.startsWith(prefix)) return msg('No se pudo interpretar: {term}', { term: warning.slice(prefix.length) });
							if (warning === 'No hay terminos validos tras normalizacion') return t('No hay términos válidos tras la normalización.');
							if (warning === 'La proximidad necesita un termino anterior') return t('La proximidad necesita un término anterior.');
							return t(warning);
						}).join(' · ')}
					</p>
				{/if}

				{#if SHOW_AUTOMATIC_CHARTS && liveCharts}
					<div class="grid gap-3 rounded-[12px] border border-border-accent-blue bg-white p-3">
						<div class="flex flex-wrap items-start justify-between gap-3">
							<div>
								<h3 class="m-0 font-['Roboto',sans-serif] text-[1rem] font-semibold text-brand-blue-dark">
									Distribución general de ocurrencias
								</h3>
								<p class="mt-1 mb-0 text-[0.78rem] text-text-soft">
									{t(queryLabelNoun)}:
									<span data-i18n-skip class="font-['Roboto',sans-serif] font-semibold text-brand-blue">{queryTermsLabel}</span>
								</p>
							</div>
							<ChartModeToggle value={chartMode} onchange={(value) => (chartMode = value)} />
						</div>

						<div class="grid gap-3 md:grid-cols-2">
							<article class="rounded-[11px] border border-border-accent-blue bg-white px-4 py-3 shadow-[0_6px_16px_rgba(25,46,80,0.07)]">
								<div>
									<h3 class="m-0 font-['Roboto',sans-serif] text-[1rem] font-semibold text-brand-blue-dark">
										{t(chartTitles.author)}
									</h3>
								</div>

								{#if liveCharts.author.rows.length === 0}
									<p class="mt-2 mb-0 text-[0.88rem] text-text-soft">{t(chartEmptyMessages.author)}</p>
								{:else}
									<TexoroLiveChart
										bind:this={authorChartRef}
										className="mt-3"
										mode={chartMode}
										rows={liveCharts.author.rows}
										total={liveCharts.author.total}
										height={chartMode === 'bars' ? 334 : 354}
									/>
								{/if}

								<div class="mt-2 flex justify-end">
									<AppButton
										type="button"
										variant="ghost"
										className="!h-[29px] !min-w-[108px] !rounded-[7px] !px-2 !py-0 font-['Roboto',sans-serif] text-[0.71rem] font-semibold"
										disabled={chartCopyPending.author || liveCharts.author.rows.length === 0}
										onclick={() => downloadChartPng('author', liveCharts.author)}
									>
										{chartCopyPending.author ? t('Generando...') : t('Descargar PNG')}
									</AppButton>
								</div>
							</article>

							<article class="rounded-[11px] border border-border-accent-blue bg-white px-4 py-3 shadow-[0_6px_16px_rgba(25,46,80,0.07)]">
								<div>
									<h3 class="m-0 font-['Roboto',sans-serif] text-[1rem] font-semibold text-brand-blue-dark">
										{t(chartTitles.genre)}
									</h3>
								</div>

								{#if liveCharts.genre.rows.length === 0}
									<p class="mt-2 mb-0 text-[0.88rem] text-text-soft">{t(chartEmptyMessages.genre)}</p>
								{:else}
									<TexoroLiveChart
										bind:this={genreChartRef}
										className="mt-3"
										mode={chartMode}
										rows={liveCharts.genre.rows}
										total={liveCharts.genre.total}
										height={chartMode === 'bars' ? 334 : 354}
									/>
								{/if}

								<div class="mt-2 flex justify-end">
									<AppButton
										type="button"
										variant="ghost"
										className="!h-[29px] !min-w-[108px] !rounded-[7px] !px-2 !py-0 font-['Roboto',sans-serif] text-[0.71rem] font-semibold"
										disabled={chartCopyPending.genre || liveCharts.genre.rows.length === 0}
										onclick={() => downloadChartPng('genre', liveCharts.genre)}
									>
										{chartCopyPending.genre ? t('Generando...') : t('Descargar PNG')}
									</AppButton>
								</div>
							</article>
						</div>
					</div>
				{/if}

				{#if SHOW_AUTOMATIC_CHARTS && multiTermComparison}
					<div class="grid gap-3 rounded-[12px] border border-border-accent-blue bg-surface p-3">
						<div class="flex flex-wrap items-start justify-between gap-3">
							<div>
								<h3 class="m-0 font-['Roboto',sans-serif] text-[1rem] font-semibold text-brand-blue-dark">
									Comparativa por términos
								</h3>
								<p class="mt-1 mb-0 text-[0.78rem] text-text-soft">
									{t(queryLabelNoun)}:
									<span data-i18n-skip class="font-['Roboto',sans-serif] font-semibold text-brand-blue">{queryTermsLabel}</span>
								</p>
								<p class="mt-1 mb-0 text-[0.78rem] text-text-accent-purple">Métrica activa: {t(comparisonMetricLabel)}</p>
								{#if comparisonTermsOverflow}
									<p class="mt-1 mb-0 text-[0.74rem] text-text-soft">Se muestran los primeros 6 términos de la consulta.</p>
								{/if}
							</div>
							<ComparisonMetricToggle
								value={comparisonMetric}
								onchange={(value) => (comparisonMetric = value)}
							/>
						</div>

						<div class="grid gap-3 md:grid-cols-2">
							<article class="rounded-[11px] border border-border-accent-blue bg-white px-4 py-3 shadow-[0_6px_16px_rgba(25,46,80,0.07)]">
								<h4 class="m-0 font-['Roboto',sans-serif] text-[0.92rem] font-semibold text-brand-blue-dark">
									Uso de términos por autor
								</h4>
								{#if multiTermComparison.author.rows.length === 0}
									<p class="mt-2 mb-0 text-[0.88rem] text-text-soft">
										No hay datos suficientes de autoría para comparar términos.
									</p>
								{:else}
									<TexoroComparisonChart
										className="mt-2"
										metric={comparisonMetric}
										series={multiTermComparison.author.series}
										rows={multiTermComparison.author.rows}
										height={362}
									/>
								{/if}
							</article>

							<article class="rounded-[11px] border border-border-accent-blue bg-white px-4 py-3 shadow-[0_6px_16px_rgba(25,46,80,0.07)]">
								<h4 class="m-0 font-['Roboto',sans-serif] text-[0.92rem] font-semibold text-brand-blue-dark">
									Uso de términos por género
								</h4>
								{#if multiTermComparison.genre.rows.length === 0}
									<p class="mt-2 mb-0 text-[0.88rem] text-text-soft">
										No hay datos suficientes de género para comparar términos.
									</p>
								{:else}
									<TexoroComparisonChart
										className="mt-2"
										metric={comparisonMetric}
										series={multiTermComparison.genre.series}
										rows={multiTermComparison.genre.rows}
										height={362}
									/>
								{/if}
							</article>
						</div>
					</div>
				{/if}

				{#if filteredResults.length === 0}
					<p class="m-0 text-[0.96rem] text-text-soft">
						{submittedHasActiveFilters
							? t('No se encontraron coincidencias con los filtros aplicados.')
							: t('No se encontraron coincidencias.')}
					</p>
				{:else}
					<div
						bind:this={resultsPaginationRegion}
						class="flex scroll-mt-24 flex-wrap items-center justify-between gap-3 max-md:flex-col max-md:justify-center max-md:gap-2 max-md:text-center"
					>
						<p class="m-0 font-['Roboto',sans-serif] text-[0.88rem] font-normal text-text-main max-md:w-full">
							{filteredResults.length === 1 ? resultText.singleResult(numberFormatter.format(1)) : resultText.count(
								resultPageStart === resultPageEnd ? numberFormatter.format(resultPageStart) : `${numberFormatter.format(resultPageStart)}–${numberFormatter.format(resultPageEnd)}`,
								numberFormatter.format(filteredResults.length)
							)}
						</p>
						<div class="flex flex-wrap items-center justify-center gap-3 max-md:w-full">
							<div class="flex items-center gap-2 font-['Roboto',sans-serif] text-[0.84rem] text-text-main max-sm:grid max-sm:w-full max-sm:gap-1.5">
								<span id="texoro-result-sort-label" class="font-semibold whitespace-nowrap max-sm:text-center">{t('Ordenar por')}</span>
								<span class="inline-flex h-9 overflow-hidden rounded-[9px] border border-border bg-white shadow-[0_2px_7px_rgba(25,46,80,0.05)] focus-within:border-brand-blue/35 focus-within:shadow-[0_0_0_3px_rgba(13,63,145,0.1)] max-sm:w-full">
									<select
										id="texoro-result-sort"
										aria-labelledby="texoro-result-sort-label"
										class="min-w-0 max-w-[15rem] border-0 bg-transparent px-3 text-[0.84rem] text-text-main focus:outline-none max-sm:flex-1 max-sm:max-w-none"
										value={resultSort}
										onchange={changeResultSort}
									>
										{#each ['occurrences', 'title', 'traditional', 'stylometry', 'generalGenre', 'genre', 'state'] as sortOption}
											<option value={sortOption}>{t(resultSortLabel(sortOption as ResultSort))}</option>
										{/each}
									</select>
									<button
										type="button"
										class="inline-flex min-w-[7.8rem] cursor-pointer items-center justify-center gap-1.5 border-0 border-l border-border bg-surface-soft px-2.5 text-[0.79rem] font-semibold whitespace-nowrap text-brand-blue-dark transition hover:bg-surface-accent-blue focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-blue max-sm:min-w-[7rem] max-sm:px-2"
										title={`${t('Invertir orden. Orden actual:')} ${t(resultSortDirectionLabel(resultSort, resultSortDirection))}`}
										aria-label={`${t('Invertir orden. Orden actual:')} ${t(resultSortDirectionLabel(resultSort, resultSortDirection))}`}
										onclick={toggleResultSortDirection}
									>
										{#if resultSort === 'occurrences'}
											{#if resultSortDirection === 'desc'}
												<ArrowDownWideNarrow class="h-4 w-4" aria-hidden="true" />
											{:else}
												<ArrowUpNarrowWide class="h-4 w-4" aria-hidden="true" />
											{/if}
										{:else if resultSortDirection === 'asc'}
											<ArrowDownAZ class="h-4 w-4" aria-hidden="true" />
										{:else}
											<ArrowDownZA class="h-4 w-4" aria-hidden="true" />
										{/if}
										<span>{t(resultSortDirectionLabel(resultSort, resultSortDirection))}</span>
									</button>
								</span>
							</div>
							{#if resultPageCount > 1}
								<div class="flex items-center justify-center gap-2">
									<AppButton
									type="button"
									variant="secondary"
									disabled={resultsPage <= 1}
									className="!h-9 !w-9 !rounded-full !border-transparent !bg-transparent !p-0 !text-brand-blue-dark shadow-none hover:!bg-surface-soft"
									title="Página anterior"
									onfocus={() => prefetchAdjacentPage(resultsPage - 1)}
									onpointerenter={() => prefetchAdjacentPage(resultsPage - 1)}
									onclick={() => {
										void navigateResultsPage(resultsPage - 1);
									}}
								>
									<ChevronLeft class="h-5 w-5" aria-hidden="true" />
									<span class="sr-only">{t('Página anterior')}</span>
									</AppButton>
									<span class="font-['Roboto',sans-serif] text-[0.86rem] font-normal text-text-main">
										{resultText.page(numberFormatter.format(resultsPage), numberFormatter.format(resultPageCount))}
									</span>
									<AppButton
									type="button"
									variant="secondary"
									disabled={resultsPage >= resultPageCount}
									className="!h-9 !w-9 !rounded-full !border-transparent !bg-transparent !p-0 !text-brand-blue-dark shadow-none hover:!bg-surface-soft"
									title="Página siguiente"
									onfocus={() => prefetchAdjacentPage(resultsPage + 1)}
									onpointerenter={() => prefetchAdjacentPage(resultsPage + 1)}
									onclick={() => {
										void navigateResultsPage(resultsPage + 1);
									}}
								>
									<ChevronRight class="h-5 w-5" aria-hidden="true" />
									<span class="sr-only">{t('Página siguiente')}</span>
									</AppButton>
								</div>
							{/if}
						</div>
					</div>
					<ul class="m-0 grid min-w-0 w-full max-w-full list-none gap-3 p-0">
						{#each visibleResults as result, resultIndex (result.docId)}
							{@const assignments = buildMatchAssignments(result.matches)}
							{@const resultOccurrences = sumResultOccurrences(result)}
							{@const preview = occurrencePreviews.get(result.docId)}
							{@const metadataLine = resultMetadataLine(result)}
							{@const textLinks = resultTextLinks(result)}
							<li
								class="overflow-hidden rounded-[11px] bg-white shadow-[0_6px_16px_rgba(25,46,80,0.07)]"
								data-texoro-result-index={resultIndex}
								use:observeResultRow={result}
							>
								<div class="grid gap-3 bg-surface-soft px-4 py-3">
									<div class="grid min-w-0 gap-2 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
										<h3 class="m-0 min-w-0 font-['Roboto',sans-serif] text-[1.03rem] leading-[1.25] font-semibold text-brand-blue-dark">
											{#if result.meta}
												<a
													href={`/obras/${result.meta.slug}`}
													target="_blank"
													rel="noopener noreferrer"
													class="inline whitespace-normal break-words text-brand-blue no-underline hover:text-brand-blue-dark"
													title={formatDisplayWorkTitle(result.meta.title)}
													data-i18n-skip
												>{formatDisplayWorkTitle(result.meta.title)}</a>
											{:else}
												{t('Obra sin metadatos')}
											{/if}
										</h3>
										<div class="flex min-w-0 max-w-full flex-wrap items-center gap-2 md:justify-self-end">
											<div class="hidden min-w-0 max-w-full md:block">
												{@render resultTextAccessControl(result.docId, textLinks)}
											</div>
											<span class="w-fit max-w-full rounded-full bg-surface-accent-blue px-2.5 py-1 text-center font-['Roboto',sans-serif] text-[0.8rem] font-semibold whitespace-normal text-brand-blue-dark">
												{occurrenceCountLabel(resultOccurrences)}
											</span>
										</div>
									</div>
									<div class="md:hidden">
										{@render resultMobileMetadata(result.meta, metadataLine, textLinks)}
									</div>

									<div class="hidden md:block">
										{#if result.meta}
											{@render resultMetadataBlock(result.meta, metadataLine)}
										{:else}
											<p class="m-0 text-[0.86rem] leading-[1.35] text-text-soft">{metadataLine}</p>
										{/if}
									</div>
								</div>

								<div class="px-4 py-3">
									{#if preview?.error}
										<p class="mt-3 mb-0 rounded-[9px] border border-[#f3c0ca] bg-[#fff5f7] px-3 py-2 text-[0.88rem] text-[#8f1e36]">
											{t(preview.error)}
											<button type="button" class="ml-2 underline" disabled={previewLoadsByDocId.has(result.docId)}
												onclick={() => void prefetchResultPreviews([result], true)}>{t('Reintentar')}</button>
										</p>
									{:else if preview?.items.length}
										<ol class="mt-3 m-0 list-none p-0 text-[0.95rem] leading-[1.55] text-text-main">
											{#each preview.items as item, index}
												{@const itemAssignment = assignments.find((assignment) => assignment.key === item.assignmentKey)}
												{@const itemPosition = occurrencePositionLabel(item)}
												<li class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 border-t border-brand-blue/15 py-3 first:border-t-0 first:pt-0 last:pb-0">
													<span class="font-['Roboto',sans-serif] text-[0.82rem] font-bold text-text-accent-purple">
														<bdi dir="ltr">#{numberFormatter.format(index + 1)}</bdi>
													</span>
													<div class="grid min-w-0 gap-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-3">
														<span dir="auto" class="texoro-occurrence-snippet block min-w-0" data-i18n-skip>
															{@html highlightExactOccurrenceSnippet(item.centeredSnippet, itemAssignment, item)}
														</span>
														<span class="font-['Roboto',sans-serif] text-[0.76rem] font-medium whitespace-nowrap text-text-accent-purple sm:text-right">
															{itemPosition}
														</span>
													</div>
												</li>
											{/each}
										</ol>
									{:else if preview}
										<p class="mt-3 mb-0 text-[0.9rem] text-text-soft">No hay ocurrencias para mostrar.</p>
									{:else}
										<div class="texoro-preview-reserve mt-3 flex items-center justify-center gap-2 text-[0.84rem] text-text-soft" role="status">
											<LoaderCircle class="h-4 w-4 animate-spin" aria-hidden="true" />
											<span>Cargando fragmentos...</span>
										</div>
									{/if}

									<div class="mt-4 flex flex-wrap gap-1.5">
										{#each assignments as assignment}
											<button
												type="button"
												class="texoro-more-button"
												style="cursor:pointer;"
												disabled={openingOccurrenceKey === occurrenceDetailsKey(result, assignment)}
												aria-busy={openingOccurrenceKey === occurrenceDetailsKey(result, assignment) ? 'true' : undefined}
												onpointerenter={() => prefetchOccurrenceDetails(result, assignment)}
												onpointerdown={() => prefetchOccurrenceDetails(result, assignment)}
												ontouchstart={() => prefetchOccurrenceDetails(result, assignment)}
												onfocus={() => prefetchOccurrenceDetails(result, assignment)}
												onclick={(event) => openOccurrenceModal(result, assignment, event.currentTarget)}
												title={`${t('Ver más ocurrencias de')} ${formatMatchDisplayLabel(assignment.match)}`}
											>
												<span class="texoro-more-button__label">Ver más</span>
												<span
													class="texoro-more-button__term"
													style={assignment.chipStyle}
												>
													{#each matchDisplayParts(assignment.match, { includeProximityMeta: false }) as part}
														<span
															class={part.kind === 'text' ? 'texoro-more-button__term-text' : 'texoro-more-button__meta'}
															dir={part.kind === 'text' ? 'auto' : undefined} data-i18n-skip={part.kind === 'text' || undefined}
														>
															{part.value}
														</span>
													{/each}
												</span>
												<span class="texoro-more-button__count">
													{numberFormatter.format(assignment.match.occurrences)}
												</span>
											</button>
										{/each}
									</div>
								</div>
							</li>
						{/each}
					</ul>
					{#if resultPageCount > 1}
						<div class="flex flex-wrap items-center justify-center gap-2">
							<AppButton
								type="button"
								variant="secondary"
								disabled={resultsPage <= 1}
								className="!h-9 !w-9 !rounded-full !border-transparent !bg-transparent !p-0 !text-brand-blue-dark shadow-none hover:!bg-surface-soft"
								title="Página anterior"
								onfocus={() => prefetchAdjacentPage(resultsPage - 1)}
								onpointerenter={() => prefetchAdjacentPage(resultsPage - 1)}
								onclick={() => {
									void navigateResultsPage(resultsPage - 1);
								}}
							>
								<ChevronLeft class="h-5 w-5" aria-hidden="true" />
								<span class="sr-only">Página anterior</span>
							</AppButton>
							<span class="font-['Roboto',sans-serif] text-[0.86rem] font-normal text-text-main">
								{resultText.page(numberFormatter.format(resultsPage), numberFormatter.format(resultPageCount))}
							</span>
							<AppButton
								type="button"
								variant="secondary"
								disabled={resultsPage >= resultPageCount}
								className="!h-9 !w-9 !rounded-full !border-transparent !bg-transparent !p-0 !text-brand-blue-dark shadow-none hover:!bg-surface-soft"
								title="Página siguiente"
								onfocus={() => prefetchAdjacentPage(resultsPage + 1)}
								onpointerenter={() => prefetchAdjacentPage(resultsPage + 1)}
								onclick={() => {
									void navigateResultsPage(resultsPage + 1);
								}}
							>
								<ChevronRight class="h-5 w-5" aria-hidden="true" />
								<span class="sr-only">Página siguiente</span>
							</AppButton>
						</div>
					{/if}
				{/if}
			</div>
		{/if}
	</section>
</div>

{#if occurrenceModal}
	{@const occurrenceTextLinks = resultTextLinks(occurrenceModal.result)}
	<div class="fixed inset-0 z-40 flex items-center justify-center bg-black/45 px-3 py-4">
		<button
			type="button"
			class="absolute inset-0 h-full w-full cursor-default border-0 bg-transparent p-0"
			aria-label="Cerrar modal"
			tabindex="-1"
			onclick={closeOccurrenceModal}
		></button>
		<div
			class="relative grid max-h-[88vh] w-full max-w-[880px] grid-rows-[auto_minmax(0,1fr)] overflow-visible rounded-[12px] bg-white shadow-[0_16px_40px_rgba(4,24,56,0.33)]"
			role="dialog"
			aria-modal="true"
			aria-label={`${t('Ocurrencias de')} ${formatMatchDisplayLabel(occurrenceModal.assignment.match)}`}
			use:accessibleDialog={{ close: closeOccurrenceModal, returnFocus: occurrenceModalOpener }}
			tabindex="-1"
		>
			<div class="relative z-10 grid gap-3 rounded-t-[12px] bg-surface-soft px-4 py-3 sm:gap-4">
				<div class="min-w-0 pr-11">
					<div class="min-w-0">
						<h3 class="m-0 min-w-0 font-['Roboto',sans-serif] text-[1.08rem] leading-[1.25] font-semibold text-brand-blue-dark">
							{#if occurrenceModal.result.meta}
								<a
									href={`/obras/${occurrenceModal.result.meta.slug}`}
									target="_blank"
									rel="noopener noreferrer"
									class="inline whitespace-normal break-words text-brand-blue no-underline hover:text-brand-blue-dark"
									title={formatDisplayWorkTitle(occurrenceModal.result.meta.title)}
									data-i18n-skip
								>
									{formatDisplayWorkTitle(occurrenceModal.result.meta.title)}
								</a>
							{:else}
								Obra sin metadatos
							{/if}
						</h3>
					</div>
				</div>
				<button
					type="button"
					class="absolute top-2.5 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full border-0 bg-transparent text-brand-blue-dark transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue/25"
					aria-label="Cerrar modal"
					onclick={closeOccurrenceModal}
				>
					<X class="h-4 w-4" aria-hidden="true" />
				</button>
				<div class="flex min-w-0 max-w-full flex-wrap items-center gap-2">
					{#if occurrenceModal.details}
						<span class="w-fit shrink-0 rounded-full bg-surface-accent-blue px-2.5 py-1 font-['Roboto',sans-serif] text-[0.8rem] font-semibold whitespace-nowrap text-brand-blue-dark">
							{occurrenceCountLabel(occurrenceModal.details.count)}
						</span>
					{/if}
					<span
						class="inline-flex max-w-full items-center gap-1 overflow-hidden rounded-full px-2.5 py-1 font-['Roboto',sans-serif] text-[0.82rem] font-semibold whitespace-nowrap"
						style={occurrenceModal.assignment.chipStyle}
					>
						{#each matchDisplayParts(occurrenceModal.assignment.match) as part}
							<span
								dir={part.kind === 'text' ? 'auto' : undefined} data-i18n-skip={part.kind === 'text' || undefined}
								class={`${
									part.kind === 'text'
										? 'min-w-0 overflow-hidden text-ellipsis'
										: 'shrink-0 text-[0.72rem] font-bold opacity-75'
								}`}
							>
								{part.value}
							</span>
						{/each}
					</span>
				</div>
				<div class="md:hidden">
					{@render resultMobileMetadata(occurrenceModal.result.meta, resultMetadataLine(occurrenceModal.result), occurrenceTextLinks)}
				</div>
				<div class="hidden md:grid md:grid-cols-[minmax(0,1fr)_auto] md:items-start md:gap-4">
					<div class="min-w-0">
						{#if occurrenceModal.result.meta}
							{@render resultMetadataBlock(occurrenceModal.result.meta, resultMetadataLine(occurrenceModal.result))}
						{:else}
							<p class="m-0 text-[0.86rem] leading-[1.35] text-text-soft">{resultMetadataLine(occurrenceModal.result)}</p>
						{/if}
					</div>
					<div class="min-w-0 justify-self-end">
						{@render resultTextAccessControl(occurrenceModal.result.docId, occurrenceTextLinks)}
					</div>
				</div>
			</div>

			<div class="min-h-0 overflow-auto overscroll-contain rounded-b-[12px] bg-white px-4 pt-3 pb-6">
				{#if occurrenceLoading}
					<p class="m-0 text-[0.93rem] text-text-soft">Cargando ocurrencias...</p>
				{:else if occurrenceError}
					<p class="m-0 rounded-[9px] border border-[#f3c0ca] bg-[#fff5f7] px-3 py-2 text-[0.9rem] text-[#8f1e36]">
						{t(occurrenceError)}
					</p>
				{:else if occurrenceModal.details && occurrenceModal.details.items.length > 0}
					<ul class="m-0 grid list-none gap-2 p-0">
						{#each occurrenceModal.details.items as item, index}
							{@const itemPosition = occurrencePositionLabel(item)}
							<li class="overflow-hidden rounded-[9px] bg-white shadow-[0_4px_12px_rgba(25,46,80,0.06)]">
								<div class="flex min-w-0 flex-nowrap items-center justify-between gap-2 bg-surface-soft px-3 py-2">
									<p class="m-0 shrink-0 font-['Roboto',sans-serif] text-[0.79rem] font-semibold text-text-accent-purple"><bdi dir="ltr">#{numberFormatter.format(index + 1)}</bdi></p>
									<p class="m-0 min-w-0 shrink whitespace-nowrap text-right font-['Roboto',sans-serif] text-[0.75rem] font-medium text-text-accent-purple">
										{itemPosition}
									</p>
								</div>
								<div class="px-3 py-2">
									<p dir="auto" class="texoro-occurrence-modal-snippet m-0 text-[0.93rem] leading-[1.55] text-text-main" data-i18n-skip>
										{@html highlightExactOccurrenceSnippet(item.snippet, occurrenceModal.assignment, item)}
									</p>
								</div>
							</li>
						{/each}
					</ul>
					{#if occurrenceModal.details.truncated}
						<div class="mt-3 grid gap-1 text-[0.84rem] text-text-soft">
							<p class="m-0">
								{msg('Se muestran las primeras {shown} ocurrencias de {total}.', {
									shown: numberFormatter.format(occurrenceModal.details.items.length),
									total: numberFormatter.format(occurrenceModal.details.count)
								})}
							</p>
							<p class="m-0">
								<a href="/contacto" class="font-medium">{t('Contacta con nosotros para acceder a todas las ocurrencias.')}</a>
							</p>
						</div>
					{/if}
				{:else}
					<p class="m-0 text-[0.93rem] text-text-soft">No hay ocurrencias para mostrar.</p>
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	.texoro-occurrence-snippet {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		font-family: var(--font-reading);
		line-clamp: 3;
		-webkit-line-clamp: 3;
	}

	.texoro-occurrence-modal-snippet {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.texoro-preview-reserve {
		min-height: 7.25rem;
	}


	@media (max-width: 639px) {
		.texoro-more-button {
			flex-wrap: wrap;
			align-items: flex-start;
			border-radius: 12px;
			line-height: 1.2;
		}

		.texoro-more-button__term {
			max-width: 100%;
		}
	}

	.texoro-more-button {
		display: inline-flex;
		max-width: 100%;
		align-items: center;
		gap: 0.25rem;
		border: 0;
		border-radius: 999px;
		background: var(--color-surface-soft);
		padding: 0.25rem 0.625rem;
		font-family: var(--font-ui);
		font-size: 0.8rem;
		font-weight: 500;
		line-height: 1;
		color: var(--color-brand-blue-dark);
		transition: background-color 160ms ease;
	}

	.texoro-more-button:hover {
		background: var(--color-surface-accent-blue);
	}

	.texoro-more-button:disabled {
		cursor: wait;
		opacity: 0.72;
	}

	.texoro-more-button:focus-visible {
		outline: 2px solid rgba(13, 63, 145, 0.25);
		outline-offset: 2px;
	}

	.texoro-more-button__label {
		flex: none;
		font-weight: 500;
		white-space: nowrap;
	}

	.texoro-more-button__term {
		display: inline-flex;
		min-width: 0;
		max-width: 16rem;
		align-items: center;
		gap: 0.25rem;
		overflow: hidden;
		border-radius: 999px;
		padding: 0.25rem 0.625rem;
		font-size: 0.8rem;
		font-weight: 600;
		line-height: 1.05;
		white-space: nowrap;
	}

	.texoro-more-button__term-text {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.texoro-more-button__meta {
		flex: none;
		font-size: 0.68rem;
		font-weight: 600;
		line-height: 1;
		opacity: 0.72;
	}

	.texoro-more-button__count {
		flex: none;
		border-radius: 999px;
		background: var(--color-surface-accent-blue);
		padding: 0.25rem 0.625rem;
		font-size: 0.8rem;
		font-weight: 700;
		line-height: 1;
		color: var(--color-brand-blue-dark);
		white-space: nowrap;
	}

	@media (min-width: 768px) {
		.texoro-occurrence-snippet {
			line-clamp: 1;
			-webkit-line-clamp: 1;
		}
	}
</style>

{#if infoModalOpen}
	<div class="fixed inset-0 z-40 flex items-center justify-center bg-black/45 px-3 py-4">
		<button
			type="button"
			class="absolute inset-0 h-full w-full cursor-default border-0 bg-transparent p-0"
			aria-label="Cerrar guía"
			tabindex="-1"
			onclick={closeInfoModal}
		></button>
		<div
			class="relative grid max-h-[88vh] w-full max-w-[900px] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-[12px] bg-white shadow-[0_16px_40px_rgba(4,24,56,0.33)]"
			role="dialog"
			aria-modal="true"
			aria-label="Guía de búsqueda en TEXORO"
			use:accessibleDialog={{ close: closeInfoModal }}
			tabindex="-1"
		>
			<div class="relative bg-surface-soft px-4 py-3">
				<div class="min-w-0 pr-11">
					<h3 class="m-0 font-['Roboto',sans-serif] text-[1.08rem] leading-[1.25] font-semibold text-brand-blue-dark">
						{t('Guía de búsqueda en TEXORO')}
					</h3>
					<p class="mt-1 mb-0 text-[0.9rem] text-text-soft">
						{t('Uso del buscador textual y de sus opciones avanzadas.')}
					</p>
				</div>
				<button
					type="button"
					class="absolute top-2.5 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full border-0 bg-transparent text-brand-blue-dark transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue/25"
					aria-label="Cerrar guía"
					onclick={closeInfoModal}
				>
					<X class="h-4 w-4" aria-hidden="true" />
				</button>
			</div>

			<div class="grid min-h-0 gap-4 overflow-auto overscroll-contain bg-surface-soft px-4 pt-4 pb-6">
				<section class="rounded-[12px] bg-white px-4 py-3 shadow-[0_6px_16px_rgba(25,46,80,0.06)]">
					<h4 class="m-0 font-['Roboto',sans-serif] text-[0.95rem] font-semibold text-brand-blue-dark">{t('Qué hace el buscador')}</h4>
					<p class="mt-2 mb-0 text-[0.94rem] leading-[1.55] text-text-main">
						{t('TEXORO busca palabras, frases exactas y patrones en el corpus. Primero localiza obras candidatas con índices de búsqueda y, cuando hace falta, verifica los textos para confirmar coincidencias y preparar contextos de lectura.')}
					</p>
				</section>

				<div class="grid gap-4 lg:grid-cols-2">
					<section class="rounded-[12px] bg-white px-4 py-3 shadow-[0_6px_16px_rgba(25,46,80,0.05)]">
						<h4 class="m-0 font-['Roboto',sans-serif] text-[0.94rem] font-semibold text-text-accent-purple">{t('Búsqueda básica')}</h4>
						<ul class="mb-0 mt-2 grid gap-2 pl-5 text-[0.92rem] leading-[1.52] text-text-main">
							<li><b>{t('Palabra exacta')}:</b> <code data-i18n-skip dir="ltr">amor</code>.</li>
							<li><b>{t('Frase exacta')}:</b> <code data-i18n-skip dir="ltr">amor constante</code>. {t('Las palabras se buscan juntas y en ese orden.')}</li>
							<li>{t('Se admiten letras, números, espacios, guiones, comas, apóstrofos, comillas curvas o angulares y los comodines * y ?.')}</li>
						</ul>
					</section>

					<section class="rounded-[12px] bg-white px-4 py-3 shadow-[0_6px_16px_rgba(25,46,80,0.05)]">
						<h4 class="m-0 font-['Roboto',sans-serif] text-[0.94rem] font-semibold text-text-accent-purple">{t('Comodines')}</h4>
						<div class="mt-2 grid gap-3 text-[0.92rem] leading-[1.52] text-text-main">
							<div>
								<p class="m-0 font-['Roboto',sans-serif] font-semibold text-brand-blue-dark"><code data-i18n-skip dir="ltr">*</code> {t('sustituye cero o más caracteres')}</p>
								<ul class="mb-0 mt-1 grid gap-1 pl-5">
									<li><code data-i18n-skip dir="ltr">amor*</code> → <i data-i18n-skip lang="es" dir="ltr">amor</i>, <i data-i18n-skip lang="es" dir="ltr">amores</i>, <i data-i18n-skip lang="es" dir="ltr">amoroso</i>.</li>
									<li><code data-i18n-skip dir="ltr">*mente</code> {msg('encuentra palabras que terminan en «{suffix}».', { suffix: 'mente' })}</li>
									<li><code data-i18n-skip dir="ltr">a*or</code> {msg('encuentra palabras que empiezan por «{prefix}» y terminan en «{suffix}».', { prefix: 'a', suffix: 'or' })}</li>
								</ul>
							</div>
							<div>
								<p class="m-0 font-['Roboto',sans-serif] font-semibold text-brand-blue-dark"><code data-i18n-skip dir="ltr">?</code> {t('sustituye exactamente un carácter')}</p>
								<ul class="mb-0 mt-1 grid gap-1 pl-5">
									<li><code data-i18n-skip dir="ltr">am?r</code> → <i data-i18n-skip lang="es" dir="ltr">amar</i>, <i data-i18n-skip lang="es" dir="ltr">amor</i>.</li>
								</ul>
							</div>
						</div>
					</section>

					<section class="rounded-[12px] bg-white px-4 py-3 shadow-[0_6px_16px_rgba(25,46,80,0.05)]">
						<h4 class="m-0 font-['Roboto',sans-serif] text-[0.94rem] font-semibold text-text-accent-purple">{t('Búsqueda avanzada')}</h4>
						<ul class="mb-0 mt-2 grid gap-2 pl-5 text-[0.92rem] leading-[1.52] text-text-main">
							<li><b>Términos adicionales:</b> puedes exigir que aparezcan todos, al menos uno, o buscar cualquiera de los términos.</li>
							<li><b>Proximidad:</b> {t('indica qué términos deben aparecer cerca de la búsqueda principal y especifica la distancia máxima y el orden.')}</li>
							<li><b>{t('Filtros')}:</b> {t('filtra por título, género, atribución tradicional, atribución estilométrica o estado del texto.')}</li>
						</ul>
					</section>

					<section class="rounded-[12px] bg-white px-4 py-3 shadow-[0_6px_16px_rgba(25,46,80,0.05)]">
						<h4 class="m-0 font-['Roboto',sans-serif] text-[0.94rem] font-semibold text-text-accent-purple">Resultados</h4>
						<ul class="mb-0 mt-2 grid gap-2 pl-5 text-[0.92rem] leading-[1.52] text-text-main">
							<li>La consulta interpretada resume antes de buscar qué se enviará al motor.</li>
							<li>Los resultados se ordenan por relevancia y número de ocurrencias.</li>
							<li>En cada obra se cargan contextos breves de las primeras ocurrencias visibles.</li>
							<li>El detalle de ocurrencias muestra fragmentos localizados y posición aproximada en la obra.</li>
							<li>La exportación XLSX incluye la consulta, los filtros y todos los recuentos. Se incluyen hasta 100 contextos por obra y 2.000 en total, con un máximo de 200 consultas de detalle. El archivo indica si la selección es parcial.</li>
						</ul>
					</section>
				</div>
			</div>
		</div>
	</div>
{/if}
