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
	const MAINTENANCE_UNLOCK_KEY = 'pm_maintenance_unlock_until';
	const MAINTENANCE_UNLOCK_MS = 30 * 60 * 1000;
	const MAINTENANCE_PASSWORD = 'assemblage';
	let maintenanceUnlocked = $state(false);
	let relockTimer;

	const maintenanceGateActive = $derived.by(
		() => MAINTENANCE_MODE && !maintenanceUnlocked
	);

	const clearMaintenanceUnlock = () => {
		if (typeof window !== 'undefined') {
			window.localStorage.removeItem(MAINTENANCE_UNLOCK_KEY);
		}
		maintenanceUnlocked = false;
		if (relockTimer) {
			window.clearTimeout(relockTimer);
			relockTimer = undefined;
		}
	};

	const scheduleRelock = (expiresAt) => {
		if (typeof window === 'undefined') return;
		if (relockTimer) window.clearTimeout(relockTimer);
		const delay = Math.max(0, expiresAt - Date.now());
		relockTimer = window.setTimeout(() => {
			clearMaintenanceUnlock();
		}, delay);
	};

	const enableMaintenanceUnlock = (expiresAt) => {
		maintenanceUnlocked = true;
		scheduleRelock(expiresAt);
	};

	const tryMaintenanceUnlock = (value) => {
		if (!MAINTENANCE_MODE) return true;
		if ((value ?? '') !== MAINTENANCE_PASSWORD) return false;
		if (typeof window === 'undefined') return false;
		const expiresAt = Date.now() + MAINTENANCE_UNLOCK_MS;
		window.localStorage.setItem(MAINTENANCE_UNLOCK_KEY, String(expiresAt));
		enableMaintenanceUnlock(expiresAt);
		return true;
	};

	const canonicalBase = 'https://posthumanmusic.eu';
	const canonical = $derived.by(() => `${canonicalBase}${page.url.pathname}`);
	const routeTitles = {
		'/about': 'About',
		'/research-strands': 'Research Strands',
		'/people': 'Team',
		'/advisory-board': 'Advisory Board',
		'/events': 'Events',
		'/ethics': 'Ethics',
		'/accessibility': 'Accessibility Statement',
	};
	const pageTitle = $derived.by(() => {
		if (maintenanceGateActive) return 'Posthuman Music — Website in construction';
		const path = page.url.pathname;
		if (path.startsWith('/glossary/') && page.data?.entry?.term) {
			return `Posthuman Music — ${page.data.entry.term} — Glossary`;
		}
		if (path.startsWith('/news')) return 'Posthuman Music — News';
		if (path.startsWith('/glossary')) return 'Posthuman Music — Glossary';
		if (path.startsWith('/foundations')) return 'Posthuman Music — Foundations';
		if (routeTitles[path]) return `Posthuman Music — ${routeTitles[path]}`;
		return 'Posthuman Music - ERC Advanced Grant';
	});

	$effect(() => {
		if (typeof document === 'undefined') return;
		document.body.classList.toggle('scroll-home', !maintenanceGateActive && page.url.pathname === '/');
	});

	onMount(() => {
		if (!MAINTENANCE_MODE || typeof window === 'undefined') return;
		const raw = window.localStorage.getItem(MAINTENANCE_UNLOCK_KEY);
		if (!raw) return;
		const expiresAt = Number(raw);
		if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
			clearMaintenanceUnlock();
			return;
		}
		enableMaintenanceUnlock(expiresAt);
		return () => {
			if (relockTimer) window.clearTimeout(relockTimer);
		};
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

{#if maintenanceGateActive}
	<MaintenanceScreen onUnlock={tryMaintenanceUnlock} />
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
