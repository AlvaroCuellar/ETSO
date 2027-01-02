<script lang="ts">
	import { page } from '$app/state';
	import { getLocaleFromPath, translateText } from '$lib/i18n';

	const locale = $derived(getLocaleFromPath(page.url.pathname));
	const message = $derived.by(() => {
		const detail = page.error?.message;
		if (detail && detail !== 'Not Found' && detail !== 'Internal Error') {
			return translateText(locale, detail);
		}
		return translateText(locale, page.status === 404 ? 'Página no encontrada' : 'Error interno del servidor');
	});
</script>

<svelte:head>
	<title>{page.status} · {message} | ETSO</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<h1>{page.status}</h1>
<p data-i18n-skip>{message}</p>
