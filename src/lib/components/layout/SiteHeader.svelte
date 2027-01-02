<script lang="ts">
	import { page } from '$app/state';
	import ChevronDown from 'lucide-svelte/icons/chevron-down';
	import Languages from 'lucide-svelte/icons/languages';
	import Menu from 'lucide-svelte/icons/menu';
	import X from 'lucide-svelte/icons/x';
	import logoEtso from '$lib/assets/logos/logo-etso.png';
	import {
		getUiTranslations,
		localizePath,
		stripLocaleFromPath,
		SUPPORTED_LOCALES,
		type Locale
	} from '$lib/i18n';
	import { markLanguageChoice } from '$lib/utils/language-preference';
	import { newsLabels, newsPath } from '$lib/news';
	import { loadClientMemoryCache } from '$lib/utils/client-memory-cache';

	interface Props {
		locale?: Locale;
		unreadNews?: boolean;
	}

	let { locale = 'es', unreadNews = false }: Props = $props();
	const translations = $derived(getUiTranslations(locale));
	const navItems = $derived(translations.nav.items);
	const infoItems = $derived(translations.nav.infoItems);
	const languageOptions = $derived(
		SUPPORTED_LOCALES.map((optionLocale) => ({
			locale: optionLocale,
			code: optionLocale.toUpperCase(),
			name: getUiTranslations(optionLocale).localeName
		}))
	);
	const currentLanguage = $derived(languageOptions.find((option) => option.locale === locale) ?? languageOptions[0]);

	let desktopMoreInfoOpen = $state(false);
	let languageMenuOpen = $state(false);
	let mobileMenuOpen = $state(false);
	let mobileMoreInfoOpen = $state(false);
	let mobileMenuButton: HTMLButtonElement | null = null;
	let desktopMoreInfoElement: HTMLDetailsElement | null = null;
	let languageMenuElement: HTMLDetailsElement | null = null;

	const isActive = (href: string): boolean => {
		const path = stripLocaleFromPath(page.url.pathname);
		return path === href || path.startsWith(`${href}/`);
	};

	const isMoreInfoActive = (): boolean => {
		const path = stripLocaleFromPath(page.url.pathname);
		return path === '/mas-informacion' || infoItems.some((item) => isActive(item.href));
	};

	const preloadDataForHref = (href: string): 'off' | undefined =>
		href === '/examen-autorias' || href === '/texoro' || href === '/biteso' ? 'off' : undefined;

	const preloadForHref = (href: string): void => {
		if (typeof window === 'undefined') return;
		if (href === '/examen-autorias') {
			void loadClientMemoryCache('examen-autorias:stats', async () => {
				const response = await fetch('/api/examen-autorias/stats');
				if (!response.ok) throw new Error(`No se pudieron precargar los stats de Examen: ${response.status}`);
				return response.json() as Promise<unknown>;
			}).catch(() => {});
			return;
		}
		if (href !== '/texoro') return;
		void loadClientMemoryCache('texoro:stats', async () => {
			const response = await fetch('/api/texoro/stats');
			if (!response.ok) throw new Error(`No se pudieron precargar los stats de TEXORO: ${response.status}`);
			return response.json() as Promise<unknown>;
		}).catch(() => {});
	};

	const navLinkClass = (active: boolean): string =>
		`inline-flex whitespace-nowrap items-center border-b-2 px-1.5 min-[1330px]:px-2.5 py-2.5 text-[0.86rem] font-ui font-medium no-underline transition-colors hover:no-underline focus-visible:no-underline ${
			active
				? 'border-brand-purple text-brand-purple'
				: 'border-transparent text-brand-blue hover:border-border-accent-blue hover:text-brand-blue-dark'
		}`;

	const menuLinkClass = (active: boolean): string =>
		`block rounded-md border px-2.5 py-2 text-[0.86rem] font-ui font-medium text-brand-blue no-underline transition hover:no-underline focus-visible:no-underline ${
			active
				? 'border-transparent bg-surface-accent-purple text-brand-purple'
				: 'border-transparent hover:bg-surface-accent-blue'
		}`;

	const mobileLinkClass = (active: boolean): string =>
		`block rounded-card border px-4 py-2.5 text-[0.94rem] font-ui font-medium text-brand-blue no-underline transition hover:no-underline focus-visible:no-underline ${
			active
				? 'border-transparent bg-surface-accent-purple text-brand-purple'
				: 'border-border-accent-blue bg-white hover:bg-surface-accent-blue'
		}`;

	const mobileMoreInfoButtonClass = (active: boolean): string =>
		`mobile-header-tap-reset appearance-none flex w-full items-center justify-between rounded-card border px-4 py-2.5 text-left text-[0.94rem] font-ui font-medium text-brand-blue no-underline transition hover:no-underline focus-visible:no-underline ${
			active
				? 'border-transparent bg-surface-accent-purple text-brand-purple'
				: 'border-border-accent-blue bg-white hover:bg-surface-accent-blue focus:bg-white'
		}`;

	const languageOptionClass = (active: boolean): string =>
		`flex items-center justify-between gap-4 rounded-md px-3 py-2 text-[0.86rem] font-ui font-medium no-underline transition hover:no-underline focus-visible:no-underline ${
			active
				? 'bg-surface-accent-purple text-brand-purple'
				: 'text-brand-blue hover:bg-surface-accent-blue'
		}`;

	const currentPathForLocale = (targetLocale: Locale): string =>
		localizePath(`${page.url.pathname}${page.url.search}${page.url.hash}`, targetLocale);

	function closeMobileMenu(): void {
		mobileMenuOpen = false;
		mobileMoreInfoOpen = false;
	}

	function closeDesktopDropdown(): void {
		desktopMoreInfoOpen = false;
	}

	function closeLanguageMenu(): void {
		languageMenuOpen = false;
	}

	function blurAfterPointerActivation(event: MouseEvent): void {
		// Keep focus for keyboard activation (detail === 0), blur only pointer clicks/taps.
		if (event.detail === 0) return;
		const target = event.currentTarget;
		if (target instanceof HTMLElement) target.blur();
	}

	function handleWindowKeydown(event: KeyboardEvent): void {
		if (event.key !== 'Escape') return;
		if (!desktopMoreInfoOpen && !languageMenuOpen && !mobileMenuOpen && !mobileMoreInfoOpen) return;
		closeDesktopDropdown();
		closeLanguageMenu();
		if (mobileMenuOpen) mobileMenuButton?.focus({ preventScroll: true });
		closeMobileMenu();
	}

	function handleWindowClick(event: MouseEvent): void {
		const target = event.target;
		if (!(target instanceof Node)) return;

		if (desktopMoreInfoOpen && desktopMoreInfoElement && !desktopMoreInfoElement.contains(target)) {
			closeDesktopDropdown();
		}

		if (languageMenuOpen && languageMenuElement && !languageMenuElement.contains(target)) {
			closeLanguageMenu();
		}
	}

	$effect(() => {
		page.url.pathname;
		closeDesktopDropdown();
		closeLanguageMenu();
		closeMobileMenu();
	});
