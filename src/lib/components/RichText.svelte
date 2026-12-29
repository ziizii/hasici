<script lang="ts">
	import { onMount } from 'svelte';
	import type { Editor } from '@tiptap/core';
	import { loadEditor, loadReader } from '#lib/noteTools.js';
	import './note.css';

	let { initial, change, disabled }: { initial: string; change: (value: string) => void; disabled: boolean } = $props();
	let host: HTMLDivElement;
	let editor = $state.raw<Editor>();
	let failed = $state(false);
	let disposed = false;
	let active = $state<string[]>([]);
	const actions = [
		['bold', 'Tučně', 'B'], ['italic', 'Kurzíva', 'I'], ['heading', 'Nadpis', 'Nadpis'],
		['bulletList', 'Odrážky', '• Seznam'], ['orderedList', 'Číslovaný seznam', '1. Seznam'],
		['blockquote', 'Citace', 'Citace'], ['link', 'Odkaz', 'Odkaz']
	];

	function refresh() {
		active = actions.filter(([key]) => editor?.isActive(key)).map(([key]) => key);
	}

	async function start() {
		failed = false;
		try {
			const [tools, reader] = await Promise.all([loadEditor(), initial ? loadReader() : undefined]);
			if (disposed) return;
			editor = tools.createEditor(host, reader?.renderMarkdown(initial) ?? '', change, refresh);
			refresh();
		} catch { failed = true; }
	}
	onMount(() => {
		void start();
		return () => { disposed = true; editor?.destroy(); };
	});

	function apply(key: string) {
		if (!editor) return;
		const c = editor.chain().focus();
		switch (key) {
			case 'bold': return c.toggleBold().run();
			case 'italic': return c.toggleItalic().run();
			case 'heading': return c.toggleHeading({ level: 2 }).run();
			case 'bulletList': return c.toggleBulletList().run();
			case 'orderedList': return c.toggleOrderedList().run();
			case 'blockquote': return c.toggleBlockquote().run();
			case 'link': {
				const url = prompt('Adresa odkazu (prázdná adresa odkaz odstraní)', editor.getAttributes('link').href ?? 'https://')?.trim();
				if (url === undefined) return;
				if (!url) return c.extendMarkRange('link').unsetLink().run();
				if (!/^(https?:\/\/|mailto:|tel:)\S+$/i.test(url)) return alert('Zadejte platnou adresu včetně https://, mailto: nebo tel:.');
				if (editor.state.selection.empty && !editor.isActive('link')) {
					return c.insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href: url } }] }).run();
				}
				return c.extendMarkRange('link').setLink({ href: url }).run();
			}
		}
	}
</script>

<div class="rounded-xl border border-field bg-surface focus-within:ring-2 focus-within:ring-accent" inert={disabled}>
	{#if failed}
		<p class="p-3" role="alert">Editor se nepodařilo načíst. <button type="button" class="min-h-11 underline" onclick={start}>Zkusit znovu</button></p>
	{:else if !editor}
		<p class="p-3" role="status">Načítám editor…</p>
	{:else}
		<div class="flex flex-wrap gap-1 border-b border-line p-2" role="group" aria-label="Formátování">
			{#each actions as [key, label, icon]}
				<button type="button" title={label} aria-label={label} aria-pressed={active.includes(key)}
					class="min-h-11 min-w-11 rounded-lg px-2 font-semibold hover:bg-ground aria-pressed:bg-accent aria-pressed:text-white"
					onmousedown={(e) => e.preventDefault()} onclick={() => apply(key)}>
					{#if key === 'bold'}<strong>{icon}</strong>
					{:else if key === 'italic'}<em>{icon}</em>
					{:else}{icon}{/if}
				</button>
			{/each}
		</div>
	{/if}
	<div class="writing" bind:this={host}></div>
</div>

<style>
	.writing :global(.markdown) { min-height: 16rem; padding: 1rem; outline: none; box-shadow: none; font-size: 1.125rem; }
</style>
