<script lang="ts">
	import TexoroWorksList from '$lib/components/search/TexoroWorksList.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

{#key data.collection.id}
	<TexoroWorksList locale={data.locale} works={data.works} collection={data.collection} />
{/key}
