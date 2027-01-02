<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { isPoliantea, readPoliantea, type ReadingPage } from '$lib/polianteas';
	import Breadcrumbs from '$lib/components/ui/Breadcrumbs.svelte';
	import CitationSuggestionCard from '$lib/components/ui/CitationSuggestionCard.svelte';
	import LegalCard from '$lib/components/ui/LegalCard.svelte';
	import PageHero from '$lib/components/ui/PageHero.svelte';
	import SeoHead from '$lib/components/seo/SeoHead.svelte';
	import InlineActionButton from '$lib/components/ui/InlineActionButton.svelte';
	import WorkMetadataCard from '$lib/components/ui/WorkMetadataCard.svelte';
	import { formatMessage, translateText } from '$lib/i18n';
	import { formatPublicationDate } from '$lib/resource-publication-dates';
	// Importar aquí el futuro logo de BITESO cuando esté disponible.
	// import bitesoLogo from '$lib/assets/logos/biteso.png';
	import byNcLogo from '$lib/assets/logos/by-nc.svg';
	import ChevronDown from 'lucide-svelte/icons/chevron-down';
	import ChevronRight from 'lucide-svelte/icons/chevron-right';
	import Download from 'lucide-svelte/icons/download';
	import PencilLine from 'lucide-svelte/icons/pencil-line';
	import List from 'lucide-svelte/icons/list';
	import X from 'lucide-svelte/icons/x';
	import {
		formatDisplayWorkTitle,
		formatPrefixedDisplayWorkTitleHtml
	} from '$lib/utils/format-display-work-title';

	import type { ActionData, PageData } from './$types';
	import type { Locale } from '$lib/i18n';

	let { data, form }: { data: PageData; form?: ActionData } = $props();
	const facsimileLabelsByLocale: Record<
		Locale,
		{ first: string; last: string; section: string }
	> = {
		es: {
			first: 'Primera página de la obra',
			last: 'Última página de la obra',
			section: 'Páginas de la obra'
		},
		en: {
			first: 'First page of the work',
			last: 'Last page of the work',
			section: 'Pages of the work'
		},
		fr: {
			first: "Première page de l'œuvre",
			last: "Dernière page de l'œuvre",
			section: "Pages de l'œuvre"
		},
		pt: {
			first: 'Primeira página da obra',
			last: 'Última página da obra',
			section: 'Páginas da obra'
		},
		it: {
			first: "Prima pagina dell'opera",
			last: "Ultima pagina dell'opera",
			section: "Pagine dell'opera"
		},
		de: {
			first: 'Erste Seite des Werks',
			last: 'Letzte Seite des Werks',
			section: 'Seiten des Werks'
		},
		zh: {
			first: '作品第一页',
			last: '作品最后一页',
			section: '作品页面'
		},
		ja: {
			first: '作品の最初のページ',
			last: '作品の最後のページ',
			section: '作品のページ'
		},
		ko: {
			first: '작품의 첫 페이지',
			last: '작품의 마지막 페이지',
			section: '작품 페이지'
		},
		ru: {
			first: 'Первая страница произведения',
			last: 'Последняя страница произведения',
			section: 'Страницы произведения'
		},
		ar: {
			first: 'الصفحة الأولى من العمل',
			last: 'الصفحة الأخيرة من العمل',
			section: 'صفحات العمل'
		}
	};
	const additionLabels: Record<Locale, { margin: string; other: string }> = {
		es: { margin: 'Adición marginal', other: 'Adición' },
		en: { margin: 'Marginal addition', other: 'Addition' },
		fr: { margin: 'Ajout en marge', other: 'Ajout' },
		pt: { margin: 'Adição à margem', other: 'Adição' },
		it: { margin: 'Aggiunta a margine', other: 'Aggiunta' },
		de: { margin: 'Ergänzung am Rand', other: 'Ergänzung' },
		zh: { margin: '页边增补', other: '增补' },
		ja: { margin: '欄外の追記', other: '追記' },
		ko: { margin: '여백에 추가된 글', other: '추가된 글' },
		ru: { margin: 'Дополнение на полях', other: 'Дополнение' },
		ar: { margin: 'إضافة في الهامش', other: 'إضافة' }
	};
	const localizeLiteral = (value: string): string => translateText(data.locale, value);
	const displayWorkTitle = $derived.by(() => formatDisplayWorkTitle(data.work.title));
	const displayBitesoTitle = $derived.by(() => `${translateText(data.locale, 'Texto digital de')} ${displayWorkTitle}`);
	const publicationDateLabel = $derived.by(() => {
		const labels = {
			es: 'Fecha de publicación',
			en: 'Publication date',
			fr: 'Date de publication',
			pt: 'Data de publicação',
			it: 'Data di pubblicazione',
			de: 'Veröffentlichungsdatum',
			zh: '发布日期',
			ja: '公開日',
			ko: '공개일',
			ru: 'Дата публикации',
			ar: 'تاريخ النشر'
		} as const;
		return labels[data.locale] ?? labels.es;
	});
	const hasPublishedOn = $derived(data.publishedOn.trim().length > 0);
	const hasReviewers = $derived(data.biteso.bitesoRevisores.length > 0);
	const formattedPublishedOn = $derived.by(() => formatPublicationDate(data.publishedOn, data.locale));
	const seoDescription = $derived.by(() => {
		const descriptions = {
			es: `Texto digital BITESO de ${displayWorkTitle}, disponible en ETSO para lectura, consulta e investigación filológica.`,
			en: `BITESO digital text of ${displayWorkTitle}, available in ETSO for reading, consultation and philological research.`,
			fr: `Texte numérique BITESO de ${displayWorkTitle}, disponible dans ETSO pour la lecture, la consultation et la recherche philologique.`,
			pt: `Texto digital BITESO de ${displayWorkTitle}, disponível no ETSO para leitura, consulta e pesquisa filológica.`,
			it: `Testo digitale BITESO di ${displayWorkTitle}, disponibile in ETSO per lettura, consultazione e ricerca filologica.`,
			de: `Digitaler BITESO-Text von ${displayWorkTitle}, in ETSO für Lektüre, Konsultation und philologische Forschung verfügbar.`,
			zh: `${displayWorkTitle} 的 BITESO 数字文本，可在 ETSO 中用于阅读、查阅和文献学研究。`,
			ja: `${displayWorkTitle} の BITESO デジタルテキスト。ETSO で閲覧、参照、文献学研究に利用できます。`,
			ko: `${displayWorkTitle}의 BITESO 디지털 텍스트입니다. ETSO에서 읽기, 참조 및 문헌학 연구에 이용할 수 있습니다.`,
			ru: `Цифровой текст BITESO произведения ${displayWorkTitle}, доступный в ETSO для чтения, справки и филологического исследования.`,
			ar: `نص BITESO الرقمي لعمل ${displayWorkTitle}، متاح في ETSO للقراءة والاستشارة والبحث الفيلولوجي.`
		} as const;
		return descriptions[data.locale] ?? descriptions.es;
	});
	const displayBitesoTitleHtml = $derived.by(() =>
		formatPrefixedDisplayWorkTitleHtml(translateText(data.locale, 'Texto digital de'), data.work.title)
	);
	const downloadBaseFilename = $derived(data.biteso.id || data.work.slug || 'texto-biteso');
	const buildDownloadedTxt = (text: string): string => {
		const lines = [
			localizeLiteral('Gracias por descargar este texto de BITESO.'),
			localizeLiteral('Si utilizas este texto en una publicación, trabajo académico o material docente, por favor cita la siguiente referencia:'),
			'',
			data.citationPlainText,
			''
		];
		if (hasPublishedOn) {
			lines.push(`${publicationDateLabel}: ${formattedPublishedOn}`, '');
		}
		lines.push(
			localizeLiteral('Texto descargado desde ETSO / BITESO.'),
			data.canonicalUrl,
			'',
			'----------------------------------------',
			'',
			text
		);
		return lines.join('\n');
	};

	const downloadBlob = (content: string, filename: string, type: string) => {
		const blob = new Blob([content], { type });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = filename;
		document.body.append(link);
		link.click();
		link.remove();
		URL.revokeObjectURL(url);
	};

	type DownloadKind = 'tei' | 'txt-didascalias' | 'txt-verses';
	const hasTeiProse = $derived(
		data.biteso.tei?.pages.some((page) =>
			page.blocks.some((block) => block.lines?.some((line) => line.kind === 'prose'))
		) ?? false
	);

	const buildVerseTextFromTei = (): string => {
		const lines: string[] = [];
		for (const page of data.biteso.tei?.pages ?? []) {
			for (const block of page.blocks) {
				if (block.type !== 'speech') continue;
				for (const line of block.lines ?? []) {
					if (line.text) lines.push(line.text);
				}
			}
		}
		return lines.length > 0 ? `${lines.join('\n')}\n` : data.biteso.text;
	};

	const buildTextWithDidascaliasFromTei = (): string => {
		const lines: string[] = [];
		for (const page of data.biteso.tei?.pages ?? []) {
			for (const block of page.blocks) {
				if (block.type === 'stage' && block.text) {
					lines.push(`[${block.text}]`);
					continue;
				}
				if (block.type !== 'speech') continue;
				if (block.speaker) lines.push(`${block.speaker}:`);
				for (const line of block.lines ?? []) {
					if (line.text) lines.push(line.text);
				}
			}
		}
		return lines.length > 0 ? `${lines.join('\n')}\n` : data.biteso.text;
	};

	const downloadText = (kind: DownloadKind = 'txt-verses') => {
		if (kind === 'tei') {
			if (!data.biteso.tei?.downloads?.teiXml) return;
			downloadBlob(
				data.biteso.tei.downloads.teiXml,
				`${downloadBaseFilename}.tei.xml`,
				'application/xml;charset=utf-8'
			);
			isDownloadMenuOpen = false;
			return;
		}

		const text =
			kind === 'txt-didascalias'
				? data.biteso.tei?.downloads?.textWithDidascalias || buildTextWithDidascaliasFromTei()
				: data.biteso.tei?.downloads?.verseText || buildVerseTextFromTei();
		const suffix = kind === 'txt-didascalias' ? 'con-didascalias' : hasTeiProse ? 'sin-didascalias' : 'solo-versos';
		downloadBlob(
			buildDownloadedTxt(text),
			data.biteso.tei ? `${downloadBaseFilename}_${suffix}.txt` : `${downloadBaseFilename}.txt`,
			'text/plain;charset=utf-8'
		);
		isDownloadMenuOpen = false;
	};

	interface TextSegment {
		id?: string;
		label?: string;
		text: string;
		type: 'text' | 'jornada';
	}

	interface NavigationMark {
		id: string;
		label: string;
		type?: 'jornada' | 'page';
	}

	interface TeiNavigationGroup {
		id: string;
		anchorId: string;
		label: string;
		pages: NavigationMark[];
	}

	const jornadaPattern = /^\s*--(?<label>[^-].*?)--\s*$/;

	const normalizeJornadaLabel = (value: string): string => value.replace(/\s+/g, ' ').trim();

	const buildTextSegments = (text: string): TextSegment[] => {
		const segments: TextSegment[] = [];
		const pendingText: string[] = [];
		let jornadaIndex = 0;

		for (const line of text.split(/\r?\n/)) {
			const match = line.match(jornadaPattern);
			const label = match?.groups?.label ? normalizeJornadaLabel(match.groups.label) : '';

			if (!label) {
				pendingText.push(line);
				continue;
			}

			const previousText = pendingText.join('\n').trim();
			if (previousText) {
				segments.push({
					type: 'text',
					text: previousText
				});
			}
			pendingText.length = 0;

			jornadaIndex += 1;
			segments.push({
				type: 'jornada',
				id: `jornada-${jornadaIndex}`,
				label,
				text: line
			});
		}

		const finalText = pendingText.join('\n').trim();
		if (finalText) {
			segments.push({
				type: 'text',
				text: finalText
			});
		}

		return segments;
	};

	const streamed = $derived(isPoliantea(data.work.id));
	const hasTei = $derived(streamed || Boolean(data.biteso.tei));
	let streamedPages = $state.raw<ReadingPage[]>([]);
	const readingPages = $derived<ReadingPage[]>(streamed ? streamedPages : data.biteso.tei?.pages ?? []);
	let loading = $state(true);
	let loadFailed = $state(false);
	let retry = $state(0);

	$effect(() => {
		const { id } = data.work;
		const slug = data.biteso.id;
		void retry;
		streamedPages = [];
		if (!streamed) return;
		const controller = new AbortController();
		const { signal } = controller;
		loading = true;
		loadFailed = false;
		void readPoliantea(id, slug, signal, (batch) => {
			if (!signal.aborted) streamedPages = [...streamedPages, ...batch];
		}).then(async () => {
			if (signal.aborted) return;
			loading = false;
			await tick();
			if (!signal.aborted && /^#tei-(page|jornada)-/.test(location.hash)) {
				document.getElementById(location.hash.slice(1))?.scrollIntoView();
			}
		}).catch(() => {
			if (signal.aborted) return;
			loading = false;
			loadFailed = true;
		});
		return () => controller.abort();
	});

	type TeiPageLocation = {
		n?: string;
		folio?: string;
		facs?: string;
		pdfPage?: string;
		image?: string;
		jornada?: { label?: string; n?: string } | null;
	};
	const isLogicalTeiSegment = (page: TeiPageLocation): boolean =>
		!page.n && !page.folio && !page.facs && !page.pdfPage && !page.image;
	const jornadaLabel = (page: TeiPageLocation): string =>
		page.jornada?.label || formatMessage(data.locale, 'Jornada {n}', { n: page.jornada?.n ?? '' }).trim();
	const formatTeiPageLabel = (page: TeiPageLocation, index: number, _compact = false): string => {
		if (isLogicalTeiSegment(page)) {
			return page.jornada?.label || page.jornada?.n ? jornadaLabel(page) : localizeLiteral('Texto');
		}
		return formatMessage(data.locale, 'Pág. {n}', { n: page.n || page.folio || index + 1 });
	};
	const teiPageAnchorIds = $derived.by(() => {
		const pages = readingPages;
		const bases = pages.map((page, index) => `tei-page-${page.n || index + 1}`);
		const reserved = new Set(bases);
		const used = new Set<string>();
		return bases.map((base, index) => {
			let anchor = base;
			if (used.has(anchor)) {
				anchor = `${base}-slice-${index + 1}`;
				while (reserved.has(anchor) || used.has(anchor)) anchor += '-slice';
			}
			used.add(anchor);
			return anchor;
		});
	});
	const formatTeiPageAnchorId = (_page: TeiPageLocation, index: number): string =>
		teiPageAnchorIds[index];
	const formatJornadaAnchorId = (page: { jornada?: { id?: string; n?: string } }, index: number): string =>
		`tei-jornada-${page.jornada?.id || page.jornada?.n || index + 1}`;
	const isFirstTeiPageOfJornada = (index: number): boolean => {
		const current = readingPages[index]?.jornada?.id || readingPages[index]?.jornada?.n || '';
		const previous =
			index > 0
				? readingPages[index - 1]?.jornada?.id || readingPages[index - 1]?.jornada?.n || ''
				: '';
		return Boolean(current) && current !== previous;
	};

	const textSegments = $derived.by(() => buildTextSegments(data.biteso.text));
	const jornadaMarks = $derived.by((): NavigationMark[] =>
		textSegments
			.filter(
				(segment): segment is TextSegment & { id: string; label: string } =>
					segment.type === 'jornada' && Boolean(segment.id) && Boolean(segment.label)
			)
			.map((segment) => ({
				id: segment.id,
				label: segment.label,
				type: 'jornada'
			}))
	);
	const teiPageMarks = $derived.by(
		() => {
			const marks: NavigationMark[] = [];
			let lastJornadaId = '';

			for (const [index, page] of readingPages.entries()) {
				const pageId = formatTeiPageAnchorId(page, index);
				const jornadaId = page.jornada?.id || page.jornada?.n || '';
				if (jornadaId && jornadaId !== lastJornadaId) {
					marks.push({
						id: formatJornadaAnchorId(page, index),
						label: jornadaLabel(page),
						type: 'jornada'
					});
					lastJornadaId = jornadaId;
				}
				marks.push({
					id: pageId,
					label: formatTeiPageLabel(page, index, true),
					type: 'page'
				});
			}

			return marks;
		}
	);
	const teiNavigationGroups = $derived.by((): TeiNavigationGroup[] => {
		const groups: TeiNavigationGroup[] = [];
		let currentGroup: TeiNavigationGroup | undefined;

		for (const [index, page] of readingPages.entries()) {
			const pageMark: NavigationMark = {
				id: formatTeiPageAnchorId(page, index),
				label: formatTeiPageLabel(page, index, true),
				type: 'page'
			};
			const jornadaId = page.jornada?.id || page.jornada?.n || '';

			if (!jornadaId) {
				if (!currentGroup || currentGroup.id !== 'tei-pages-without-jornada') {
					currentGroup = {
						id: 'tei-pages-without-jornada',
						anchorId: pageMark.id,
						label: localizeLiteral(isLogicalTeiSegment(page) ? 'Texto' : 'Páginas'),
						pages: []
					};
					groups.push(currentGroup);
				}
				currentGroup.pages.push(pageMark);
				continue;
			}

			if (!currentGroup || currentGroup.id !== jornadaId) {
				currentGroup = {
					id: jornadaId,
					anchorId: formatJornadaAnchorId(page, index),
					label: jornadaLabel(page),
					pages: []
				};
				groups.push(currentGroup);
			}
			currentGroup.pages.push(pageMark);
		}

		return groups;
	});
	const textNavigationMarks = $derived.by(() => (hasTei ? teiPageMarks : jornadaMarks));
	const facsimileLabels = $derived(facsimileLabelsByLocale[data.locale] ?? facsimileLabelsByLocale.es);
	const facsimileImages = $derived.by(() => {
		const first = data.work.facsimileFirstUrl;
		const last = data.work.facsimileLastUrl;
		if (data.work.id === 'VITORIA_TheatroDiosesGentilidad' && first && last) {
			const base = '/facsimiles/' + data.work.id + '/';
			return [
				{ src: first, label: facsimileLabels.first + ' · 1620' },
				{ src: base + '1620_ultima_pagina_texto.jpg', label: facsimileLabels.last + ' · 1620' },
				{ src: base + '1623_primera_pagina_texto.jpg', label: facsimileLabels.first + ' · 1623' },
				{ src: last, label: facsimileLabels.last + ' · 1623' }
			];
		}
		return [
			first ? { src: first, label: facsimileLabels.first } : undefined,
			last ? { src: last, label: facsimileLabels.last } : undefined
		].filter((item): item is { src: string; label: string } => Boolean(item));
	});

	let activeTextAnchor = $state('biteso-text-start');
	let isCorrectionFormOpen = $state(false);
	let isDownloadMenuOpen = $state(false);
	let openTeiNavigationGroups = $state<string[]>([]);
	let correctionTextarea = $state<HTMLTextAreaElement | null>(null);
	let lastCorrectionAlertMessage = '';
	const correctionFeedback = $derived(form?.correctionProposal);

	const openCorrectionForm = async (): Promise<void> => {
		lastCorrectionAlertMessage = '';
		isCorrectionFormOpen = true;
		await tick();
		correctionTextarea?.focus();
	};

	$effect(() => {
		if (!correctionFeedback) return;
		if (!correctionFeedback.ok) {
			isCorrectionFormOpen = true;
			return;
		}

		isCorrectionFormOpen = false;
		if (typeof window === 'undefined') return;
		if (lastCorrectionAlertMessage === correctionFeedback.message) return;
		lastCorrectionAlertMessage = correctionFeedback.message;
		window.alert(localizeLiteral(correctionFeedback.message));
	});

	const navLinkClass = (id: string, isStart = false): string =>
		`rounded-[8px] px-2 py-1.5 no-underline transition hover:no-underline ${
			activeTextAnchor === id
				? 'bg-surface-accent-blue font-bold text-brand-blue-dark'
				: isStart
					? 'font-bold uppercase tracking-[0.04em] text-brand-blue-dark hover:bg-surface-soft'
					: 'text-text-soft hover:bg-surface-soft hover:text-brand-blue-dark'
		} ${isStart ? 'text-[0.78rem]' : 'text-[0.82rem] leading-[1.3]'}`;

	const navMarkClass = (mark: NavigationMark): string =>
		`${navLinkClass(mark.id)} ${mark.type === 'jornada' ? 'mt-2 font-bold uppercase tracking-[0.04em] text-text-accent-purple' : 'ml-2'}`;
	const navPageClass = (id: string): string =>
		`block rounded-[6px] px-2 py-1 text-[0.74rem] leading-[1.22] no-underline transition hover:no-underline ${
			activeTextAnchor === id
				? 'font-semibold text-brand-blue-dark'
				: 'text-text-soft hover:text-brand-blue-dark'
		}`;

	const isTeiNavigationGroupOpen = (id: string): boolean => openTeiNavigationGroups.includes(id);
	const toggleTeiNavigationGroup = (id: string): void => {
		openTeiNavigationGroups = isTeiNavigationGroupOpen(id)
			? openTeiNavigationGroups.filter((groupId) => groupId !== id)
			: [...openTeiNavigationGroups, id];
	};
	const navGroupButtonClass = (id: string): string =>
		`grid w-full appearance-none grid-cols-[0.85rem_minmax(0,1fr)] items-center gap-2 border-0 border-b bg-transparent px-0.5 py-[0.42rem] text-left font-ui text-[0.72rem] font-bold uppercase tracking-[0.04em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue ${
			isTeiNavigationGroupOpen(id)
				? 'border-border-accent-blue/70 text-brand-blue-dark'
				: 'border-border/40 text-text-accent-purple hover:border-border-accent-blue/50 hover:text-brand-blue-dark'
		}`;
	const navGroupPanelClass =
		'ml-[0.43rem] grid gap-0.5 border-l border-border-accent-blue/70 py-2 pl-2.5';

	let isMobileMenuOpen = $state(false);

	onMount(() => {
		if (typeof window === 'undefined') return;

		let frame = 0;

		const updateActiveAnchor = (): void => {
			frame = 0;
			const threshold = Math.round(window.innerHeight * 0.34);
			const marks = textNavigationMarks;
			let lo = 0;
			let hi = marks.length;
			while (lo < hi) {
				const mid = (lo + hi) >>> 1;
				const target = document.getElementById(marks[mid].id);
				if (target && target.getBoundingClientRect().top <= threshold) lo = mid + 1;
				else hi = mid;
			}
			activeTextAnchor = lo ? marks[lo - 1].id : 'biteso-text-start';
		};

		const requestUpdate = (): void => {
			if (frame) return;
			frame = window.requestAnimationFrame(updateActiveAnchor);
		};

		updateActiveAnchor();
		window.addEventListener('scroll', requestUpdate, { passive: true });
		window.addEventListener('resize', requestUpdate);

		return () => {
			if (frame) window.cancelAnimationFrame(frame);
			window.removeEventListener('scroll', requestUpdate);
			window.removeEventListener('resize', requestUpdate);
		};
	});
