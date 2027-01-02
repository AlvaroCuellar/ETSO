<script lang="ts">
	import { tick, untrack } from 'svelte';
	import Breadcrumbs from '$lib/components/ui/Breadcrumbs.svelte';
	import CitationSuggestionCard from '$lib/components/ui/CitationSuggestionCard.svelte';
	import InlineActionButton from '$lib/components/ui/InlineActionButton.svelte';
	import LegalCard from '$lib/components/ui/LegalCard.svelte';
	import PageHero from '$lib/components/ui/PageHero.svelte';
	import SeoHead from '$lib/components/seo/SeoHead.svelte';
	import heroBg from '$lib/assets/heros/obra-bg.jpg';
	import { formatMessage, localizeUrl, translateText } from '$lib/i18n';
	import { formatPublicationDate } from '$lib/resource-publication-dates';
	import { formatDisplayWorkTitle } from '$lib/utils/format-display-work-title';
	import { formatTraditionalAttributionCompact } from '$lib/utils/traditional-attribution-phrase';
	import { buildSummaryCorrectionText } from '$lib/utils/summary-correction-text';
	import Download from 'lucide-svelte/icons/download';
	import PencilLine from 'lucide-svelte/icons/pencil-line';

	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form?: ActionData } = $props();
	const localizeLiteral = (value: string): string => translateText(data.locale, value);
	const displayWorkTitle = $derived.by(() => formatDisplayWorkTitle(data.work.title));
	const summaryPublicationDateLabel = $derived.by(() => {
		const labels = {
			es: 'Fecha de publicación del resumen',
			en: 'Summary publication date',
			fr: 'Date de publication du résumé',
			pt: 'Data de publicação do resumo',
			it: 'Data di pubblicazione del riassunto',
			de: 'Veröffentlichungsdatum der Zusammenfassung',
			zh: '摘要发布日期',
			ja: '要約の公開日',
			ko: '요약 공개일',
			ru: 'Дата публикации краткого содержания',
			ar: 'تاريخ نشر الملخص'
		} as const;
		return labels[data.locale] ?? labels.es;
	});
	const hasPublishedOn = $derived(data.publishedOn.trim().length > 0);
	const formattedPublishedOn = $derived.by(() => formatPublicationDate(data.publishedOn, data.locale));
	const seoDescription = $derived.by(() => {
		const descriptions = {
			es: `Resumen automático de ${displayWorkTitle}, obra del corpus de ETSO, como ayuda inicial para conocer su argumento y contenido.`,
			en: `Automatic summary of ${displayWorkTitle}, a work in the ETSO corpus, offered as a preliminary aid to understand its plot and content.`,
			fr: `Résumé automatique de ${displayWorkTitle}, œuvre du corpus ETSO, proposé comme aide préliminaire pour connaître son intrigue et son contenu.`,
			pt: `Resumo automático de ${displayWorkTitle}, obra do corpus do ETSO, oferecido como auxílio inicial para conhecer seu enredo e conteúdo.`,
			it: `Riassunto automatico di ${displayWorkTitle}, opera del corpus ETSO, offerto come aiuto preliminare per conoscerne trama e contenuto.`,
			de: `Automatische Zusammenfassung von ${displayWorkTitle}, einem Werk des ETSO-Korpus, als erste Orientierung zum Verständnis von Handlung und Inhalt.`,
			zh: `${displayWorkTitle} 的自动摘要，属于 ETSO 语料库作品，可作为了解情节和内容的初步辅助。`,
			ja: `${displayWorkTitle} の自動要約。ETSO コーパスの作品で、筋と内容を把握するための初期的な補助として提供されます。`,
			ko: `${displayWorkTitle}의 자동 요약입니다. ETSO 말뭉치 작품의 줄거리와 내용을 파악하기 위한 예비적 도움으로 제공됩니다.`,
			ru: `Автоматическое краткое содержание ${displayWorkTitle}, произведения корпуса ETSO, как предварительная помощь для понимания сюжета и содержания.`,
			ar: `ملخص آلي لعمل ${displayWorkTitle} من مجموعة نصوص ETSO، يقدَّم بوصفه مساعدة أولية لفهم الحبكة والمحتوى.`
		} as const;
		return descriptions[data.locale] ?? descriptions.es;
	});
	const summary = $derived(data.summary ?? {
		resumenBreve: [] as string[],
		resumenLargo: [] as string[],
		personajes: [] as Array<{ nombre: string; descripcion: string }>,
		espacios: [] as Array<{ nombre: string; descripcion: string }>,
		tematicas: [] as Array<{ tema: string; descripcion: string }>
	});
	const summaryError = $derived(data.summaryUnavailable ? localizeLiteral('No se pudo cargar el resumen. Inténtalo de nuevo más tarde.') : '');
	let isSummaryCorrectionFormOpen = $state(false);
	let summaryCorrectionTextarea = $state<HTMLTextAreaElement | null>(null);
	let summaryCorrectionText = $state(untrack(() => form?.summaryCorrectionProposal?.values?.proposedText ?? ''));
	let hasInitializedSummaryCorrectionText = $state(false);
	let lastSummaryCorrectionAlertMessage = '';
	let summaryCorrectionWorkId: string | undefined;
	const summaryCorrectionFeedback = $derived(form?.summaryCorrectionProposal);
	const resumenBreveText = $derived(summary.resumenBreve.join(' ').replace(/\s+/g, ' ').trim());
	const summaryNotice = $derived(formatMessage(
		data.locale,
		'A continuación se ofrece un resumen automático no revisado de la obra, generado con {model} a partir del texto disponible. Puede incluir errores y omisiones. Si detectas problemas o incoherencias, te agradecemos que contactes con nosotros para incorporar actualizaciones.',
		{ model: data.work.id.startsWith('TEXORO_') ? 'ChatGPT' : localizeLiteral('ChatGPT (modelo 5.4)') }
	));
	const summaryAuthor = $derived.by(() => {
		const attribution = data.work.traditionalAttribution;
		if (data.work.collectionSize && new Set(attribution.groups.flatMap((group) => group.members.map((member) => member.authorId))).size > 1) {
			return localizeLiteral('Varios');
		}
		return formatTraditionalAttributionCompact(attribution, localizeLiteral('Desconocido'), {
			and: localizeLiteral('y'), or: localizeLiteral('o')
		});
	});

	const summaryCitation =
		'Cuéllar, Álvaro. "Resúmenes asistidos por modelos de lenguaje para un vasto corpus de obras literarias del Siglo de Oro". En: <i>El teatro del Siglo de Oro en el horizonte de las humanidades digitales</i>. Peter Lang, 2026 (en prensa).';
	const summaryCitationPlainText = $derived(
		summaryCitation
			.replace(/<[^>]+>/g, '')
			.replace(/&nbsp;/g, ' ')
			.replace(/\s+/g, ' ')
			.trim()
	);
	const downloadFilename = $derived(`${data.work.slug || 'resumen-automatico'}-resumen.txt`);
	const hasDownloadableSummary = $derived(
		summary.resumenBreve.length > 0 ||
			summary.resumenLargo.length > 0 ||
			summary.personajes.length > 0 ||
			summary.espacios.length > 0 ||
			summary.tematicas.length > 0
	);
	const buildEditableSummaryText = (): string =>
		buildSummaryCorrectionText({
			shortSummary: resumenBreveText,
			resumenLargo: summary.resumenLargo,
			personajes: summary.personajes,
			espacios: summary.espacios,
			tematicas: summary.tematicas
		});

	const openSummaryCorrectionForm = async (): Promise<void> => {
		lastSummaryCorrectionAlertMessage = '';
		if (!summaryCorrectionText) summaryCorrectionText = buildEditableSummaryText();
		isSummaryCorrectionFormOpen = true;
		await tick();
		summaryCorrectionTextarea?.focus();
	};

	$effect.pre(() => {
		const workId = data.work.id;
		if (summaryCorrectionWorkId === workId) return;
		summaryCorrectionWorkId = workId;
		isSummaryCorrectionFormOpen = false;
		summaryCorrectionText = '';
		hasInitializedSummaryCorrectionText = false;
		lastSummaryCorrectionAlertMessage = '';
	});

	$effect(() => {
		if (!summaryCorrectionFeedback) return;
		if (!summaryCorrectionFeedback.ok) {
			if (summaryCorrectionFeedback.values) {
				summaryCorrectionText = summaryCorrectionFeedback.values.proposedText;
				hasInitializedSummaryCorrectionText = true;
			}
			isSummaryCorrectionFormOpen = true;
			return;
		}

		isSummaryCorrectionFormOpen = false;
		if (typeof window === 'undefined') return;
		if (lastSummaryCorrectionAlertMessage === summaryCorrectionFeedback.message) return;
		lastSummaryCorrectionAlertMessage = summaryCorrectionFeedback.message;
		window.alert(localizeLiteral(summaryCorrectionFeedback.message));
	});

	$effect(() => {
		if (summaryError || !hasDownloadableSummary || hasInitializedSummaryCorrectionText) return;
		summaryCorrectionText = buildEditableSummaryText();
		hasInitializedSummaryCorrectionText = true;
	});

	const buildDownloadedSummaryText = (): string => {
		const lines: string[] = [
			localizeLiteral('Gracias por descargar este resumen automático de ETSO.'),
			localizeLiteral('Si utilizas este resumen en una publicación, trabajo académico o material docente, por favor cita la siguiente referencia:'),
			'',
			summaryCitationPlainText,
			'',
			`${localizeLiteral('Obra resumida')}: ${displayWorkTitle}`,
			`${localizeLiteral('Atribución tradicional')}: ${summaryAuthor}`
		];
		if (hasPublishedOn) {
			lines.push(`${summaryPublicationDateLabel}: ${formattedPublishedOn}`);
		}
		lines.push(
			`${localizeLiteral('Texto descargado desde ETSO')}: ${localizeUrl(`/obras/${data.work.slug}/resumen`, data.locale)}`,
			'',
			'----------------------------------------',
			''
		);

		if (summary.resumenBreve.length > 0) {
			lines.push(localizeLiteral('Resumen automático breve').toLocaleUpperCase(data.locale), '');
			lines.push(resumenBreveText, '');
		}

		if (summary.resumenLargo.length > 0) {
			lines.push(localizeLiteral('Resumen automático amplio').toLocaleUpperCase(data.locale), '');
			lines.push(...summary.resumenLargo.flatMap((paragraph) => [paragraph, '']));
		}

		if (summary.personajes.length > 0) {
			lines.push(localizeLiteral('Personajes principales').toLocaleUpperCase(data.locale), '');
			for (const item of summary.personajes) {
				lines.push([item.nombre, item.descripcion].filter(Boolean).join(': '));
			}
			lines.push('');
		}

		if (summary.espacios.length > 0) {
			lines.push(localizeLiteral('Espacios principales').toLocaleUpperCase(data.locale), '');
			for (const item of summary.espacios) {
				lines.push([item.nombre, item.descripcion].filter(Boolean).join(': '));
			}
			lines.push('');
		}

		if (summary.tematicas.length > 0) {
			lines.push(localizeLiteral('Temáticas principales').toLocaleUpperCase(data.locale), '');
			for (const item of summary.tematicas) {
				lines.push([item.tema, item.descripcion].filter(Boolean).join(': '));
			}
			lines.push('');
		}

		return lines.join('\n').replace(/\n{4,}/g, '\n\n\n').trimEnd() + '\n';
	};

	const downloadSummary = () => {
		const blob = new Blob([buildDownloadedSummaryText()], {
			type: 'text/plain;charset=utf-8'
		});
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = downloadFilename;
		document.body.append(link);
		link.click();
		link.remove();
		URL.revokeObjectURL(url);
	};

