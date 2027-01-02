<script lang="ts">
	import { page } from '$app/state';
	import { DEFAULT_LOCALE } from '$lib/i18n';
	import BookOpen from 'lucide-svelte/icons/book-open';
	import Search from 'lucide-svelte/icons/search';
	import ArrowUpRight from 'lucide-svelte/icons/arrow-up-right';

	type DesktopOffset = 'up' | 'down' | 'none';

	interface Props {
		Icon: any;
		value: string | number;
		label: string;
		href?: string;
		ariaLabel?: string;
		desktopOffset?: DesktopOffset;
	}

	let {
		Icon,
		value,
		label,
		href = undefined,
		ariaLabel = undefined,
		desktopOffset = 'none'
	}: Props = $props();

	// Follow the edges of the original icons with one pen. A separator
	// marks a short return along an already drawn segment, without lifting it.
	const route = $derived(Icon === BookOpen
		? 'M12 21a3 3 0 0 0-3-3H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4a4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3V7'
		: Icon === Search
		? 'M21 21L16.657 16.657A8 8 0 1 0 5.343 5.343A8 8 0 1 0 16.657 16.657'
		: 'M2 22L5.293 18.707A1 1 0 0 1 5 18V11.328A2 2 0 0 1 5.586 9.914L11.75 3.75A6 6 0 0 1 20.24 12.24L14.086 18.412A2 2 0 0 1 12.67 19H6A1 1 0 0 1 5.293 18.707L9 15H17.49|H9|L16 8'
	);

	const valueId = $props.id();
	const locale = $derived(page.data.locale ?? DEFAULT_LOCALE);
	const formatter = $derived(new Intl.NumberFormat(locale === 'es' ? 'es-ES' : locale));

	const offsetClass = (offset: DesktopOffset): string => {
		if (offset === 'up') return 'min-[1201px]:-translate-y-[14px]';
		if (offset === 'down') return 'min-[1201px]:translate-y-[14px]';
		return '';
	};

	const interactiveOffsetClass = (offset: DesktopOffset): string => {
		if (offset === 'up') return 'hover:-translate-y-[2px] focus-visible:-translate-y-[2px] min-[1201px]:hover:-translate-y-[18px] min-[1201px]:focus-visible:-translate-y-[18px]';
		if (offset === 'down') return 'hover:-translate-y-[2px] focus-visible:-translate-y-[2px] min-[1201px]:hover:translate-y-[10px] min-[1201px]:focus-visible:translate-y-[10px]';
		return 'hover:-translate-y-[2px] focus-visible:-translate-y-[2px]';
	};

	const cardBaseClass =
		'flex min-h-[142px] flex-col items-start gap-[0.65rem] rounded-[10px] bg-white px-[1rem] pb-[1rem] pt-[1.15rem] shadow-[0_8px_20px_rgba(25,37,77,0.08)] transition sm:min-h-[158px] sm:px-[1.1rem] sm:pb-[1.1rem] sm:pt-[1.25rem]';

	const parseNumericValue = (input: string | number): number | null => {
		if (typeof input === 'number' && Number.isFinite(input)) return input;
		if (typeof input !== 'string') return null;
		const cleaned = input
			.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
			.replace(/[^\d]/g, '');
		if (!cleaned) return null;
		const parsed = Number(cleaned);
		return Number.isFinite(parsed) ? parsed : null;
	};

	const target = $derived(parseNumericValue(value));
	const fullValue = $derived(target === null ? String(value) : formatter.format(target));
</script>

{#snippet illustration()}
	<Icon class="stat-drawing">
		<path data-hero-line={route} display="none" />
	</Icon>
{/snippet}

{#if href}
	<a
		href={href}
		aria-label={ariaLabel}
		aria-describedby={valueId}
		class={`group ${`${cardBaseClass} ${offsetClass(desktopOffset)} ${interactiveOffsetClass(desktopOffset)} text-inherit no-underline hover:bg-surface hover:no-underline focus-visible:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue/20`.trim()}`}
	>
		<div class="flex w-full items-start justify-between gap-3">
			<div data-hero-icon class="inline-flex h-[2.2rem] w-[2.2rem] items-center justify-center text-text-accent-purple" aria-hidden="true">
				{@render illustration()}
			</div>
			<ArrowUpRight
				class="h-[1.05rem] w-[1.05rem] text-text-soft transition group-hover:text-brand-blue group-focus-visible:text-brand-blue"
				aria-hidden="true"
			/>
		</div>
		<div class="min-w-0">
			<div data-hero-count={target} class="w-full max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-[clamp(1.55rem,8vw,2.35rem)] leading-none font-bold text-brand-blue-dark" aria-hidden="true"><span>{fullValue}</span></div>
			<span id={valueId} class="sr-only">{fullValue}</span>
			<div class="font-ui text-[1.04rem] font-medium text-text-main">{label}</div>
		</div>
	</a>
{:else}
	<article class={`${cardBaseClass} ${offsetClass(desktopOffset)}`.trim()}>
		<div data-hero-icon class="inline-flex h-[2.2rem] w-[2.2rem] items-center justify-center text-text-accent-purple" aria-hidden="true">
			{@render illustration()}
		</div>
		<div class="min-w-0">
			<div data-hero-count={target} class="w-full max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-[clamp(1.55rem,8vw,2.35rem)] leading-none font-bold text-brand-blue-dark" aria-hidden="true"><span>{fullValue}</span></div>
			<span class="sr-only">{fullValue}</span>
			<div class="font-ui text-[1.04rem] font-medium text-text-main">{label}</div>
		</div>
	</article>
{/if}

<style>
	[data-hero-icon] :global(.stat-drawing) {
		width: 2.5rem;
		height: 2.5rem;
		max-width: none;
		flex: none;
		stroke-width: 1.75;
	}
	[data-hero-icon] :global(.lucide-search) {
		width: 2.625rem;
		height: 2.625rem;
		stroke-width: 1.67;
	}
</style>
