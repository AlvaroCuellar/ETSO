<script lang="ts">
	import { translateGenre } from '$lib/i18n-genres';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { DEFAULT_LOCALE, formatMessage, translateText } from '$lib/i18n';
	import { isPersonAuthor } from '$lib/domain/catalog';
	import Plus from 'lucide-svelte/icons/plus';
	import X from 'lucide-svelte/icons/x';
	import HelpBubble from './HelpBubble.svelte';

	interface TokenOption {
		id: string;
		label: string;
		searchText?: string;
	}

	interface Props {
		label: string;
		placeholder: string;
		options: TokenOption[];
		preserveOptions?: boolean;
		selectedIds: string[];
		disabled?: boolean;
		helpText?: string;
		inputClass?: string;
		name?: string;
		selectedLabelSuffix?: string;
		onChange?: (nextIds: string[]) => void;
		onIntent?: () => void;
	}

	let {
		label,
		placeholder,
		options,
		preserveOptions = false,
		selectedIds,
		disabled = false,
		helpText = '',
		inputClass = 'js-static-multiselect',
		name = '',
		selectedLabelSuffix = '',
		onChange = () => {},
		onIntent = () => {}
	}: Props = $props();

	let wrapperElement = $state<HTMLDivElement | null>(null);
	let listboxElement = $state<HTMLDivElement | null>(null);
	let query = $state('');
	let isOpen = $state(false);
	let activeIndex = $state(-1);

	const normalizeForSearch = (value: string): string =>
		value
			.normalize('NFD')
			.replace(/[\u0300-\u036f]/g, '')
			.toLowerCase()
			.trim();

	const inputId = $derived.by(() => {
		const fallback = label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
		return `token-${name || fallback}`;
	});
	const helpId = $derived.by(() => `${inputId}-help`);
	const listboxId = $derived(`${inputId}-options`);
	const optionId = (index: number): string => `${listboxId}-${index}`;
	const selectedSet = $derived.by(() => new Set(selectedIds));
	const locale = $derived(page.data.locale ?? DEFAULT_LOCALE);
	// Titles and people are source data. Only localize categories and analysis statuses.
	const optionMap = $derived.by(() => {
		const translate = name === 'genero' || name === 'texoro-genero' ? translateGenre : translateText;
		return new Map(options.map(({ id, label }) => [
			id, preserveOptions && isPersonAuthor(id) ? label : translate(locale, label)
		] as const));
	});
	const normalizedQuery = $derived.by(() => normalizeForSearch(query));
	const showAddHint = $derived.by(() => selectedIds.length > 0 && query.trim() === '' && !disabled);
	const filteredOptions = $derived.by(() => {
		const baseOptions = options.filter((option) => !selectedSet.has(option.id));
		if (!normalizedQuery) return baseOptions.slice(0, 80);
		return baseOptions
			.filter((option) => {
				const source = option.searchText ?? option.label;
				if (normalizeForSearch(source).includes(normalizedQuery)) return true;
				const displayed = optionMap.get(option.id);
				return displayed !== undefined && displayed !== source && normalizeForSearch(displayed).includes(normalizedQuery);
			})
			.slice(0, 80);
	});
	const showListbox = $derived(isOpen && filteredOptions.length > 0);

	$effect(() => {
		if (!disabled) return;
		isOpen = false;
		activeIndex = -1;
		query = '';
	});

	onMount(() => {
		const handleDocumentClick = (event: MouseEvent): void => {
			if (!wrapperElement) return;
			const target = event.target as Node | null;
			if (target && wrapperElement.contains(target)) return;
			closeDropdown();
		};

		document.addEventListener('click', handleDocumentClick);
		return () => {
			document.removeEventListener('click', handleDocumentClick);
		};
	});

	const emitChange = (nextIds: string[]): void => {
		onChange(nextIds);
	};

	const addOption = (option: TokenOption): void => {
		if (selectedSet.has(option.id)) return;
		emitChange([...selectedIds, option.id]);
		query = '';
		closeDropdown();
	};

	const removeOption = (optionId: string): void => {
		if (!selectedSet.has(optionId)) return;
		emitChange(selectedIds.filter((id) => id !== optionId));
	};

	const removeLastOption = (): void => {
		if (selectedIds.length === 0) return;
		removeOption(selectedIds[selectedIds.length - 1]);
	};

	const openDropdown = (): void => {
		if (disabled) return;
		isOpen = true;
		activeIndex = -1;
	};

	const closeDropdown = (): void => {
		isOpen = false;
		activeIndex = -1;
	};

	const signalIntent = (): void => {
		if (disabled) return;
		onIntent();
	};

	const focusInput = (): void => {
		if (disabled) return;
		signalIntent();
		openDropdown();
		const input = wrapperElement?.querySelector('input');
		if (input) input.focus();
	};

	const handleInput = (event: Event): void => {
		signalIntent();
		query = (event.currentTarget as HTMLInputElement).value;
		isOpen = !disabled;
		activeIndex = -1;
	};

	const activateOption = (index: number): void => {
		activeIndex = index;
		const option = listboxElement?.children[index];
		if (!listboxElement || !(option instanceof HTMLElement)) return;

		const top = option.offsetTop;
		const bottom = top + option.offsetHeight;
		if (top < listboxElement.scrollTop) {
			listboxElement.scrollTop = top;
		} else if (bottom > listboxElement.scrollTop + listboxElement.clientHeight) {
			listboxElement.scrollTop = bottom - listboxElement.clientHeight;
		}
	};

	const handleKeyDown = (event: KeyboardEvent): void => {
		if (disabled) return;

		if (event.key === 'Backspace' && query.trim() === '' && selectedIds.length > 0) {
			event.preventDefault();
			removeLastOption();
			return;
		}

		if (!isOpen && (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ')) {
			event.preventDefault();
			signalIntent();
			openDropdown();
			return;
		}

		if (event.key === 'Escape' && isOpen) {
			event.preventDefault();
			event.stopPropagation();
			closeDropdown();
			return;
		}

		if (!showListbox) return;

		if (event.key === 'ArrowDown') {
			event.preventDefault();
			activateOption((activeIndex + 1) % filteredOptions.length);
			return;
		}

		if (event.key === 'ArrowUp') {
			event.preventDefault();
			activateOption(activeIndex <= 0 ? filteredOptions.length - 1 : activeIndex - 1);
			return;
		}

		if (event.key === 'Enter' || event.key === ' ') {
			if (activeIndex < 0 || activeIndex >= filteredOptions.length) return;
			event.preventDefault();
			addOption(filteredOptions[activeIndex]);
		}
	};
</script>

<div class="field-with-help filter-group">
	<div class="field-label-with-help">
		<label class="field-label" for={inputId}>{label}</label>
		{#if helpText}
			<HelpBubble id={helpId} label={label} text={helpText} />
		{/if}
	</div>

	<div 
		class="autocomplete-wrapper author-multiselect-wrapper" 
		class:is-disabled={disabled} 
		bind:this={wrapperElement}
		onclick={focusInput}
		onfocusout={(event) => {
			const next = event.relatedTarget;
			if (!(next instanceof Node) || !wrapperElement?.contains(next)) closeDropdown();
		}}
		role="presentation"
	>
		<div class="author-chips">
			{#each selectedIds as selectedId (selectedId)}
				{@const selectedLabel = optionMap.get(selectedId) ?? selectedId}
				<span class="author-chip">
					<span class="author-chip-label"><bdi data-i18n-skip>{selectedLabel}</bdi>{selectedLabelSuffix}</span>
					<button
						type="button"
						class="author-chip-remove"
						aria-label={formatMessage(locale, 'Quitar opción: {option}', { option: selectedLabel })}
						disabled={disabled}
						onclick={(e) => {
							e.stopPropagation();
							removeOption(selectedId);
						}}
					>
						<X />
					</button>
				</span>
			{/each}
			
			{#if showAddHint}
				<button 
					type="button" 
					class="author-add-hint" 
					aria-label="Añadir opción"
					disabled={disabled}
					onclick={(e) => {
						e.stopPropagation();
						focusInput();
					}}
				>
					<Plus />
				</button>
			{/if}
			<input
				id={inputId}
				type="text"
				role="combobox"
				aria-autocomplete="list"
				aria-expanded={showListbox}
				aria-controls={showListbox ? listboxId : undefined}
				aria-activedescendant={showListbox && filteredOptions[activeIndex] ? optionId(activeIndex) : undefined}
				class={inputClass}
				placeholder={selectedIds.length > 0 ? '' : placeholder}
				value={query}
				disabled={disabled}
				onfocus={() => {
					signalIntent();
					openDropdown();
				}}
				oninput={handleInput}
				onkeydown={handleKeyDown}
			/>
		</div>

		{#if showListbox}
			<div
				id={listboxId}
				class="autocomplete-dropdown"
				bind:this={listboxElement}
				role="listbox"
				aria-label={label}
			>
				{#each filteredOptions as option, index (option.id)}
					<button
						type="button"
						id={optionId(index)}
						role="option"
						tabindex="-1"
						aria-selected={index === activeIndex}
						class="autocomplete-item"
						class:active={index === activeIndex}
						onmouseenter={() => {
							activeIndex = index;
						}}
						onmousedown={(event) => event.preventDefault()}
						onclick={(event) => {
							event.stopPropagation();
							addOption(option);
						}}
					>
						<bdi data-i18n-skip>{optionMap.get(option.id) ?? option.label}</bdi>
					</button>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.field-with-help {
		position: relative;
		display: flex;
		min-width: 0;
		max-width: 100%;
		flex-direction: column;
		gap: 0.4rem;
	}

	.field-label-with-help {
		position: relative;
		display: inline-flex;
		width: 100%;
		min-width: 0;
		max-width: 100%;
		align-items: center;
		gap: 0.25rem;
		font-family: 'Roboto', sans-serif;
		font-size: 14px;
		font-weight: 600;
		color: var(--color-text-soft);
	}

	.field-label {
		min-width: 0;
	}

	.autocomplete-wrapper {
		position: relative;
		width: 100%;
		min-width: 0;
		max-width: 100%;
	}

	.author-multiselect-wrapper {
		border: 1px solid var(--color-border);
		border-radius: 10px;
		background: #ffffff;
		padding: 6px 12px;
		max-width: 100%;
		min-height: 42px;
		transition: border-color 0.2s cubic-bezier(0.4, 0, 0.2, 1);
	}

	.author-multiselect-wrapper:focus-within {
		border-color: rgba(13, 63, 145, 0.35); /* focus:border-brand-blue/35 */
	}

	.author-multiselect-wrapper.is-disabled {
		background: #f2f4f6;
		opacity: 0.8;
	}

	.author-chips {
		display: flex;
		min-width: 0;
		max-width: 100%;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}

	.author-chip {
		display: inline-flex;
		min-width: 0;
		max-width: 100%;
		align-items: center;
		gap: 6px;
		background: var(--color-surface-accent-purple);
		border: 0;
		color: var(--color-text-accent-purple);
		border-radius: 999px;
		padding: 4px 10px;
		font-size: 13px;
		font-weight: 500;
		line-height: 1;
	}

	.author-chip-label {
		min-width: 0;
		max-width: 100%;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.author-chip-remove {
		border: 0;
		background: transparent;
		color: inherit;
		cursor: pointer;
		padding: 0;
		width: 14px;
		height: 14px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex: 0 0 auto;
	}

	.author-chip-remove :global(svg) {
		width: 14px;
		height: 14px;
		stroke-width: 2.2;
		transition: opacity 0.2s;
	}

	.author-chip-remove:hover :global(svg) {
		opacity: 0.7;
	}

	.author-add-hint {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 20px;
		height: 20px;
		border: 0;
		border-radius: 999px;
		background: var(--color-surface-accent-purple);
		color: var(--color-text-accent-purple);
		flex: 0 0 auto;
		cursor: pointer;
		padding: 0;
		transition: opacity 0.2s;
	}

	.author-add-hint:hover {
		opacity: 0.8;
	}

	.author-add-hint :global(svg) {
		width: 14px;
		height: 14px;
		stroke-width: 2.2;
	}

	input.js-author-multiselect,
	input.js-static-multiselect {
		border: 0;
		box-shadow: none;
		min-width: 60px;
		max-width: 100%;
		flex: 1 1 0%;
		height: auto;
		padding: 4px 2px;
		font-size: 15px;
		color: var(--color-text-main);
		background: transparent;
	}

	input.js-author-multiselect::placeholder,
	input.js-static-multiselect::placeholder {
		font-size: 15px;
	}

	input.js-author-multiselect:focus,
	input.js-static-multiselect:focus {
		outline: none;
		box-shadow: none;
		border: 0;
	}

	.autocomplete-dropdown {
		position: absolute;
		top: calc(100% + 1px);
		left: 0;
		right: 0;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: 0 0 4px 4px;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
		max-height: 250px;
		max-width: 100%;
		overflow-x: hidden;
		overflow-y: auto;
		z-index: 25;
	}

	.autocomplete-item {
		display: block;
		width: 100%;
		padding: 10px 12px;
		cursor: pointer;
		border: 0;
		border-bottom: 1px solid #f0f0f0;
		font-size: 14px;
		text-align: start;
		overflow-wrap: anywhere;
		background: var(--color-surface);
	}

	.autocomplete-item:last-child {
		border-bottom: 0;
	}

	.autocomplete-item:hover,
	.autocomplete-item.active {
		background: var(--color-surface-accent-blue);
		color: var(--color-brand-blue-dark);
	}
</style>
