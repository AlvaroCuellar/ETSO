<script lang="ts">
	import { dev } from '$app/environment';
	import { afterNavigate } from '$app/navigation';
	import ArrowRight from 'lucide-svelte/icons/arrow-right';
	import BookOpen from 'lucide-svelte/icons/book-open';
	import X from 'lucide-svelte/icons/x';
	import { localizePath, stripLocaleFromPath, type Locale } from '$lib/i18n';
	import { readPreferredLocale } from '$lib/utils/language-preference';

	import { latestNews as announcement, newsLabels, newsPath } from '$lib/news';

	let { locale, unread = $bindable(false) }: { locale: Locale; unread?: boolean } = $props();

	const published = Date.parse(announcement.published);
	const expires = published + 30 * 24 * 60 * 60 * 1000;
	const seenKey = 'etso:announcement-seen';
	const readKey = 'etso:announcement-read';
	const messages = {
		es: 'Hemos incorporado 13 polianteas a TEXORO y BITESO.',
		en: 'We’ve added 13 polyantheas to TEXORO and BITESO.',
		fr: 'Nous avons ajouté 13 polyanthées à TEXORO et BITESO.',
		pt: 'Adicionámos 13 polianteias ao TEXORO e à BITESO.',
		it: 'Abbiamo aggiunto 13 poliantee a TEXORO e BITESO.',
		de: 'TEXORO und BITESO enthalten jetzt 13 Polyantheen.',
		zh: 'TEXORO 和 BITESO 新增了 13 部类书。',
		ja: 'TEXORO と BITESO にポリアンテア 13 点を追加しました。',
		ko: 'TEXORO와 BITESO에 폴리안테아 13종을 추가했습니다.',
		ru: 'В TEXORO и BITESO добавлено 13 полиантей.',
		ar: 'أضفنا 13 موسوعة أدبية إلى TEXORO وBITESO.'
	} satisfies Record<Locale, string>;
	const labels = $derived(newsLabels[locale]);
	let visible = $state(false);

	function clearNotice() {
		visible = false;
		unread = false;
	}

	function acknowledge() {
		clearNotice();
		try {
			localStorage.setItem(readKey, announcement.id);
		} catch {
			// A browser may disable storage during a visit.
		}
	}

	function syncTabs(event: StorageEvent) {
		if (event.key === readKey && event.newValue === announcement.id) clearNotice();
	}

	afterNavigate(({ to }) => {
		clearNotice();
		if (!to) return;
		const url = to.url;
		const path = stripLocaleFromPath(url.pathname);
		if (dev && url.searchParams.get('banner') === announcement.id) {
			// Local design preview, independent of stored preferences.
			visible = unread = true;
			return;
		}

		const now = Date.now();
		if (now < published || now >= expires) return;
		if (path === newsPath || path === announcement.href) {
			acknowledge();
			return;
		}

		try {
			if (localStorage.getItem(readKey) === announcement.id) return;
			unread = true;
			if (localStorage.getItem(seenKey) === announcement.id) return;
			if (!['/', '/texoro', '/biteso'].includes(path) || url.search || url.hash) return;
			const preferred = readPreferredLocale();
			if (preferred && preferred !== locale) return;
			// An impression hides the banner on later visits, but leaves the menu dot.
			localStorage.setItem(seenKey, announcement.id);
			visible = true;
		} catch {
			clearNotice();
		}
	});
</script>

<svelte:window
	onstorage={syncTabs}
	onpageshow={(event) => {
		if (!event.persisted) return;
		visible = false;
		try {
			if (Date.now() >= expires || localStorage.getItem(readKey) === announcement.id) clearNotice();
		} catch {
			clearNotice();
		}
	}}
/>

{#if visible}
	<aside
		aria-label={labels.title}
		data-i18n-skip
		data-announcement={announcement.id}
		class="border-b border-border-accent-blue bg-surface-accent-blue/70 font-ui"
	>
		<div class="relative mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-4 px-4 pb-2.5 pt-1.5 text-sm leading-snug sm:px-5 md:min-h-13 md:flex-nowrap md:justify-center md:gap-x-5 md:px-16 md:py-2.5 md:text-[0.91rem]">
			<span class="inline-flex shrink-0 items-center gap-2 font-semibold text-brand-purple">
				<BookOpen size={18} strokeWidth={1.8} aria-hidden="true" />
				{labels.title}
			</span>
			<p class="order-last m-0 basis-full text-brand-blue-dark md:order-none md:basis-auto md:border-s md:border-border-accent-blue md:ps-5">
				{messages[locale]}
			</p>
			<a
				href={localizePath(announcement.href, locale)}
				class="me-9 inline-flex items-center gap-1.5 rounded-sm py-1.5 font-semibold text-brand-blue underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue md:me-0 md:shrink-0 md:py-1"
			>
				{labels.view}
				<ArrowRight size={16} aria-hidden="true" class="rtl:rotate-180" />
			</a>
			<button
				type="button"
				aria-label={labels.close}
				onclick={acknowledge}
				class="absolute end-1.5 top-0.5 grid size-11 place-items-center rounded-full border-0 bg-transparent text-brand-blue hover:bg-brand-blue/10 focus-visible:outline-2 focus-visible:outline-brand-blue sm:end-3 md:top-1/2 md:-translate-y-1/2 lg:end-6"
			>
				<X size={18} aria-hidden="true" />
			</button>
		</div>
	</aside>
{/if}
