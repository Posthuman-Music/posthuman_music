import { SHOW_RESONANCE_BOARD } from '$lib/config/site-flags.js';

export const navItems = [
	{ href: '/#home', label: 'Home', section: 'home' },
	{ href: '/#about', label: 'About', section: 'about' },
	{ href: '/#research-strands', label: 'Research Strands', section: 'research-strands' },
	{ href: '/#team', label: 'Team', section: 'team' },
	...(SHOW_RESONANCE_BOARD
		? [{ href: '/#advisory-board', label: 'Resonance Board', section: 'advisory-board' }]
		: []),
	{ href: '/#events', label: 'Events', section: 'events' },
	{ href: '/#ethics', label: 'Ethics', section: 'ethics' },
	{ href: '/news', label: 'News', path: '/news' },
	{ href: '/foundations', label: 'Foundations', path: '/foundations' },
	{ href: '/glossary', label: 'Glossary', path: '/glossary' }
];
