<script lang="ts">
	import { translateGenre } from '$lib/i18n-genres';
	import Breadcrumbs from '$lib/components/ui/Breadcrumbs.svelte';
	import SeoHead from '$lib/components/seo/SeoHead.svelte';
	import InlineActionButton from '$lib/components/ui/InlineActionButton.svelte';
	import Search from 'lucide-svelte/icons/search';
	import { formatMessage, localizePath, translateText, type Locale } from '$lib/i18n';
	import { normalizePlainText } from '$lib/search/normalize';
	import {
		buildWorkTitleSearchText,
		formatDisplayWorkTitle
	} from '$lib/utils/format-display-work-title';
	import { formatTraditionalAttributionCompact } from '$lib/utils/traditional-attribution-phrase';

	import type { AttributionSet } from '$lib/domain/catalog';
	import type { TEXORO_COLLECTIONS } from '$lib/search/collections';
	import type { TexoroWorkListItem } from '$lib/search/texoro-works-list';

	interface Props {
		locale: Locale;
		works: TexoroWorkListItem[];
		collection?: (typeof TEXORO_COLLECTIONS)[number];
	}

	let { locale, works, collection }: Props = $props();
	const TEXORO_OBRAS_SEO_DESCRIPTION =
		'Listado de obras indexadas en TEXORO, con acceso a sus fichas y metadatos.';

	let query = $state('');

	const normalizeFilterText = (value: string): string =>
		normalizePlainText(value, false).replace(/\s+/g, ' ').trim();

	const t = (value: string): string => translateText(locale, value);
	const heading = $derived(collection ? t(collection.label) : t('Obras'));
	const formatTraditionalAttribution = (set: AttributionSet): string => {
		const attribution = formatTraditionalAttributionCompact(set, t('Desconocido'), { and: t('y'), or: t('o') });
		return attribution === 'Desconocido' ? t(attribution) : attribution;
	};

	const formatGenre = (genre: string): string => genre.trim() || 'Sin género';

	const filteredWorks = $derived.by(() => {
		const normalizedQuery = normalizeFilterText(query);
		if (!normalizedQuery) return works;

		return works.filter((work) => {
			const haystack = normalizeFilterText(buildWorkTitleSearchText(work.title, work.titleVariants));
			return haystack.includes(normalizedQuery);
		});
	});
</script>

<SeoHead
	title={collection ? `${heading} · TEXORO` : 'Obras de TEXORO'}
	description={collection?.description ?? TEXORO_OBRAS_SEO_DESCRIPTION}
	path={collection ? `/texoro/colecciones/${collection.id}` : '/texoro/obras'}
/>

<div class="grid gap-6">
	<Breadcrumbs
		items={[
			{ label: 'Inicio', href: '/' },
			{ label: 'TEXORO', href: '/texoro' },
			{ label: heading }
		]}
	/>

	<section class="grid gap-3">
		<h1 class="m-0 font-ui text-[clamp(1.8rem,3vw,2.35rem)] font-bold leading-[1.12] text-brand-blue-dark">{heading}</h1>
		<p class="m-0 leading-[1.65] text-text-main">
			{#if collection}
				{t(collection.description)}
			{:else}
				Listado alfabético de las obras indexadas en TEXORO. Usa el buscador para localizar una obra y entrar directamente en su ficha.
			{/if}
		</p>
		<div class="flex flex-wrap items-center justify-between gap-3">
			<p class="m-0 text-[0.92rem] font-medium text-text-soft">
				{formatMessage(locale, 'Obras visibles: {count} de {total}', { count: filteredWorks.length, total: works.length })}
			</p>
			{#if collection}
				<InlineActionButton
					href={localizePath(`/texoro?coleccion=${collection.id}`, locale)}
					icon={Search}
				>
					{t('Buscar en esta colección')}
				</InlineActionButton>
			{/if}
		</div>
	</section>

	<section class="grid gap-4">
		<label class="grid gap-1 text-[0.86rem] text-text-soft" for="texoro-obras-query">
			<span class="font-ui font-semibold uppercase tracking-[0.04em]">Buscar obra</span>
			<input
				id="texoro-obras-query"
				type="search"
				placeholder={collection ? t('Buscar por título') : t('Ej: La monja alférez, El castigo sin venganza...')}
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
							href={localizePath(`/obras/${work.slug}`, locale)}
							class="grid gap-1 px-4 py-3 text-inherit no-underline transition hover:bg-[rgba(237,242,255,0.7)] hover:no-underline md:px-5"
						>
							<p class="m-0 font-ui text-[0.99rem] leading-[1.45] text-brand-blue-dark">
								<span data-i18n-skip class="font-semibold">{formatDisplayWorkTitle(work.title)}</span>
								<span class="mx-1.5 text-text-soft/70">·</span>
								<span class="font-normal text-text-main" data-i18n-skip>{work.collectionSize && new Set(work.traditionalAttribution.groups.flatMap((group) => group.members.map((member) => member.authorId))).size > 1 ? t('Varios autores') : formatTraditionalAttribution(work.traditionalAttribution)}</span>
								<span class="mx-1.5 text-text-soft/70">·</span>
								<span class="font-normal text-text-soft" data-i18n-skip>{translateText(locale, work.generalGenre || 'Teatro')} · {translateGenre(locale, formatGenre(work.genre))}</span>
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
