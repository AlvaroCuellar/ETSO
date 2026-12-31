<script lang="ts">
	import ArrowUpRight from 'lucide-svelte/icons/arrow-up-right';

	type DesktopOffset = 'up' | 'down' | 'none';

	interface Props {
		Icon: any;
		value: string | number;
		label: string;
		href?: string;
		ariaLabel?: string;
		desktopOffset?: DesktopOffset;
		loading?: boolean;
		progress: number;
	}

	let {
		Icon,
		value,
		label,
		href = undefined,
		ariaLabel = undefined,
		desktopOffset = 'none',
		progress,
		loading = false
	}: Props = $props();

	const valueId = $props.id();
	const formatter = new Intl.NumberFormat('es-ES');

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
		const cleaned = input.replace(/[^\d]/g, '');
		if (!cleaned) return null;
		const parsed = Number(cleaned);
		return Number.isFinite(parsed) ? parsed : null;
	};

	const target = $derived(parseNumericValue(value));
	const fullValue = $derived(target === null ? String(value) : formatter.format(target));
	const displayValue = $derived(
		target === null || progress === 1 ? fullValue : formatter.format(Math.floor(target * progress))
	);
</script>

{#if href}
	<a
		href={href}
		aria-label={ariaLabel}
		aria-describedby={loading ? undefined : valueId}
		class={`group ${`${cardBaseClass} ${offsetClass(desktopOffset)} ${interactiveOffsetClass(desktopOffset)} text-inherit no-underline hover:bg-surface hover:no-underline focus-visible:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue/20`.trim()}`}
	>
		<div class="flex w-full items-start justify-between gap-3">
			<div data-hero-icon class="inline-flex h-[2.2rem] w-[2.2rem] items-center justify-center text-text-accent-purple" aria-hidden="true">
				<Icon class="stat-drawing" />
			</div>
			<ArrowUpRight
				class="h-[1.05rem] w-[1.05rem] text-text-soft transition group-hover:text-brand-blue group-focus-visible:text-brand-blue"
				aria-hidden="true"
			/>
		</div>
		<div class="min-w-0" aria-busy={loading ? 'true' : 'false'}>
			{#if loading}
				<div class="h-[2.35rem] w-[6.5rem] max-w-full animate-pulse rounded-[8px] bg-surface-accent-blue" aria-hidden="true"></div>
			{:else}
				<div data-hero-count class="w-full max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-[clamp(1.55rem,8vw,2.35rem)] leading-none font-bold text-brand-blue-dark" aria-hidden="true">{displayValue}</div>
				<span id={valueId} class="sr-only">{fullValue}</span>
			{/if}
			<div class="font-ui text-[1.04rem] font-medium text-text-main">{label}</div>
		</div>
	</a>
{:else}
	<article class={`${cardBaseClass} ${offsetClass(desktopOffset)}`.trim()}>
		<div data-hero-icon class="inline-flex h-[2.2rem] w-[2.2rem] items-center justify-center text-text-accent-purple" aria-hidden="true">
			<Icon class="stat-drawing" />
		</div>
		<div class="min-w-0" aria-busy={loading ? 'true' : 'false'}>
			{#if loading}
				<div class="h-[2.35rem] w-[6.5rem] max-w-full animate-pulse rounded-[8px] bg-surface-accent-blue" aria-hidden="true"></div>
			{:else}
				<div data-hero-count class="w-full max-w-full overflow-hidden text-ellipsis whitespace-nowrap text-[clamp(1.55rem,8vw,2.35rem)] leading-none font-bold text-brand-blue-dark" aria-hidden="true">{displayValue}</div>
				<span class="sr-only">{fullValue}</span>
			{/if}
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
