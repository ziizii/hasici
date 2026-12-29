<script lang="ts">
	import { page } from '$app/state';
	import NoteDetail from '#lib/components/NoteDetail.svelte';
</script>

<svelte:head>
	<title>Poznámka | Dostupnost jednotky</title>
	<meta name="referrer" content="no-referrer" />
</svelte:head>

{#key page.params.id}
	<NoteDetail id={page.params.id ?? ''} />
{/key}
