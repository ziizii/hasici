<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { doc, getDocFromServer } from 'firebase/firestore';
	import { db } from '#lib/firebase.js';
	import { saveNote, type Note } from '#lib/notes.js';
	import { validNoteId } from '#lib/noteId.js';
	import { toasts } from '#lib/toast.svelte.js';
	import Icon from './Icon.svelte';
	import NoteBody from './NoteBody.svelte';
	import NoteEditor from './NoteEditor.svelte';

	let { id }: { id: string } = $props();
	let note = $state.raw<Note>();
	let editing = $state(false);
	let busy = $state(false);
	let problem = $state('');
	let manualLink = $state('');
	let size = $state(100);
	const url = $derived(location.origin + '/pozn/' + id);
	const hasTheme = import.meta.env.VITE_NOTE_THEME === '1';

	async function load() {
		problem = '';
		note = undefined;
		if (!validNoteId(id)) { problem = 'Poznámka neexistuje.'; return; }
		try {
			const snap = await getDocFromServer(doc(db, 'notes', id));
			if (!snap.exists()) problem = 'Poznámka neexistuje.';
			else note = { ...snap.data(), id } as Note;
		} catch {
			problem = 'Poznámku se nepodařilo načíst. Zkontrolujte připojení a přístup k jednotce.';
		}
	}
	onMount(() => { void load(); });

	async function copy() {
		manualLink = '';
		try {
			await navigator.clipboard.writeText(url);
			toasts.show('Odkaz zkopírován');
		} catch { manualLink = url; }
	}
	async function share() {
		try { await navigator.share({ url }); }
		catch (e) { if (!(e instanceof Error && e.name === 'AbortError')) await copy(); }
	}
	async function remove() {
		if (!note || busy || !confirm('Smazat poznámku pro celou jednotku? Tuto akci nelze vrátit.')) return;
		busy = true;
		try {
			await saveNote(null, note);
			await goto('/pozn', { replaceState: true });
		} catch {
			toasts.error('Smazání se nezdařilo. Obnovte stránku a zkuste to znovu.');
		} finally { busy = false; }
	}
</script>

<div class="py-6" class:note-sheet={!editing}>
	{#if editing && note}
		<div class="mx-auto max-w-3xl px-4">
			<NoteEditor original={note} cancel={() => editing = false} saved={() => { editing = false; void load(); }} />
		</div>
	{:else}
		{#if problem}
			<p class="gutter" role="alert">{problem}</p>
			<button class="gutter min-h-12 font-bold text-accent" onclick={load}>Zkusit znovu</button>
		{:else if note}
			<article class="gutter">
				{#if hasTheme}
					<iframe src="/note-theme/index.html" title="Znak jednotky" sandbox="allow-scripts" referrerpolicy="no-referrer"
						class="mx-auto mb-5 h-40 w-32 max-w-full border-0"></iframe>
				{/if}
				<h1 class="text-[2rem] wrap-anywhere leading-tight font-bold tracking-tight">{note.title}</h1>
				<p class="mt-2 text-sm text-muted">Jen pro jednotku · Upraveno {note.updatedAt.toDate().toLocaleDateString('cs-CZ')}</p>
				<div class="my-4 flex flex-wrap items-center gap-2">
					<button aria-label="Zmenšit text" disabled={size <= 80} onclick={() => size -= 10}>A−</button>
					<button aria-label="Výchozí velikost textu" onclick={() => size = 100}>A</button>
					<button aria-label="Zvětšit text" disabled={size >= 220} onclick={() => size += 10}>A+</button>
				</div>
				<div style:font-size={1.125 * size / 100 + 'rem'}><NoteBody body={note.body} /></div>
				<div class="mt-7 flex flex-wrap gap-2 border-t border-line pt-5">
					{#if typeof navigator.share === 'function'}<button onclick={share}>Sdílet</button>{/if}
					<button onclick={copy}>Kopírovat odkaz</button>
					<button disabled={busy} onclick={() => editing = true}>Upravit</button>
					<button disabled={busy} class="text-accent" onclick={remove}>Smazat</button>
				</div>
				{#if manualLink}<input class="mt-3 min-h-12 w-full rounded-lg border border-field p-2" aria-label="Odkaz na poznámku" readonly value={manualLink} onclick={(e) => e.currentTarget.select()} />{/if}
			</article>
		{:else}
			<p class="gutter" role="status">Načítám poznámku…</p>
		{/if}
		<a class="gutter mt-5 inline-flex min-h-12 items-center gap-1 font-semibold text-accent hover:underline" href="/pozn">
			<Icon name="chevronLeft" size={20} /> Všechny poznámky
		</a>
	{/if}
</div>

<style>
	.gutter {
		--inset: clamp(1rem, 3vw, 2rem);
		padding-left: max(var(--inset), env(safe-area-inset-left));
		padding-right: max(var(--inset), env(safe-area-inset-right));
	}
	@media screen and (min-width: 52rem) {
		.note-sheet {
			width: min(100%, 49.5rem);
			min-height: min(70rem, 100dvh - 4rem);
			margin-inline: auto;
			padding-block: 3rem;
			background: var(--color-surface);
			box-shadow: 0 0 0 1px var(--color-line), 0 0.5rem 1.5rem rgb(0 0 0 / 6%);
		}
		.gutter { --inset: 4rem; }
	}
	article button { min-width: 2.75rem; min-height: 2.75rem; padding: .5rem .75rem; border: 1px solid var(--color-line); border-radius: .65rem; font-weight: 650; }
	article button:disabled { opacity: .5; }
	article button:hover { background: var(--color-ground); }
</style>
