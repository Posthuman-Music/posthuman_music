<script>
	import '../app.css';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import CookieBanner from '$lib/components/CookieBanner.svelte';
	import SurfaceRandomizer from '$lib/components/SurfaceRandomizer.svelte';
	import ZoomCompensator from '$lib/components/ZoomCompensator.svelte';
	import SiteFooter from '$lib/components/SiteFooter.svelte';
	import SiteHeader from '$lib/components/SiteHeader.svelte';
	let { children } = $props();

	let gateRequired = $state(false);
	let gateUnlocked = $state(false);
	let showGate = $state(false);
	let gatePassword = $state('');
	let gateError = $state('');
	const canonicalBase = 'https://posthumanmusic.eu';
	let canonical = `${canonicalBase}/`;
	const pageTitle = $derived.by(() => {
		const path = page.url.pathname;
		if (path.startsWith('/news')) return 'Posthuman Music — News';
		if (path.startsWith('/glossary')) return 'Posthuman Music — Glossary';
		if (path.startsWith('/foundations')) return 'Posthuman Music — Foundations';
		return 'Posthuman Music - ERC Advanced Grant';
	});

	const applyGateState = (locked) => {
		if (typeof document === 'undefined') return;
		document.body.classList.toggle('gate-locked', locked);
	};

	const unlockGate = () => {
		gateUnlocked = true;
		showGate = false;
		gateError = '';
		gatePassword = '';
		if (typeof window !== 'undefined') {
			localStorage.setItem('pm_gate', String(Date.now()));
		}
		applyGateState(false);
	};

	const submitGate = (event) => {
		event.preventDefault();
		if (gatePassword.trim().toLowerCase() === 'assemblage') {
			unlockGate();
			return;
		}
		gateError = 'Incorrect password.';
	};

	onMount(() => {
		const host = window.location.hostname;
		gateRequired =
			host === 'posthumanmusic.netlify.app' ||
			host === 'localhost' ||
			host === '127.0.0.1';
		if (!gateRequired) return;
		const saved = localStorage.getItem('pm_gate');
		const savedAt = saved ? Number(saved) : 0;
		const validForMs = 30 * 60 * 1000;
		gateUnlocked = Number.isFinite(savedAt) && Date.now() - savedAt < validForMs;
		if (!gateUnlocked) {
			localStorage.removeItem('pm_gate');
		}
		showGate = !gateUnlocked;
		applyGateState(showGate);
	});

	$effect(() => {
		if (typeof document === 'undefined') return;
		document.body.classList.toggle('scroll-home', page.url.pathname === '/');
	});

	$effect(() => {
		canonical = `${canonicalBase}${page.url.pathname}`;
	});
</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta
		name="description"
		content="Posthuman Music explores creative practices after AI and blockchain, rethinking authorship, agency, and musical ontology."
	/>
	<meta name="robots" content="index, follow" />
	<link rel="canonical" href={canonical} />
</svelte:head>

<ZoomCompensator />
<SurfaceRandomizer />
<div class="app-shell">
	{#if showGate}
		<div class="gate-overlay" role="presentation">
			<section class="container section-box anim-surface gate-panel">
				<p class="eyebrow">Private Preview</p>
				<h1 class="display">Posthuman Music</h1>
				<p class="subtitle">Enter the password to continue.</p>
				<form class="gate-form" onsubmit={submitGate}>
					<input
						class="gate-input"
						type="password"
						placeholder="Password"
						autocomplete="current-password"
						bind:value={gatePassword}
						aria-label="Password"
						required
					/>
					<button class="button" type="submit">Enter</button>
				</form>
				{#if gateError}
					<p class="gate-error">{gateError}</p>
				{/if}
			</section>
		</div>
	{/if}
	<div class="page-shell">
		<a class="skip-link" href="#main-content">Skip to content</a>
		<SiteHeader />
		<main id="main-content" tabindex="-1">
			{#key page.url.pathname}
				{@render children()}
			{/key}
		</main>
	</div>
	<SiteFooter />
	<CookieBanner />
</div>

<style>
	:global(body.gate-locked) {
		overflow: hidden;
	}

	.gate-overlay {
		position: fixed;
		inset: 0;
		z-index: 2000;
		display: grid;
		place-items: center;
		padding: clamp(18px, 4vw, 48px);
		background: rgba(0, 0, 0, 0.35);
		backdrop-filter: blur(2px);
	}

	.gate-panel {
		max-width: 560px;
		width: min(100%, 560px);
		display: flex;
		flex-direction: column;
		gap: 18px;
	}

	.gate-form {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
		align-items: center;
	}

	.gate-input {
		flex: 1 1 220px;
		padding: 10px 14px;
		border: none;
		background: rgba(0, 0, 0, 0.2);
		color: var(--panel-text);
		font-family: var(--mono);
		letter-spacing: 0.08em;
	}

	.gate-error {
		color: var(--panel-text);
		opacity: 0.8;
	}
	</style>
