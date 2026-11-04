import { glossaryTerms } from '$lib/data/glossary.js';

export const prerender = true;

const origin = 'https://www.posthumanmusic.eu';
const pages = [
	'/',
	'/about',
	'/research-strands',
	'/people',
	'/advisory-board',
	'/events',
	'/ethics',
	'/news',
	'/foundations',
	'/glossary',
	'/accessibility'
];

export const GET = () => {
	const paths = [...pages, ...glossaryTerms.map(({ slug }) => `/glossary/${slug}`)];
	const urls = paths.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join('\n');

	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
		{ headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
	);
};