</script>

<SeoHead
	title={`${localizeLiteral('Resumen automático de')} ${displayWorkTitle}`}
	preserveTitle
	description={seoDescription}
	path={`/obras/${data.work.slug}/resumen`}
/>

<div class="grid gap-6">
	<Breadcrumbs
		items={[
			{ label: 'Inicio', href: '/' },
			{
				label: data.work.inAuthorshipExam ? 'Examen de autorías' : 'TEXORO',
				href: data.work.inAuthorshipExam ? '/examen-autorias' : '/texoro'
			},
			{ label: 'Obras', href: data.work.inAuthorshipExam ? '/examen-autorias/obras' : '/texoro/obras' },
			{ label: displayWorkTitle, href: `/obras/${data.work.slug}`, preserveLabel: true },
			{ label: 'Resumen automático' }
		]}
	/>

	<div class="mx-auto grid w-full max-w-[1280px] gap-6">
		<PageHero compact eyebrow="Resumen automático" title={displayWorkTitle} subtitle={summaryAuthor} preserveTitle preserveSubtitle backgroundImage={heroBg} />

		<section class="grid gap-3" aria-label="Aviso y cita">
			{#if hasPublishedOn}
				<p class="m-0 font-ui text-[0.92rem] font-semibold text-text-soft" data-i18n-skip>
					{summaryPublicationDateLabel}: {formattedPublishedOn}
				</p>
			{/if}

			<LegalCard label="Aviso" class="w-full">
				<p data-i18n-skip>{summaryNotice}</p>
			</LegalCard>

			<CitationSuggestionCard class="w-full" citation={summaryCitation} allowHtml />

			<div class="flex min-w-0 max-w-full flex-wrap justify-end gap-3">
				<InlineActionButton
					type="button"
					icon={PencilLine}
					disabled={Boolean(summaryError) || !hasDownloadableSummary}
					ariaLabel="Proponer corrección"
					title="Proponer corrección"
					onclick={openSummaryCorrectionForm}
				>
					Proponer corrección
				</InlineActionButton>
				<InlineActionButton
					type="button"
					icon={Download}
					disabled={!hasDownloadableSummary}
					ariaLabel="Descargar resumen en TXT"
					title="Descargar TXT"
					onclick={downloadSummary}
				>
					Descargar TXT
				</InlineActionButton>
			</div>

			{#if isSummaryCorrectionFormOpen}
				<section
					class="grid gap-4 rounded-[8px] border border-border-accent-blue bg-surface-soft px-4 py-4 font-ui text-text-main sm:px-5"
					aria-labelledby="summary-correction-heading"
				>
					<div class="grid gap-2">
						<h3 id="summary-correction-heading" class="m-0 text-[1.05rem] font-bold text-brand-blue-dark">
							Proponer corrección
						</h3>
						<p class="m-0 text-[0.92rem] leading-[1.6] text-text-main">
							<span class="font-semibold" data-i18n-skip>{displayWorkTitle}</span>
						</p>
						<p class="m-0 w-full max-w-none text-[0.92rem] leading-[1.65] text-text-soft">
							ETSO ofrece resúmenes automáticos como ayuda inicial. Si has localizado una errata, una
							incoherencia o una mejora de redacción, puedes proponernos una modificación. La propuesta no
							se publicará automáticamente: será revisada antes de incorporarse. Si indicas tu nombre, tu
							contribución será reconocida en esta página. Puedes mantener todo el texto con las modificaciones
							que consideres o explicar directamente qué habría que mejorar en el comentario.
						</p>
					</div>

					{#if summaryCorrectionFeedback}
						<p
							class={`m-0 rounded-[8px] border px-3 py-2 text-[0.9rem] ${
								summaryCorrectionFeedback.ok
									? 'border-[#b9dec7] bg-[#f3fbf6] text-[#1f6b3a]'
									: 'border-[#f1c7cf] bg-[#fff6f8] text-[#972842]'
							}`}
							role="status"
						>
							{localizeLiteral(summaryCorrectionFeedback.message)}
						</p>
					{/if}

					<form method="POST" class="grid gap-4">
						<div class="absolute left-[-10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
							<label for="summary-correction-website">Sitio web</label>
							<input
								id="summary-correction-website"
								name="website"
								type="text"
								tabindex="-1"
								autocomplete="off"
							/>
						</div>

						<div class="grid gap-1.5">
							<label for="summary-correction-text" class="text-[0.86rem] font-semibold text-brand-blue-dark">
								Resumen propuesto <span class="font-normal text-text-soft">(opcional)</span>
							</label>
							<textarea
								id="summary-correction-text"
								name="proposed_text"
								lang="es"
								dir="ltr"
								bind:this={summaryCorrectionTextarea}
								bind:value={summaryCorrectionText}
								class="min-h-[26rem] w-full resize-y rounded-[8px] border border-border bg-white px-3 py-3 font-reading text-[1rem] leading-[1.7] text-text-main outline-none transition focus:border-brand-blue/45 focus:ring-0"
								data-i18n-skip
							></textarea>
						</div>

						<div class="grid gap-1.5">
							<label for="summary-correction-comment" class="text-[0.86rem] font-semibold text-brand-blue-dark">
								Comentario <span class="font-normal text-text-soft">(opcional)</span>
							</label>
							<textarea
								id="summary-correction-comment"
								name="contributor_comment"
								value={summaryCorrectionFeedback?.values?.contributorComment ?? ''}
								rows="4"
								maxlength="4000"
								class="w-full resize-y rounded-[8px] border border-border bg-white px-3 py-2 text-[0.95rem] leading-[1.55] text-text-main outline-none transition focus:border-brand-blue/45 focus:ring-0"
							></textarea>
						</div>

						<div class="grid gap-3 md:grid-cols-2">
							<div class="grid gap-1.5">
								<label for="summary-correction-name" class="text-[0.86rem] font-semibold text-brand-blue-dark">
									Nombre <span class="font-normal text-text-soft">(opcional)</span>
								</label>
								<input
									id="summary-correction-name"
									name="contributor_name"
								value={summaryCorrectionFeedback?.values?.contributorName ?? ''}
									type="text"
									maxlength="160"
									autocomplete="name"
									class="h-[44px] rounded-[8px] border border-border bg-white px-3 py-2 text-[0.95rem] text-text-main outline-none transition focus:border-brand-blue/45 focus:ring-0"
								/>
							</div>
							<div class="grid gap-1.5">
								<label for="summary-correction-email" class="text-[0.86rem] font-semibold text-brand-blue-dark">
									Email <span class="font-normal text-text-soft">(opcional)</span>
								</label>
								<input
									id="summary-correction-email"
									name="contributor_email"
								value={summaryCorrectionFeedback?.values?.contributorEmail ?? ''}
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
								onclick={() => (isSummaryCorrectionFormOpen = false)}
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
		</section>

		<div class="grid gap-8">
			<section class="grid gap-3">
				<h2 class="m-0 text-[1.25rem] font-semibold leading-[1.2] text-brand-blue-dark">Resumen automático breve</h2>
				{#if summaryError}
					<p class="m-0 rounded-[9px] border border-[#f3c0ca] bg-[#fff5f7] px-3 py-2 text-[#8f1e36]">{summaryError}</p>
				{:else if summary.resumenBreve.length > 0}
					<p class="m-0 text-base leading-[1.68] text-[#2f465c]" lang="es" dir="ltr" data-i18n-skip>{resumenBreveText}</p>
				{:else}
					<p class="m-0 italic text-[#546b82]">No disponible.</p>
				{/if}
			</section>

			<section class="grid gap-3">
				<h2 class="m-0 text-[1.25rem] font-semibold leading-[1.2] text-brand-blue-dark">Resumen automático amplio</h2>
				{#if summaryError}
					<p class="m-0 rounded-[9px] border border-[#f3c0ca] bg-[#fff5f7] px-3 py-2 text-[#8f1e36]">{summaryError}</p>
				{:else if summary.resumenLargo.length > 0}
					<div class="grid gap-3">
						{#each summary.resumenLargo as paragraph}
							<p class="m-0 text-base leading-[1.68] text-[#2f465c]" lang="es" dir="ltr" data-i18n-skip>{paragraph}</p>
						{/each}
					</div>
				{:else}
					<p class="m-0 italic text-[#546b82]">No disponible.</p>
				{/if}
			</section>

			<section class="grid gap-3">
				<h2 class="m-0 text-[1.25rem] font-semibold leading-[1.2] text-brand-blue-dark">Personajes principales</h2>
				{#if summary.personajes.length > 0}
					<div class="grid gap-2">
						{#each summary.personajes as item}
							<article class="border-b border-[rgba(0,51,167,0.14)] py-2 last:border-b-0" lang="es" dir="ltr" data-i18n-skip>
								{#if item.nombre}
									<h3 class="m-0 mb-1 text-base font-semibold leading-[1.28] text-[#20354b]">{item.nombre}</h3>
								{/if}
								{#if item.descripcion}
									<p class="m-0 leading-[1.62] text-[#355069]">{item.descripcion}</p>
								{/if}
							</article>
						{/each}
					</div>
				{:else}
					<p class="m-0 italic text-[#546b82]">No disponible.</p>
				{/if}
			</section>

			{#if summary.espacios.length > 0}
				<section class="grid gap-3">
					<h2 class="m-0 text-[1.25rem] font-semibold leading-[1.2] text-brand-blue-dark">Espacios principales</h2>
					<div class="grid gap-2">
						{#each summary.espacios as item}
							<article class="border-b border-[rgba(0,51,167,0.14)] py-2 last:border-b-0" lang="es" dir="ltr" data-i18n-skip>
								{#if item.nombre}
									<h3 class="m-0 mb-1 text-base font-semibold leading-[1.28] text-[#20354b]">{item.nombre}</h3>
								{/if}
								{#if item.descripcion}
									<p class="m-0 leading-[1.62] text-[#355069]">{item.descripcion}</p>
								{/if}
							</article>
						{/each}
					</div>
				</section>
			{/if}

			<section class="grid gap-3">
				<h2 class="m-0 text-[1.25rem] font-semibold leading-[1.2] text-brand-blue-dark">Temáticas principales</h2>
				{#if summary.tematicas.length > 0}
					<div class="grid gap-2">
						{#each summary.tematicas as item}
							<article class="border-b border-[rgba(0,51,167,0.14)] py-2 last:border-b-0" lang="es" dir="ltr" data-i18n-skip>
								{#if item.tema}
									<h3 class="m-0 mb-1 text-base font-semibold leading-[1.28] text-[#20354b]">{item.tema}</h3>
								{/if}
								{#if item.descripcion}
									<p class="m-0 leading-[1.62] text-[#355069]">{item.descripcion}</p>
								{/if}
							</article>
						{/each}
					</div>
				{:else}
					<p class="m-0 italic text-[#546b82]">No disponible.</p>
				{/if}
			</section>
		</div>
	</div>
</div>
