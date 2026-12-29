<script lang="ts">
	import { loadReader } from '#lib/noteTools.js';
	import './note.css';
	let { body }: { body: string } = $props();
	let reader = $state(loadReader());
</script>

{#await reader}
	<p role="status">Načítám text…</p>
{:then renderer}
	<div class="markdown">{@html renderer.renderMarkdown(body)}</div>
{:catch}
	<p role="alert">Formátování se nepodařilo načíst.</p>
	<button class="min-h-11 underline" onclick={() => reader = loadReader()}>Zkusit znovu</button>
	<pre class="whitespace-pre-wrap wrap-anywhere">{body}</pre>
{/await}
