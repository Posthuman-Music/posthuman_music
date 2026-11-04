<script>
	import '../app.css';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import ColumnLines from '$lib/components/ColumnLines.svelte';
	import CookieBanner from '$lib/components/CookieBanner.svelte';
	import HeroField from '$lib/components/HeroField.svelte';
	import SurfaceRandomizer from '$lib/components/SurfaceRandomizer.svelte';
	import ZoomCompensator from '$lib/components/ZoomCompensator.svelte';
	import SiteFooter from '$lib/components/SiteFooter.svelte';
	import SiteHeader from '$lib/components/SiteHeader.svelte';
	import MaintenanceScreen from '$lib/components/MaintenanceScreen.svelte';
	import { MAINTENANCE_MODE } from '$lib/config/site-flags.js';
	import { frameFor } from '$lib/mineral/frames.js';
	let { children } = $props();
	const MAINTENANCE_UNLOCK_KEY = 'pm_maintenance_unlock_until';
	const MAINTENANCE_UNLOCK_MS = 30 * 60 * 1000;
	const MAINTENANCE_PASSWORD = 'assemblage';
	let maintenanceUnlocked = $state(false);
	let relockTimer;

	// Direction A frame: column lines on every page, a corner field on inner pages.
	const frame = $derived(frameFor(page.url.pathname));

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

	// www is the host the TLS certificate covers and the one Netlify serves;
	// the apex currently fails its handshake, so link previews and crawlers
	// must be pointed here or they cannot fetch the page or the share card.
	const canonicalBase = 'https://www.posthumanmusic.eu';
	const canonical = $derived.by(() => `${canonicalBase}${page.url.pathname}`);
	const SITE_NAME = 'Posthuman Music';
	const SHARE_IMAGE = `${canonicalBase}/images/og-card.png`;
	const SHARE_IMAGE_ALT =
		'Posthuman Music \u2014 Creative Practices after AI and Blockchain';
	const SITE_DESCRIPTION =
		'Posthuman Music explores creative practices after AI and blockchain, rethinking authorship, agency, and musical ontology.';
	// Drawn from each page's own copy, so a shared link describes what it opens
	// rather than repeating the site blurb.
	const routeDescriptions = {
		'/about':
			'Posthuman Music asks what happens to music, creativity and artistic practice when we decentre the human, embrace technological agency, and think in terms of assemblages rather than works.',
		'/research-strands':
			'Four research strands: posthumanism and assemblage theory, decentralised creativity and algorithmic agency, new creative practices with AI and blockchain, and the Experimental Creative Lab.',
		'/people':
			'The researchers behind Posthuman Music, an ERC Advanced Grant led by Paulo de Assis at the Orpheus Institute, Ghent.',
		'/advisory-board':
			'The Advisory Board brings expertise adjacent to the project, acting as a sounding board on key artistic, conceptual, ethical and legal questions.',
		'/events':
			'Conferences, study days, workshops and creative labs held by Posthuman Music at the Orpheus Institute, Ghent.',
		'/ethics':
			'How Posthuman Music examines the ethical implications of AI-generated composition: authorship, human and artificial agency, algorithmic bias, and the European AI Act.',
		'/news': 'News and announcements from the Posthuman Music research project.',
		'/foundations':
			'Core past publications by the team members that inform the Posthuman Music project.',
		'/glossary':
			'A dynamic, expanding wiki of the concepts that anchor Posthuman Music, from assemblage and agency to smart contracts and digital scarcity.',
		'/accessibility': 'How Posthuman Music approaches accessibility, and how to report a barrier.',
	};

	const routeTitles = {
		'/about': 'About',
		'/research-strands': 'Research Strands',
		'/people': 'Team',
		'/advisory-board': 'Advisory Board',
		'/events': 'Events',
		'/ethics': 'Ethics',
		'/accessibility': 'Accessibility Statement',
	};
	const pageDescription = $derived.by(() => {
		if (maintenanceGateActive) return SITE_DESCRIPTION;
		const path = page.url.pathname;
		if (path.startsWith('/glossary/') && page.data?.entry?.definition) {
			const text = page.data.entry.definition.replace(/\s+/g, ' ').trim();
			return text.length > 200 ? `${text.slice(0, 197).trimEnd()}\u2026` : text;
		}
		return routeDescriptions[path] ?? SITE_DESCRIPTION;
	});

	// A glossary entry is a definition of a concept, not another page of the site.
	const ogType = $derived.by(() =>
		page.url.pathname.startsWith('/glossary/') ? 'article' : 'website'
	);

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
	<meta name="description" content={pageDescription} />
	<meta name="robots" content={MAINTENANCE_MODE ? 'noindex, nofollow' : 'index, follow'} />
	<link rel="canonical" href={canonical} />

	<meta property="og:type" content={ogType} />
	<meta property="og:site_name" content={SITE_NAME} />
	<meta property="og:locale" content="en_GB" />
	<meta property="og:title" content={pageTitle} />
	<meta property="og:description" content={pageDescription} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={SHARE_IMAGE} />
	<meta property="og:image:type" content="image/png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={SHARE_IMAGE_ALT} />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={pageTitle} />
	<meta name="twitter:description" content={pageDescription} />
	<meta name="twitter:image" content={SHARE_IMAGE} />
	<meta name="twitter:image:alt" content={SHARE_IMAGE_ALT} />
</svelte:head>

{#if maintenanceGateActive}
	<MaintenanceScreen onUnlock={tryMaintenanceUnlock} />
{:else}
	<ZoomCompensator />
	<SurfaceRandomizer />
	<div class="app-shell">
		<ColumnLines />
		{#if frame}
			<div class="corner-field">
				{#key page.url.pathname}
					<HeroField variant="corner" {...frame.field} />
				{/key}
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
{/if}

<style>
	.corner-field {
		position: absolute;
		top: 0;
		right: 0;
		width: 680px;
		max-width: 100%;
		height: 520px;
		pointer-events: none;
	}

	/* On a phone the box spans the full width; keep it above the body text. */
	@media (max-width: 900px) {
		.corner-field {
			height: 300px;
		}
	}
</style>
