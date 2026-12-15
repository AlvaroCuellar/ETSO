<script lang="ts">
	import TexoroWorksList from '$lib/components/search/TexoroWorksList.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<TexoroWorksList locale={data.locale} works={data.works} />
