<script lang="ts">
	import '../app.css';
	import { onMount, type Snippet } from 'svelte';
	import { page, updated } from '$app/state';
	import { access } from '#lib/access.svelte.js';
	import { data } from '#lib/data.svelte.js';
	import { configMissing } from '#lib/firebase.js';
	import { contrastText, initials } from '#lib/colors.js';
	import ToastNotice from '#lib/components/ToastNotice.svelte';
	import WhoDidDialog from '#lib/components/WhoDidDialog.svelte';
	import Brand from '#lib/components/Brand.svelte';
	import Icon, { type IconName } from '#lib/components/Icon.svelte';
	import MemberPicker from '#lib/components/MemberPicker.svelte';
	import PasswordScreen from '#lib/components/PasswordScreen.svelte';
	import favicon from '#lib/assets/favicon.svg';
	import { demoData, isDemo } from '#lib/demo.js';
	import { mark } from '#lib/perf.js';
	import { clock } from '#lib/clock.svelte.js';

	mark('aplikace spuštěna');

	let { children }: { children: Snippet } = $props();

	let demo = $state(false);
	/** Desktop header height (0 when hidden); pages stick things below it via --header-h. */
	let headerBox = $state<ResizeObserverSize[]>();
	const headerH = $derived(headerBox?.[0]?.blockSize ?? 0);

	onMount(() => {
		document.getElementById('boot')?.remove();
		// A page served from an old browser cache finds out at once, not on the next poll.
		void updated.check();
		const url = new URL(location.href);
		if (isDemo(url)) {
			demo = true;
			data.loadDemo(demoData(Number(url.searchParams.get('demo')) || 10));
			access.startDemo('m2');
		} else if (!configMissing) access.init(url);
	});

	// Moves "today" on at midnight for an app left open overnight.
	$effect(() => clock.watch());

	$effect(() => {
		if (access.state === 'ready') data.start();
	});

	// Sideways swiping is blocked in app.css (the installed iPhone app drifts a pixel or
	// two). Allow it again while zoomed in, so a zoomed page can still be panned.
	onMount(() => {
		const vv = visualViewport;
		if (!vv) return;
		let zoomed = false;
		const onResize = () => {
			const now = vv.scale > 1.01;
			if (now === zoomed) return;
			zoomed = now;
			document.documentElement.classList.toggle('zoomed', zoomed);
			// Back at normal size: undo any sideways offset left from panning while zoomed.
			if (!zoomed && scrollX !== 0) scrollTo(0, scrollY);
		};
		onResize();
		vv.addEventListener('resize', onResize);
		return () => vv.removeEventListener('resize', onResize);
	});

	// A new version is out (version poll, or a new service worker took over): reload to
	// get it, but not while someone is typing (then right after they leave the field or
	// switch away from the tab).
	let newWorker = $state(false);
	onMount(() => {
		const sw = navigator.serviceWorker;
		if (!sw?.controller) return; // first visit: the worker just installed, nothing to swap
		const onChange = () => (newWorker = true);
		sw.addEventListener('controllerchange', onChange);
		return () => sw.removeEventListener('controllerchange', onChange);
	});

	$effect(() => {
		if (!updated.current && !newWorker) return;
		// Served by the service worker: reloading now would give the cached old version.
		// Fetch the new worker instead; its takeover sets `newWorker` and we reload then.
		if (!newWorker && navigator.serviceWorker?.controller) {
			void navigator.serviceWorker.getRegistration().then((r) => r?.update());
			return;
		}
		const go = () => {
			if (document.querySelector('[data-pending-draft]')) return;
			if (document.activeElement?.matches('input, textarea, select, [contenteditable="true"]')) return;
			// At most one automatic reload a minute, in case an old page is briefly served.
			try {
				const last = Number(sessionStorage.getItem('hasici.reloadedAt'));
				if (Date.now() - last < 60_000) return;
				sessionStorage.setItem('hasici.reloadedAt', String(Date.now()));
			} catch {
				// no sessionStorage: reload anyway
			}
			location.reload();
		};
		const later = () => setTimeout(go);
		go();
		document.addEventListener('focusout', later);
		document.addEventListener('visibilitychange', go);
		return () => {
			document.removeEventListener('focusout', later);
			document.removeEventListener('visibilitychange', go);
		};
	});

	const me = $derived(data.member(access.memberId));
	const needsPick = $derived(access.state === 'ready' && data.loaded.members && !me);

	const nav: { href: string; label: string; icon: IconName }[] = [
		{ href: '/ja', label: 'Já', icon: 'user' },
		{ href: '/', label: 'Plán', icon: 'calendar' },
		{ href: '/ukoly', label: 'Úkoly', icon: 'list' },
		{ href: '/jednotka', label: 'Jednotka', icon: 'users' }
	];

	function isActive(href: string) {
		const p = page.url.pathname;
		if (p === '/pozn' || p.startsWith('/pozn/')) return href === '/jednotka';
		return href === '/' ? p === '/' || p.startsWith('/akce') : p.startsWith(href);
	}
