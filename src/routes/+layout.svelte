<script>
	import '../app.css';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import CookieBanner from '$lib/components/CookieBanner.svelte';
	import SurfaceRandomizer from '$lib/components/SurfaceRandomizer.svelte';
	import ZoomCompensator from '$lib/components/ZoomCompensator.svelte';
	import SiteFooter from '$lib/components/SiteFooter.svelte';
	import SiteHeader from '$lib/components/SiteHeader.svelte';
	import MaintenanceScreen from '$lib/components/MaintenanceScreen.svelte';
	import { MAINTENANCE_MODE } from '$lib/config/site-flags.js';
	let { children } = $props();

	const canonicalBase = 'https://posthumanmusic.eu';
	const canonical = $derived.by(() => `${canonicalBase}${page.url.pathname}`);
	const pageTitle = $derived.by(() => {
		if (MAINTENANCE_MODE) return 'Posthuman Music — Website in construction';
		const path = page.url.pathname;
		if (path.startsWith('/news')) return 'Posthuman Music — News';
		if (path.startsWith('/glossary')) return 'Posthuman Music — Glossary';
		if (path.startsWith('/foundations')) return 'Posthuman Music — Foundations';
		return 'Posthuman Music - ERC Advanced Grant';
	});

	$effect(() => {
		if (typeof document === 'undefined') return;
		document.body.classList.toggle('scroll-home', !MAINTENANCE_MODE && page.url.pathname === '/');
	});

</script>

<svelte:head>
	<title>{pageTitle}</title>
	<meta
		name="description"
		content="Posthuman Music explores creative practices after AI and blockchain, rethinking authorship, agency, and musical ontology."
	/>
	<meta name="robots" content={MAINTENANCE_MODE ? 'noindex, nofollow' : 'index, follow'} />
	<link rel="canonical" href={canonical} />
</svelte:head>

{#if MAINTENANCE_MODE}
	<MaintenanceScreen />
{:else}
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
{/if}

<style>
	</style>