</script>

<SeoHead
	title={`${displayBitesoTitle} | BITESO`}
	preserveTitle
	description={seoDescription}
	canonicalUrl={data.canonicalUrl}
/>

<div class="grid gap-6">
	<Breadcrumbs
		items={[
			{ label: 'Inicio', href: '/' },
			{ label: 'BITESO', href: '/biteso' },
			{ label: displayWorkTitle, preserveLabel: true }
		]}
	/>

	<PageHero compact eyebrow="Texto digital" title={displayBitesoTitle} titleHtml={displayBitesoTitleHtml} preserveTitle />

	<section class="grid gap-4">
		{#if hasPublishedOn}
			<p class="m-0 font-ui text-[0.92rem] font-semibold text-text-soft" data-i18n-skip>
				{publicationDateLabel}: {formattedPublishedOn}
			</p>
		{/if}
		{#if hasReviewers}
			<p class="m-0 font-ui text-[0.92rem] text-text-soft" data-i18n-skip>
				<span class="font-semibold">{translateText(data.locale, 'Revisores:')}</span> {data.biteso.bitesoRevisores.join('; ')}
			</p>
		{/if}

		<WorkMetadataCard work={data.work} resultAuthors={data.resultAuthors} />

		<div class="grid w-full grid-cols-1 items-stretch gap-4 min-[980px]:grid-cols-2">
			<LegalCard label="Aviso">
				<p>
					Puede incluir errores u omisiones. Si dispones de una edición mejor, te agradecemos que contactes
					con nosotros para incorporar actualizaciones.
				</p>
			</LegalCard>

			<LegalCard label="Licencia">
				{#if data.work.id === 'TEXTOR_Epitheta_1607'}
					<p>
						Texto latino de <a data-i18n-skip href="https://github.com/nevenjovanovic/camena-neolatinlit/tree/771bb7f96826dfacdd920e48b8dfb2c33c52efe7/thesaurus">CAMENA Heidelberg–Mannheim</a>,
						<span data-i18n-skip>Ruediger Niehl, Reinhard Gruhl</span> {localizeLiteral('y')} <span data-i18n-skip>Neven Jovanović</span>
						(<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>).
						<span>Adaptación y traducción automática al castellano bajo</span>
						<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
					</p>
				{:else}
					<p>
						Este contenido se ofrece bajo la licencia Creative Commons CC BY-NC 4.0. Reutilización permitida
						con cita; usos comerciales no permitidos.
					</p>
					<a
						class="inline-flex w-fit items-center"
						href="https://creativecommons.org/licenses/by-nc/4.0/deed.es"
						target="_blank"
						rel="noopener noreferrer"
						aria-label="Ver detalles de la licencia Creative Commons CC BY-NC 4.0"
					>
						<img src={byNcLogo} alt="Licencia Creative Commons CC BY-NC 4.0" width="110" height="39" />
					</a>
				{/if}
			</LegalCard>
		</div>

		<CitationSuggestionCard class="w-full" citation={data.citation} allowHtml />

		{#if facsimileImages.length > 0}
			<section class="mx-auto grid w-full max-w-4xl gap-5" aria-label={facsimileLabels.section}>
				<div class="grid gap-6 md:grid-cols-2 md:gap-8">
					{#each facsimileImages as image}
						<figure class="m-0 grid justify-items-center gap-2" data-i18n-skip>
							<img
								src={image.src}
								alt={image.label}
								class="h-auto max-h-[28rem] max-w-full object-contain"
								loading="lazy"
							/>
							<figcaption class="text-center font-ui text-[0.78rem] font-semibold uppercase tracking-[0.06em] text-text-soft">
								{image.label}
							</figcaption>
						</figure>
					{/each}
				</div>
			</section>
		{/if}

		<div id="biteso-text-start" class="grid min-h-6 place-items-center pt-2 scroll-mt-28">
			<!-- Reponer cuando haya un nuevo logo autorizado:
			<img src={bitesoLogo} alt="Logo BITESO" class="h-auto w-[min(24rem,78vw)]" />
			-->
		</div>

		<h2 class="mt-1 text-center font-ui text-[0.95rem] font-bold uppercase tracking-[0.08em] text-brand-blue-dark">
			<span data-i18n-skip>{displayWorkTitle.toLocaleUpperCase('es-ES')}</span>
		</h2>

		<div class="flex min-w-0 max-w-full flex-wrap justify-end gap-3">
			<InlineActionButton
				type="button"
				icon={PencilLine}
				ariaLabel="Proponer corrección"
				title="Proponer corrección"
				onclick={openCorrectionForm}
			>
				Proponer corrección
			</InlineActionButton>
			{#if hasTei}
				<div class="relative">
					<InlineActionButton
						type="button"
						icon={Download}
						ariaLabel="Opciones de descarga"
						title="Opciones de descarga"
						onclick={() => (isDownloadMenuOpen = !isDownloadMenuOpen)}
					>
						Descargar
					</InlineActionButton>
					{#if isDownloadMenuOpen}
						<div
							class="absolute right-0 z-20 mt-2 grid min-w-56 gap-1 rounded-[8px] border border-border bg-white p-1.5 font-ui text-[0.82rem] shadow-lg"
						>
							{#if streamed}
								{#each ['tei', 'txt'] as format}
									<a
										href={'/biteso/' + data.biteso.id + '/archivo/' + format}
										download
										data-sveltekit-reload
										class="rounded-[6px] px-3 py-2 text-left text-text-main hover:bg-surface-soft hover:text-brand-blue-dark"
									>{localizeLiteral(format === 'tei' ? 'TEI completo' : 'TXT completo')}</a>
								{/each}
							{:else if data.biteso.tei}
								<button
									type="button"
									disabled={!data.biteso.tei.downloads?.teiXml}
									class="rounded-[6px] px-3 py-2 text-left text-text-main transition hover:bg-surface-soft hover:text-brand-blue-dark disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
									onclick={() => downloadText('tei')}
								>
									TEI completo
								</button>
								<button
									type="button"
									class="rounded-[6px] px-3 py-2 text-left text-text-main transition hover:bg-surface-soft hover:text-brand-blue-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
									onclick={() => downloadText('txt-didascalias')}
								>
									TXT con didascalias
								</button>
								<button
									type="button"
									class="rounded-[6px] px-3 py-2 text-left text-text-main transition hover:bg-surface-soft hover:text-brand-blue-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
									onclick={() => downloadText('txt-verses')}
								>
									{hasTeiProse ? 'TXT sin didascalias' : 'TXT solo con versos'}
								</button>
							{/if}
						</div>
					{/if}
				</div>
			{:else}
				<InlineActionButton
					type="button"
					icon={Download}
					ariaLabel="Descargar texto en TXT"
					title="Descargar TXT"
					onclick={() => downloadText('txt-verses')}
				>
					Descargar TXT
				</InlineActionButton>
			{/if}
		</div>

		{#if isCorrectionFormOpen}
			<section
				class="grid gap-4 rounded-[8px] border border-border-accent-blue bg-surface-soft px-4 py-4 font-ui text-text-main sm:px-5"
				aria-labelledby="biteso-correction-heading"
			>
				<div class="grid gap-2">
					<h3 id="biteso-correction-heading" class="m-0 text-[1.05rem] font-bold text-brand-blue-dark">
						Proponer corrección
					</h3>
					<p class="m-0 text-[0.92rem] leading-[1.6] text-text-main">
						<span class="font-semibold" data-i18n-skip>{displayWorkTitle}</span>
					</p>
					<p class="m-0 w-full max-w-none text-[0.92rem] leading-[1.65] text-text-soft">
						BITESO es una biblioteca en construcción. Si has localizado una errata, una lectura mejorable o
						una corrección textual, puedes proponernos una modificación. La propuesta no se publicará
						automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu contribución será
						reconocida en esta página.
						{#if streamed}
							Indica la página en el comentario y copia el fragmento con la corrección propuesta.
						{:else}
							Puedes mantener todo el texto con las modificaciones que consideres o explicar directamente
							qué habría que mejorar en el comentario.
						{/if}
					</p>
				</div>

				{#if correctionFeedback}
					<p
						class={`m-0 rounded-[8px] border px-3 py-2 text-[0.9rem] ${
							correctionFeedback.ok
								? 'border-[#b9dec7] bg-[#f3fbf6] text-[#1f6b3a]'
								: 'border-[#f1c7cf] bg-[#fff6f8] text-[#972842]'
						}`}
						role="status"
					>
						{localizeLiteral(correctionFeedback.message)}
					</p>
				{/if}

				<form method="POST" class="grid gap-4">
					<div class="absolute left-[-10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
						<label for="biteso-correction-website">Sitio web</label>
						<input
							id="biteso-correction-website"
							name="website"
							type="text"
							tabindex="-1"
							autocomplete="off"
						/>
					</div>

					<div class="grid gap-1.5">
						<label for="biteso-correction-text" class="text-[0.86rem] font-semibold text-brand-blue-dark">
							Texto propuesto <span class="font-normal text-text-soft">(opcional)</span>
						</label>
						<textarea
							id="biteso-correction-text"
							name="proposed_text"
							bind:this={correctionTextarea}
							class="min-h-[28rem] w-full resize-y rounded-[8px] border border-border bg-white px-3 py-3 font-reading text-[1rem] leading-[1.7] text-text-main outline-none transition focus:border-brand-blue/45 focus:ring-0"
							data-i18n-skip
						>{correctionFeedback?.values?.proposedText ?? data.biteso.text}</textarea>
					</div>

					<div class="grid gap-1.5">
						<label for="biteso-correction-comment" class="text-[0.86rem] font-semibold text-brand-blue-dark">
							Comentario <span class="font-normal text-text-soft">(opcional)</span>
						</label>
						<textarea
							id="biteso-correction-comment"
							name="contributor_comment"
							value={correctionFeedback?.values?.contributorComment ?? ''}
							rows="4"
							maxlength="4000"
							class="w-full resize-y rounded-[8px] border border-border bg-white px-3 py-2 text-[0.95rem] leading-[1.55] text-text-main outline-none transition focus:border-brand-blue/45 focus:ring-0"
						></textarea>
					</div>

					<div class="grid gap-3 md:grid-cols-2">
						<div class="grid gap-1.5">
							<label for="biteso-correction-name" class="text-[0.86rem] font-semibold text-brand-blue-dark">
								Nombre <span class="font-normal text-text-soft">(opcional)</span>
							</label>
							<input
								id="biteso-correction-name"
								name="contributor_name"
							value={correctionFeedback?.values?.contributorName ?? ''}
								type="text"
								maxlength="160"
								autocomplete="name"
								class="h-[44px] rounded-[8px] border border-border bg-white px-3 py-2 text-[0.95rem] text-text-main outline-none transition focus:border-brand-blue/45 focus:ring-0"
							/>
						</div>
						<div class="grid gap-1.5">
							<label for="biteso-correction-email" class="text-[0.86rem] font-semibold text-brand-blue-dark">
								Email <span class="font-normal text-text-soft">(opcional)</span>
							</label>
							<input
								id="biteso-correction-email"
								name="contributor_email"
							value={correctionFeedback?.values?.contributorEmail ?? ''}
								type="email"
								maxlength="320"
								autocomplete="email"
								class="h-[44px] rounded-[8px] border border-border bg-white px-3 py-2 text-[0.95rem] text-text-main outline-none transition focus:border-brand-blue/45 focus:ring-0"
							/>
						</div>
					</div>

					<div class="flex flex-wrap items-center justify-end gap-3">
						<button
							type="button"
							class="inline-flex h-[42px] items-center justify-center rounded-[8px] border border-border bg-white px-4 py-2 text-[0.9rem] font-semibold text-brand-blue-dark transition hover:bg-surface-accent-blue"
							onclick={() => (isCorrectionFormOpen = false)}
						>
							Cancelar
						</button>
						<button
							type="submit"
							class="inline-flex h-[42px] items-center justify-center rounded-[8px] bg-brand-blue px-4 py-2 text-[0.9rem] font-semibold text-white transition hover:bg-brand-blue-dark"
						>
							Enviar propuesta
						</button>
					</div>
				</form>
			</section>
		{/if}

		<div class="grid gap-5 lg:grid-cols-[11rem_minmax(0,1fr)_11rem] lg:items-start lg:gap-8">
			<nav
				class="hidden font-ui lg:sticky lg:top-32 lg:block lg:max-h-[calc(100vh-10rem)] lg:overflow-y-auto lg:overscroll-contain lg:py-3 lg:pr-1 [scrollbar-width:thin]"
				aria-label="Navegación del texto BITESO"
			>
				<div class="grid gap-1 border-l-2 border-border-accent-blue pt-1 pb-8 pl-2">
					<a
						href="#biteso-text-start"
						aria-current={activeTextAnchor === 'biteso-text-start' ? 'location' : undefined}
						class={navLinkClass('biteso-text-start', true)}
						onclick={() => {
							activeTextAnchor = 'biteso-text-start';
						}}
					>
						Inicio
					</a>
					{#if hasTei}
						{#each teiNavigationGroups as group}
							<div class="mt-1.5 grid gap-1">
								<button
									type="button"
									class={navGroupButtonClass(group.id)}
									aria-label={localizeLiteral(isTeiNavigationGroupOpen(group.id) ? 'Plegar páginas' : 'Desplegar páginas')}
									aria-expanded={isTeiNavigationGroupOpen(group.id)}
									aria-controls={`tei-nav-group-${group.id}`}
									onclick={() => toggleTeiNavigationGroup(group.id)}
								>
									{#if isTeiNavigationGroupOpen(group.id)}
										<ChevronDown class="h-4 w-4" aria-hidden="true" />
									{:else}
										<ChevronRight class="h-4 w-4" aria-hidden="true" />
									{/if}
									<span data-i18n-skip>{group.label}</span>
								</button>
								{#if isTeiNavigationGroupOpen(group.id)}
									<div id={`tei-nav-group-${group.id}`} class={navGroupPanelClass}>
										{#each group.pages as mark}
											<a
												href={`#${mark.id}`}
												aria-current={activeTextAnchor === mark.id ? 'location' : undefined}
												class={navPageClass(mark.id)}
												onclick={() => {
													activeTextAnchor = mark.id;
												}}
											>
												<span data-i18n-skip>{mark.label}</span>
											</a>
										{/each}
									</div>
								{/if}
							</div>
						{/each}
					{:else}
						{#each textNavigationMarks as mark}
							<a
								href={`#${mark.id}`}
								aria-current={activeTextAnchor === mark.id ? 'location' : undefined}
								class={navMarkClass(mark)}
								onclick={() => {
									activeTextAnchor = mark.id;
								}}
							>
								<span data-i18n-skip>{mark.label}</span>
							</a>
						{/each}
					{/if}
				</div>
			</nav>

			<div
				class="mx-auto grid w-full max-w-[82ch] gap-4 px-0 font-reading text-base leading-[1.8] text-text-main md:px-[clamp(0.5rem,2.8vw,2.25rem)]"
			>
				{#if hasTei}
					{#if streamed && loading}
						<p role="status">Cargando el texto completo…</p>
					{:else if streamed && loadFailed}
						<p role="alert">
							No se ha podido cargar el texto completo.
							<button type="button" class="underline" onclick={() => retry++}>Volver a intentar</button>
							{localizeLiteral('o')} <a data-sveltekit-reload download href={'/biteso/' + data.biteso.id + '/archivo/txt'}>descargar el TXT</a>.
						</p>
					{/if}
					{#each readingPages as page, pageIndex}
						{#if isFirstTeiPageOfJornada(pageIndex)}
							<h2
								id={formatJornadaAnchorId(page, pageIndex)}
								class="mt-10 mb-1 scroll-mt-28 text-center font-ui text-[0.95rem] font-bold uppercase tracking-[0.08em] text-brand-blue-dark"
								data-i18n-skip
							>
								{page.jornada?.label}
							</h2>
						{/if}
						<section id={formatTeiPageAnchorId(page, pageIndex)} class="grid scroll-mt-28 gap-3" class:poliantea={streamed} data-i18n-skip>
							<h3 class="mt-8 mb-1 font-ui text-[0.82rem] font-bold uppercase tracking-[0.08em] text-text-accent-purple">
								{formatTeiPageLabel(page, pageIndex)}
							</h3>
							{#if streamed && page.html}{@html page.html}{/if}
							{#each page.blocks as block}
								{#if block.type === 'stage'}
									<p class="m-0 py-1 font-ui text-[0.92rem] leading-[1.65] text-text-soft italic" data-i18n-skip>
										{block.text}
									</p>
								{:else if block.type === 'note'}
									<p class="m-0 py-1 font-ui text-[0.86rem] leading-[1.55] text-text-soft" data-i18n-skip>
										{block.text}
									</p>
								{:else}
									<div
										class="grid gap-2 border-t border-border/60 pt-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6 lg:grid-cols-[12rem_minmax(0,1fr)]"
									>
										<div
											class="min-w-0 break-words font-ui text-[0.78rem] leading-[1.55] font-bold uppercase tracking-[0.06em] text-brand-blue-dark"
											data-i18n-skip
										>
											{block.speaker ?? ''}
											{#if block.addition}
												<span class="block font-medium normal-case tracking-normal text-text-accent-purple">
													{additionLabels[data.locale][block.addition]}
												</span>
											{/if}
										</div>
										<div class="grid gap-1.5">
											{#each block.lines ?? [] as line}
												<p
													class="m-0 leading-[1.75]"
													class:mb-3={line.kind === 'prose'}
													data-text-kind={line.kind ?? 'verse'}
													data-i18n-skip
												>
													{#each line.parts as part}
														<span class={part.unclear ? 'rounded-[4px] bg-[#fff1f3] px-0.5 text-[#b4233c]' : ''}>
															{part.text}
														</span>{' '}
													{/each}
												</p>
											{/each}
										</div>
									</div>
								{/if}
							{/each}
						</section>
					{/each}
				{:else}
					{#each textSegments as segment}
						{#if segment.type === 'jornada'}
							<h3
								id={segment.id}
								class="mt-10 mb-4 scroll-mt-28 text-center font-ui text-[0.88rem] font-bold uppercase tracking-[0.09em] text-text-accent-purple"
								data-i18n-skip
							>
								{segment.label}
							</h3>
						{:else}
							<p class="m-0 whitespace-pre-wrap" data-i18n-skip>{segment.text}</p>
						{/if}
					{/each}
				{/if}
			</div>

			<div class="hidden lg:block" aria-hidden="true"></div>
		</div>
	</section>
</div>

{#if isMobileMenuOpen}
	<!-- Sombra o panel para el menú móvil -->
	<div
		class="shadow-strong border-border fixed right-6 bottom-20 z-50 grid max-h-[calc(100vh-7rem)] w-[min(20rem,calc(100vw-3rem))] gap-1 overflow-y-auto overscroll-contain rounded-xl border bg-white pt-3 pr-3 pb-8 pl-3 font-ui [scrollbar-width:thin] lg:hidden"
	>
		<a
			href="#biteso-text-start"
			class={navLinkClass('biteso-text-start', true)}
			onclick={() => {
				activeTextAnchor = 'biteso-text-start';
				isMobileMenuOpen = false;
			}}
		>
			Inicio
		</a>
		{#if hasTei}
			{#each teiNavigationGroups as group}
				<div class="grid gap-1">
					<button
						type="button"
						class={navGroupButtonClass(group.id)}
						aria-label={localizeLiteral(isTeiNavigationGroupOpen(group.id) ? 'Plegar páginas' : 'Desplegar páginas')}
						aria-expanded={isTeiNavigationGroupOpen(group.id)}
						aria-controls={`tei-mobile-nav-group-${group.id}`}
						onclick={() => toggleTeiNavigationGroup(group.id)}
					>
						{#if isTeiNavigationGroupOpen(group.id)}
							<ChevronDown class="h-4 w-4" aria-hidden="true" />
						{:else}
							<ChevronRight class="h-4 w-4" aria-hidden="true" />
						{/if}
						<span data-i18n-skip>{group.label}</span>
					</button>
					{#if isTeiNavigationGroupOpen(group.id)}
						<div id={`tei-mobile-nav-group-${group.id}`} class={navGroupPanelClass}>
							{#each group.pages as mark}
								<a
									href={`#${mark.id}`}
									class={navPageClass(mark.id)}
									onclick={() => {
										activeTextAnchor = mark.id;
										isMobileMenuOpen = false;
									}}
								>
									<span data-i18n-skip>{mark.label}</span>
								</a>
							{/each}
						</div>
					{/if}
				</div>
			{/each}
		{:else}
			{#each textNavigationMarks as mark}
				<a
					href={`#${mark.id}`}
					class={navLinkClass(mark.id)}
					onclick={() => {
						activeTextAnchor = mark.id;
						isMobileMenuOpen = false;
					}}
				>
					<span data-i18n-skip>{mark.label}</span>
				</a>
			{/each}
		{/if}
	</div>
{/if}

<button
	type="button"
	class="shadow-strong hover:bg-brand-blue-dark focus-visible:ring-brand-blue-dark fixed right-6 bottom-6 z-50 grid h-12 w-12 place-items-center rounded-full bg-brand-blue text-white transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none lg:hidden"
	aria-label={localizeLiteral(isMobileMenuOpen ? 'Cerrar navegación del texto' : 'Abrir navegación del texto')}
	aria-expanded={isMobileMenuOpen}
	onclick={() => (isMobileMenuOpen = !isMobileMenuOpen)}
>
	{#if isMobileMenuOpen}
		<X class="h-[1.4rem] w-[1.4rem] stroke-[2.5px]" />
	{:else}
		<List class="h-[1.4rem] w-[1.4rem] stroke-[2.5px]" />
	{/if}
</button>

<style>
	.poliantea {
		content-visibility: auto;
		contain-intrinsic-size: auto 95rem;
		overflow-wrap: anywhere;
		min-width: 0;
	}
	.poliantea :global(p) {
		color: #000;
		margin: 0;
		line-height: 1.75;
		white-space: pre-wrap;
	}
	.poliantea :global(.translation) {
		color: var(--color-brand-blue, #0d3f91);
	}
	.poliantea :global(p.translation) {
		margin: -0.45rem 0 0.75rem;
	}
	@media print {
		.poliantea {
			content-visibility: visible;
		}
	}
</style>
