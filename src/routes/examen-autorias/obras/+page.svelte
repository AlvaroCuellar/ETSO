<script lang="ts">
	import { translateGenre } from '$lib/i18n-genres';
	import Breadcrumbs from '$lib/components/ui/Breadcrumbs.svelte';
	import SeoHead from '$lib/components/seo/SeoHead.svelte';
	import { formatMessage, translateText } from '$lib/i18n';
	import { normalizePlainText } from '$lib/search/normalize';
	import {
		buildWorkTitleSearchText,
		formatDisplayWorkTitle,
		getWorkTitleSearchTerms
	} from '$lib/utils/format-display-work-title';
	import { formatTraditionalAttributionCompact } from '$lib/utils/traditional-attribution-phrase';

	import type { AttributionSet } from '$lib/domain/catalog';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const EXAMEN_OBRAS_SEO_DESCRIPTION =
		'Listado de obras disponibles en Examen de autorías, con fichas, atribuciones e informes estilométricos.';

	let query = $state('');

	const t = (value: string): string => translateText(data.locale, value);
	const formatTraditionalAttribution = (set: AttributionSet): string => {
		const attribution = formatTraditionalAttributionCompact(set, t('Desconocido'), { and: t('y'), or: t('o') });
		return attribution === 'Desconocido' ? t(attribution) : attribution;
	};

	const formatGenre = (genre: string): string => translateGenre(data.locale, genre.trim()) || translateText(data.locale, 'Sin género');

	const filteredWorks = $derived.by(() => {
		const terms = getWorkTitleSearchTerms(query);
		if (terms.length === 0) return data.works;

		return data.works.filter((work) => {
			const title = normalizePlainText(buildWorkTitleSearchText(work.title, work.titleVariants), false);
			return terms.every((term) => title.includes(term));
		});
	});
</script>

<SeoHead
	title="Obras de Examen de autorías"
	description={EXAMEN_OBRAS_SEO_DESCRIPTION}
	path="/examen-autorias/obras"
/>

<div class="grid gap-6">
	<Breadcrumbs
		items={[
			{ label: 'Inicio', href: '/' },
			{ label: 'Examen de autorías', href: '/examen-autorias' },
			{ label: 'Obras' }
		]}
	/>

	<section class="grid gap-3">
		<h1 class="m-0 font-ui text-[clamp(1.8rem,3vw,2.35rem)] font-bold leading-[1.12] text-brand-blue-dark">Obras</h1>
		<p class="m-0 leading-[1.65] text-text-main">
			Listado alfabético de las obras disponibles en Examen de autorías. Usa el buscador para localizar una obra y entrar directamente en su ficha.
		</p>
		<p class="m-0 text-[0.92rem] font-medium text-text-soft">
			{formatMessage(data.locale, 'Obras visibles: {count} de {total}', { count: filteredWorks.length, total: data.works.length })}
		</p>
	</section>

	<section class="grid gap-4">
		<label class="grid gap-1 text-[0.86rem] text-text-soft" for="examen-obras-query">
			<span class="font-ui font-semibold uppercase tracking-[0.04em]">Buscar obra</span>
			<input
				id="examen-obras-query"
				type="search"
				placeholder="Ej: La monja alférez, El castigo sin venganza..."
				class="w-full rounded-md border border-border bg-white px-3 py-2 text-[0.95rem] text-text-main"
				bind:value={query}
			/>
		</label>

		{#if filteredWorks.length === 0}
			<p class="m-0 italic text-text-soft">No hay obras que coincidan con la búsqueda.</p>
		{:else}
			<div class="overflow-hidden bg-[rgba(255,255,255,0.52)]">
				<div class="divide-y divide-[rgba(0,51,167,0.08)]">
					{#each filteredWorks as work}
						<a
							href={`/obras/${work.slug}`}
							class="grid gap-1 px-4 py-3 text-inherit no-underline transition hover:bg-[rgba(237,242,255,0.7)] hover:no-underline md:px-5"
						>
							<p class="m-0 font-ui text-[0.99rem] leading-[1.45] text-brand-blue-dark">
								<span data-i18n-skip class="font-semibold">{formatDisplayWorkTitle(work.title)}</span>
								<span class="mx-1.5 text-text-soft/70">·</span>
								<span class="font-normal text-text-main" data-i18n-skip>{formatTraditionalAttribution(work.traditionalAttribution)}</span>
								<span class="mx-1.5 text-text-soft/70">·</span>
								<span class="font-normal text-text-soft">{formatGenre(work.genre)}</span>
							</p>
							{#if work.titleVariants.length > 0}
								<p class="m-0 text-[0.92rem] leading-[1.5] text-text-soft">
									{#each work.titleVariants as variante, index}
										<span data-i18n-skip class="italic">{formatDisplayWorkTitle(variante)}</span>
										{#if index < work.titleVariants.length - 1}
											<span class="mx-1 not-italic text-text-soft/65">|</span>
										{/if}
									{/each}
								</p>
							{/if}
						</a>
					{/each}
				</div>
			</div>
		{/if}
	</section>
</div>
