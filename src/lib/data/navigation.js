import { SHOW_ADVISORY_BOARD } from '$lib/config/site-flags.js';

export const navItems = [
	{ href: '/#home', label: 'Home', section: 'home', path: '/' },
	{ href: '/#about', label: 'About', section: 'about', path: '/about' },
	{ href: '/#research-strands', label: 'Research Strands', section: 'research-strands', path: '/research-strands' },
	{ href: '/#team', label: 'Team', section: 'team', path: '/people' },
	...(SHOW_ADVISORY_BOARD
			? [{ href: '/#advisory-board', label: 'Advisory Board', section: 'advisory-board', path: '/advisory-board' }]
		: []),
	{ href: '/#events', label: 'Events', section: 'events', path: '/events' },
	{ href: '/#ethics', label: 'Ethics', section: 'ethics', path: '/ethics' },
	{ href: '/news', label: 'News', path: '/news' },
	{ href: '/foundations', label: 'Foundations', path: '/foundations' },
	{ href: '/glossary', label: 'Glossary', path: '/glossary' }
];
