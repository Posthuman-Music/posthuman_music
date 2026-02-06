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

	const canonicalBase = 'https://posthumanmusic.eu';
	let canonical = `${canonicalBase}/`;
	const pageTitle = $derived.by(() => {
		const path = page.url.pathname;
		if (path.startsWith('/news')) return 'Posthuman Music — News';
		if (path.startsWith('/glossary')) return 'Posthuman Music — Glossary';
		if (path.startsWith('/foundations')) return 'Posthuman Music — Foundations';
		return 'Posthuman Music - ERC Advanced Grant';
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
	</style>
