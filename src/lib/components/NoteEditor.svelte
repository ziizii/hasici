<script lang="ts">
	import { untrack } from 'svelte';
	import { goto, beforeNavigate } from '$app/navigation';
	import { saveNote, type Note } from '#lib/notes.js';
	import RichText from './RichText.svelte';
	import NoteBody from './NoteBody.svelte';

	let { original, cancel, saved }: { original?: Note; cancel: () => void; saved?: () => void } = $props();
	// Snapshot when opening. Remote edits must not replace the draft or its base revision.
	const initial = untrack(() => ({ title: original?.title ?? '', body: original?.body ?? '' }));
	let title = $state(initial.title);
	let body = $state(initial.body);
	let preview = $state(false);
	let busy = $state(false);
	let error = $state('');
	const dirty = $derived(title !== initial.title || body !== initial.body);
	function abandon() {
		return !dirty || confirm('Zahodit neuložené změny?');
	}
	beforeNavigate((navigation) => {
		if (!busy && dirty && (navigation.willUnload || !abandon())) navigation.cancel();
	});

	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (busy || !title.trim() || !body.trim() || body.length > 50000) return;
		busy = true;
		error = '';
		try {
			const id = await saveNote({ title: title.trim(), body }, original);
			if (saved) saved();
			else await goto('/pozn/' + id);
		} catch (e) {
			error = e instanceof Error && e.message === 'conflict'
				? 'Někdo poznámku mezitím změnil nebo smazal. Zkopírujte si text a obnovte stránku.'
				: 'Uložení se nezdařilo. Zkontrolujte připojení a zkuste to znovu.';
		} finally {
			busy = false;
		}
	}
</script>

<form data-pending-draft={dirty ? '' : undefined} class="flex flex-col gap-4" onsubmit={submit}>
	<h1 class="text-2xl font-bold">{original ? 'Upravit poznámku' : 'Nová poznámka'}</h1>
	<label class="grid min-w-0 grid-cols-1 gap-1 font-bold">
		Název
		<input class="min-h-12 w-full min-w-0 rounded-xl border border-field bg-surface px-3 font-normal" required maxlength="120" disabled={busy} bind:value={title} />
	</label>
	<div class="flex flex-wrap items-center justify-between gap-2">
		<span class="font-bold">Text poznámky</span>
		<button type="button" class="min-h-11 px-2 font-bold text-accent" aria-pressed={preview} onclick={() => preview = !preview}>
			{preview ? 'Zpět k psaní' : 'Náhled'}
		</button>
	</div>
	<div hidden={preview}>
		<RichText initial={initial.body} change={(value) => body = value} disabled={busy} />
	</div>
	{#if body.length > 50000}
		<p role="alert">Poznámka je příliš dlouhá. Zkraťte ji na nejvýše 50 000 znaků včetně formátování.</p>
	{/if}
	{#if preview}
		<div class="min-h-64 rounded-xl border border-line bg-surface p-4">
			{#if body.trim()}<NoteBody {body} />{:else}<p class="text-muted">Zatím není co zobrazit.</p>{/if}
		</div>
	{/if}
	{#if error}<p role="alert" class="text-warn-ink">{error}</p>{/if}
	<div class="flex flex-wrap gap-3">
		<button class="min-h-12 rounded-xl bg-accent px-5 font-bold text-white disabled:opacity-50" disabled={busy || !title.trim() || !body.trim() || body.length > 50000}>
			{busy ? 'Ukládám…' : 'Uložit poznámku'}
		</button>
		<button type="button" class="min-h-12 px-3 font-bold" disabled={busy} onclick={() => { if (abandon()) cancel(); }}>Zrušit</button>
	</div>
	<p class="text-sm text-muted">Číst a upravovat mohou všichni s přístupem k jednotce.</p>
</form>
