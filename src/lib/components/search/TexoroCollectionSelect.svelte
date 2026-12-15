<script lang="ts">
	import { tick } from 'svelte';
	import BookOpen from 'lucide-svelte/icons/book-open';
	import Check from 'lucide-svelte/icons/check';
	import ChevronDown from 'lucide-svelte/icons/chevron-down';
	import { localizePath, translateText, type Locale } from '$lib/i18n';
	import { TEXORO_COLLECTIONS } from '$lib/search/collections';
	import InlineActionButton from '$lib/components/ui/InlineActionButton.svelte';
	import HelpBubble from './HelpBubble.svelte';

	let { locale, value = $bindable('') }: { locale: Locale; value: string } = $props();

	const id = 'texoro-main-collection';
	const listId = `${id}-options`;
	const options = [{ id: '', label: 'Cualquiera', description: '' }, ...TEXORO_COLLECTIONS];
	const t = (text: string) => translateText(locale, text);
	const help = $derived(t('Limita la búsqueda a los textos de la colección seleccionada. Puedes combinarla con los demás filtros.'));
	const selectedIndex = $derived(Math.max(0, options.findIndex((option) => option.id === value)));
	const collectionPath = (slug: string) => localizePath(`/texoro/colecciones/${slug}`, locale);
	let wrapper: HTMLDivElement;
	let trigger: HTMLButtonElement;
	let list = $state<HTMLDivElement>();
	let open = $state(false);

	const focusOption = (index: number) => {
		const row = list?.children[Math.max(0, Math.min(options.length - 1, index))];
		row?.querySelector('button')?.focus({ preventScroll: true });
		row?.scrollIntoView({ block: 'nearest' });
	};

	const openMenu = async () => {
		open = true;
		await tick();
		focusOption(selectedIndex);
	};

	const closeMenu = () => {
		open = false;
		trigger.focus({ preventScroll: true });
	};

	const closeOutside = (event: Event) => {
		if (open && event.target instanceof Node && !wrapper.contains(event.target)) open = false;
	};

	const handleKeydown = (event: KeyboardEvent, index: number) => {
		switch (event.key) {
			case 'ArrowDown':
			case 'ArrowUp':
				event.preventDefault();
				if (open) focusOption(index + (event.key === 'ArrowDown' ? 1 : -1));
				else void openMenu();
				break;
			case 'Home':
			case 'End':
				if (!open) break;
				event.preventDefault();
				focusOption(event.key === 'Home' ? 0 : options.length - 1);
				break;
			case 'Escape':
				if (open) {
					event.preventDefault();
					event.stopPropagation();
					closeMenu();
				}
				break;
		}
	};
</script>

<svelte:window onpointerdown={closeOutside} onfocusin={closeOutside} />

<div class="flex w-full flex-wrap items-center gap-3 md:w-auto">
	<span class="inline-flex items-center gap-1.5">
		<label id={`${id}-label`} for={id} class="text-[0.88rem] font-semibold text-brand-blue-dark">{t('Colección')}</label>
		<HelpBubble id={`${id}-help`} label="Colección" text={help} />
	</span>
	<div bind:this={wrapper} class="relative w-full md:w-52">
		<button
			bind:this={trigger}
			{id}
			type="button"
			aria-haspopup="dialog"
			aria-expanded={open}
			aria-controls={open ? listId : undefined}
			aria-labelledby={`${id}-label ${id}-value`}
			aria-describedby={`${id}-help`}
			title={help}
			class="flex h-[42px] w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-border bg-white px-3 text-start text-[15px] text-text-main outline-none transition focus:border-brand-blue/35"
			onclick={() => open ? closeMenu() : openMenu()}
			onkeydown={(event) => handleKeydown(event, selectedIndex)}
		>
			<span id={`${id}-value`} class="min-w-0 truncate">{t(options[selectedIndex].label)}</span>
			<ChevronDown class="size-4 shrink-0 text-text-soft" aria-hidden="true" />
		</button>
		{#if open}
			<div
				bind:this={list}
				id={listId}
				role="dialog"
				aria-labelledby={`${id}-label`}
				class="absolute end-0 top-[calc(100%+0.375rem)] z-30 max-h-[min(30rem,60dvh)] w-full overflow-auto overscroll-contain rounded-[10px] border border-border bg-white p-1 shadow-soft md:w-[26rem] lg:start-0 lg:end-auto"
			>
				{#each options as option, index (option.id)}
					<div class="flex items-center gap-1 rounded-md pe-2 hover:bg-surface-accent-blue focus-within:bg-surface-accent-blue">
						<button
							type="button"
							aria-pressed={index === selectedIndex}
							aria-labelledby={`${listId}-${index}-label`}
							aria-describedby={option.description ? `${listId}-${index}-description` : undefined}
							class="flex min-w-0 flex-1 cursor-pointer items-start justify-between gap-2 rounded-md border-0 bg-transparent px-3 py-2 text-start focus-visible:outline-brand-blue"
							onclick={() => { value = option.id; closeMenu(); }}
							onkeydown={(event) => handleKeydown(event, index)}
						>
							<span>
								<span id={`${listId}-${index}-label`} class="block text-sm font-semibold text-brand-blue-dark">{t(option.label)}</span>
								{#if option.description}
									<span id={`${listId}-${index}-description`} class="mt-0.5 block text-xs leading-snug text-text-soft">{t(option.description)}</span>
								{/if}
							</span>
							{#if index === selectedIndex}
								<Check class="mt-0.5 size-4 shrink-0 text-brand-blue" aria-hidden="true" />
							{/if}
						</button>
						{#if option.id}
							<a
								href={collectionPath(option.id)}
								aria-label={`${t('Visitar colección')} · ${t(option.label)}`}
								data-sveltekit-preload-data="tap"
								onkeydown={(event) => handleKeydown(event, index)}
								class="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-[8px] border border-border-accent-blue bg-white px-2.5 py-1.5 font-ui text-xs font-semibold text-brand-blue no-underline hover:bg-surface-soft hover:no-underline focus-visible:outline-brand-blue"
							>
								<BookOpen class="size-3.5" aria-hidden="true" />
								{t('Visitar')}
							</a>
						{/if}
					</div>
				{/each}
			</div>
		{/if}
	</div>
	{#if selectedIndex > 0}
		<InlineActionButton href={collectionPath(value)} icon={BookOpen} preloadData="tap">
			{t('Visitar colección')}
		</InlineActionButton>
	{/if}
</div>