</script>

{#snippet loading(text: string)}
	<div class="flex min-h-dvh flex-col items-center justify-center gap-3 px-6 text-center text-muted">
		<span aria-hidden="true" class="size-8 motion-safe:animate-spin rounded-full border-[0.1875rem] border-line border-t-accent"></span>
		<span class="text-[1.0625rem]" aria-live="polite">{text}</span>
	</div>
{/snippet}

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if configMissing && !demo}
	<div class="mx-auto max-w-md p-6">
		<h1 class="mb-2 text-xl font-bold">Chybí konfigurace Firebase</h1>
		<p class="text-muted">
			Spusťte <code>npm run setup</code> (návod je v README), nebo zkopírujte
			<code>.env.example</code> do <code>.env</code> a doplňte hodnoty z
			<code>firebase apps:sdkconfig web</code>.
		</p>
	</div>
{:else if access.state === 'loading'}
	{@render loading(access.step)}
{:else if access.state === 'error'}
	<div class="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 p-6 text-center">
		<p class="text-lg font-semibold">{access.error}</p>
		<button
			class="min-h-12 rounded-xl bg-accent font-bold text-white"
			onclick={() => location.reload()}>Zkusit znovu</button
		>
	</div>
{:else if access.state === 'setup'}
	<PasswordScreen mode="setup" />
{:else if access.state === 'locked'}
	<PasswordScreen mode="unlock" />
{:else if !data.loaded.members}
	{@render loading('Načítám členy jednotky…')}
{:else if needsPick}
	<MemberPicker />
{:else if page.route.id === '/pozn/[id]'}
	<main id="main-content" tabindex="-1" class="note-page min-h-dvh bg-surface">
		{@render children()}
	</main>
{:else}
	<div class="flex min-h-dvh flex-col" style="--header-h: {headerH}px">
		<a href="#main-content" class="fixed top-2 left-2 z-50 rounded-lg bg-ink px-4 py-3 text-white sr-only focus:not-sr-only"
			onclick={(event) => {
				event.preventDefault();
				document.getElementById('main-content')?.focus();
			}}>Přeskočit na obsah</a>
		<!-- Desktop header -->
		<header
			bind:borderBoxSize={headerBox}
			class="sticky top-0 z-20 hidden border-b border-line bg-surface md:block"
		>
			<div class="mx-auto flex max-w-[90rem] items-center gap-7 px-6 py-3">
				<Brand />
				<nav aria-label="Hlavní navigace" class="flex flex-1 gap-1">
					{#each nav as item (item.href)}
						<a
							href={item.href}
							aria-current={isActive(item.href) ? 'page' : undefined}
							class="flex min-h-11 items-center rounded-[10px] px-3.5 text-base {isActive(item.href)
								? 'bg-[#EDE9E2] font-bold text-ink'
								: 'font-semibold text-[#4A4741]'}"
						>
							{item.label === 'Já' ? 'Moje nepřítomnost' : item.label}
						</a>
					{/each}
				</nav>
				{#if me}
					<a href="/ja" class="flex items-center gap-2 text-[0.9375rem] text-muted">
						<span
							class="flex size-7 items-center justify-center rounded-[7px] text-xs font-bold"
							style:background-color={me.color}
							style:color={contrastText(me.color)}>{initials(me.name)}</span
						>
						{me.name}
					</a>
				{/if}
			</div>
		</header>

		<main id="main-content" tabindex="-1" class="flex-1 pb-[calc(var(--bottom-nav-clearance)+var(--toast-clearance,0px))]">
			{@render children()}
		</main>

		<!-- Mobile bottom navigation -->
		<nav
			aria-label="Hlavní navigace"
			class="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-surface pb-[max(8px,env(safe-area-inset-bottom))] md:hidden"
		>
			{#each nav as item (item.href)}
				<a
					href={item.href}
					aria-current={isActive(item.href) ? 'page' : undefined}
					class="flex h-[4.25rem] flex-col items-center justify-center gap-0.5 text-[0.8125rem] {isActive(item.href)
						? 'font-bold text-accent'
						: 'font-semibold text-muted'}"
				>
					<Icon name={item.icon} size={24} />
					{item.label}
				</a>
			{/each}
		</nav>
	</div>
{/if}

<ToastNotice />
<WhoDidDialog />
