<script lang="ts">
	import { listNotes } from '#lib/notes.js';
	import NoteEditor from '#lib/components/NoteEditor.svelte';

	let creating = $state(false);
	let notes = $state(listNotes());
</script>

<svelte:head><title>Poznámky | Dostupnost jednotky</title></svelte:head>
<div class="mx-auto max-w-3xl px-5 py-7">
	{#if creating}
		<NoteEditor cancel={() => creating = false} />
	{:else}
		<a class="inline-flex min-h-11 items-center font-semibold text-accent" href="/jednotka">Jednotka</a>
		<div class="mb-4 flex flex-wrap items-center justify-between gap-3">
			<h1 class="text-[2rem] font-bold tracking-tight">Poznámky</h1>
			<button class="min-h-12 rounded-xl bg-accent px-4 font-bold text-white" onclick={() => creating = true}>Nová poznámka</button>
		</div>
		<p class="mb-5 text-muted">Jen pro členy jednotky. Samotný odkaz přístup neudělí.</p>
		{#await notes}
			<p role="status">Načítám poznámky…</p>
		{:then items}
			<ul class="divide-y divide-line rounded-2xl bg-surface">
				{#each items as item (item.id)}
					<li><a class="flex min-h-12 flex-wrap items-baseline justify-between gap-2 p-4 hover:underline" href={'/pozn/' + item.shortId}>
						<span class="font-bold wrap-anywhere">{item.title}</span>
						<span class="text-sm text-muted">{item.updatedAt.toDate().toLocaleDateString('cs-CZ')}</span>
					</a></li>
				{:else}
					<li class="p-5">Zatím tu nejsou žádné poznámky.</li>
				{/each}
			</ul>
		{:catch}
			<p role="alert">Poznámky se nepodařilo načíst.</p>
			<button class="min-h-12 font-bold text-accent" onclick={() => notes = listNotes()}>Zkusit znovu</button>
		{/await}
	{/if}
</div>