</script>

<svelte:window onkeydown={handleWindowKeydown} onclick={handleWindowClick} />

{#snippet newsDot()}
	{#if unreadNews}
		<span class="inline-flex items-center gap-1" data-i18n-skip>
			<span class="size-[7px] shrink-0 rounded-full bg-brand-purple" aria-hidden="true"></span>
			<span class="sr-only">{newsLabels[locale].unread}</span>
		</span>
	{/if}
{/snippet}

<header class="sticky top-0 z-20 border-b border-border-accent-blue bg-[rgba(255,255,255,0.94)] backdrop-blur-[6px]">
	<div class="mx-auto w-full max-w-[1440px] px-4 sm:px-5 lg:px-8">
		<div class="flex min-h-[var(--site-header-bar-height)] items-center justify-between gap-2 sm:gap-4">
			<a class="inline-flex min-w-0 items-center" href={localizePath('/', locale)}>
				<img class="block h-auto w-[6.6rem] max-w-full" src={logoEtso} alt="ETSO" />
			</a>

			<nav class="hidden min-w-0 items-center justify-end gap-0.5 font-ui min-[1180px]:flex" aria-label={translations.nav.primaryLabel}>
				{#each navItems as item}
					<a
						class={navLinkClass(isActive(item.href))}
						href={localizePath(item.href, locale)}
						data-sveltekit-preload-data={preloadDataForHref(item.href)}
						onpointerenter={() => {
							preloadForHref(item.href);
						}}
						onfocus={() => {
							preloadForHref(item.href);
						}}
						ontouchstart={() => {
							preloadForHref(item.href);
						}}
					>
						{item.label}
					</a>
				{/each}

				<details class="group relative" bind:open={desktopMoreInfoOpen} bind:this={desktopMoreInfoElement}>
					<summary
						class={`${navLinkClass(isMoreInfoActive())} list-none cursor-pointer gap-[0.4rem] [&::-webkit-details-marker]:hidden`}
					>
						{translations.nav.moreInfo}
						{@render newsDot()}
						<span class="inline-flex h-[0.44rem] w-[0.44rem] rotate-45 border-b-2 border-r-2 border-current transition-transform group-open:-rotate-[135deg]" aria-hidden="true"></span>
					</summary>
					<div class="absolute end-0 top-[calc(100%+0.35rem)] z-30 grid min-w-64 gap-1 rounded-card border border-border bg-white p-1.5 shadow-soft">
						{#each infoItems as item}
							<a
								class={menuLinkClass(isActive(item.href))}
								href={localizePath(item.href, locale)}
								onclick={() => {
									closeDesktopDropdown();
								}}
							>
								<span class="inline-flex items-center gap-2">
									{item.label}
									{#if item.href === newsPath}{@render newsDot()}{/if}
								</span>
							</a>
						{/each}
					</div>
				</details>
			</nav>

			<div class="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
				{#if locale !== 'es'}
					<a
						href={currentPathForLocale('es')}
						lang="es"
						hreflang="es"
						dir="ltr"
						data-i18n-skip
						data-i18n-preserve-locale
						data-sveltekit-preload-data="off"
						aria-label="Ver en español"
						title="Ver en español"
						onclick={markLanguageChoice}
						class="inline-flex h-10 items-center rounded-card bg-surface-accent-blue px-2.5 font-ui text-[0.84rem] font-semibold text-brand-blue no-underline transition hover:bg-brand-blue hover:text-white hover:no-underline focus-visible:outline-2 focus-visible:outline-brand-blue"
					>Español</a>
				{/if}
				<details class="group relative" bind:open={languageMenuOpen} bind:this={languageMenuElement}>
					<summary
						class="mobile-header-tap-reset inline-flex h-10 cursor-pointer list-none items-center gap-2 rounded-card border border-border-accent-blue bg-white/90 px-2 min-[390px]:px-3 font-ui text-[0.82rem] font-semibold tracking-[0.04em] text-brand-blue shadow-[0_1px_8px_rgba(13,63,145,0.08)] transition hover:bg-surface-accent-blue focus-visible:outline-2 focus-visible:outline-brand-blue/25 [&::-webkit-details-marker]:hidden"
						aria-label={translations.nav.languageSelector}
						onclick={closeMobileMenu}
						onmouseup={blurAfterPointerActivation}
					>
						<span class="hidden min-[360px]:block" aria-hidden="true"><Languages class="h-4 w-4" /></span>
						<span>{currentLanguage.code}</span>
						<ChevronDown class="h-3.5 w-3.5 transition-transform group-open:rotate-180" aria-hidden="true" />
					</summary>

					<nav
						id="language-selector-menu"
						class="absolute end-0 top-[calc(100%+0.35rem)] z-30 grid min-w-[11rem] gap-1 rounded-card border border-border bg-white p-1.5 shadow-soft"
						aria-label={translations.nav.languageSelector}
					>
						{#each languageOptions as option}
							<a
								class={languageOptionClass(option.locale === locale)}
								href={currentPathForLocale(option.locale)}
								hreflang={option.locale}
								data-sveltekit-preload-data="off"
								data-i18n-preserve-locale
								aria-current={option.locale === locale ? 'true' : undefined}
								aria-label={`${translations.nav.switchToLanguage} ${option.name}`}
								onclick={() => {
									markLanguageChoice();
									closeLanguageMenu();
								}}
							>
								<span data-i18n-skip lang={option.locale} dir="auto">{option.name}</span>
								<span class="text-[0.72rem] font-semibold tracking-[0.08em] opacity-70">{option.code}</span>
							</a>
						{/each}
					</nav>
				</details>

				<button
					type="button"
					bind:this={mobileMenuButton}
					class="mobile-header-tap-reset relative appearance-none inline-flex h-10 w-10 items-center justify-center rounded-card border border-border-accent-blue bg-white text-brand-blue transition hover:bg-surface-accent-blue focus-visible:outline-2 focus-visible:outline-brand-blue/25 min-[1180px]:hidden"
					aria-controls="mobile-primary-nav"
					aria-expanded={mobileMenuOpen ? 'true' : 'false'}
					aria-label={mobileMenuOpen ? translations.nav.closeMenu : [translations.nav.openMenu, unreadNews && newsLabels[locale].unread].filter(Boolean).join('. ')}
					onclick={() => {
						const next = !mobileMenuOpen;
						mobileMenuOpen = next;
						if (!next) mobileMoreInfoOpen = false;
					}}
					onmouseup={blurAfterPointerActivation}
				>
					{#if mobileMenuOpen}
						<X class="h-5 w-5" aria-hidden="true" />
					{:else}
						<Menu class="h-5 w-5" aria-hidden="true" />
						<span class="absolute end-1 top-1 flex" aria-hidden="true">{@render newsDot()}</span>
					{/if}
				</button>
			</div>
		</div>

		{#if mobileMenuOpen}
			<div id="mobile-primary-nav" class="mobile-nav-panel border-t border-border-accent-blue py-3 min-[1180px]:hidden">
				<nav class="grid gap-2 font-ui" aria-label={translations.nav.mobileLabel}>
					{#each navItems as item}
						<a
							class={`mobile-header-tap-reset ${mobileLinkClass(isActive(item.href))}`}
							href={localizePath(item.href, locale)}
							data-sveltekit-preload-data={preloadDataForHref(item.href)}
							onpointerenter={() => {
								preloadForHref(item.href);
							}}
							onfocus={() => {
								preloadForHref(item.href);
							}}
							ontouchstart={() => {
								preloadForHref(item.href);
							}}
							onclick={() => {
								closeMobileMenu();
							}}
						>
							{item.label}
						</a>
					{/each}

					<div class="grid gap-1">
						<button
							type="button"
							class={`mobile-more-info-trigger ${mobileMoreInfoButtonClass(isMoreInfoActive())}`}
							aria-expanded={mobileMoreInfoOpen ? 'true' : 'false'}
							aria-controls="mobile-more-info"
							onclick={() => {
								mobileMoreInfoOpen = !mobileMoreInfoOpen;
							}}
							onmouseup={blurAfterPointerActivation}
						>
							<span class="pointer-events-none inline-flex items-center gap-2">{translations.nav.moreInfo} {@render newsDot()}</span>
							<ChevronDown
								class={`pointer-events-none h-4 w-4 transition-transform ${mobileMoreInfoOpen ? 'rotate-180' : ''}`}
								aria-hidden="true"
							/>
						</button>

						{#if mobileMoreInfoOpen}
							<div id="mobile-more-info" class="mt-1 grid gap-1">
								{#each infoItems as item}
									<a
										class={`mobile-header-tap-reset ${menuLinkClass(isActive(item.href))}`}
										href={localizePath(item.href, locale)}
										onclick={() => {
											closeMobileMenu();
										}}
									>
										<span class="inline-flex items-center gap-2">
											{item.label}
											{#if item.href === newsPath}{@render newsDot()}{/if}
										</span>
									</a>
								{/each}
							</div>
						{/if}
					</div>
				</nav>
			</div>
		{/if}
	</div>
</header>

<style>
	header {
		--site-header-bar-height: 4.75rem;
	}

	.mobile-nav-panel,
	#language-selector-menu {
		max-height: calc(100vh - var(--site-header-bar-height) - 1px);
		max-height: calc(100dvh - var(--site-header-bar-height) - 1px);
		overflow-y: auto;
		overscroll-behavior-y: contain;
	}

	.mobile-header-tap-reset:focus-visible {
		outline: 2px solid var(--color-brand-blue);
		outline-offset: -2px;
	}

	@media (hover: none) and (pointer: coarse) {
		.mobile-header-tap-reset {
			-webkit-tap-highlight-color: transparent;
			appearance: none;
			-webkit-appearance: none;
			-webkit-touch-callout: none;
		}

		.mobile-header-tap-reset:focus:not(:focus-visible),
		.mobile-header-tap-reset:active:not(:focus-visible) {
			outline: none;
			box-shadow: none;
		}
	}

	/* The global reset `button { font: inherit; }` can override Tailwind font utilities.
	   Force this trigger to match mobile nav links exactly. */
	.mobile-more-info-trigger {
		font-family: var(--font-ui) !important;
		font-size: 15.04px !important; /* 0.94rem with 16px root */
		font-weight: 500 !important;
		line-height: 22.56px !important; /* 1.5 * 15.04px */
	}
</style>
