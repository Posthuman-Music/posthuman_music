import glossary from '$lib/data/glossary.json';

const slugify = (value) =>
	value
		.toLowerCase()
		.replace(/&/g, 'and')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/(^-|-$)/g, '');

export const glossaryTerms = glossary
	.map((entry) => ({
		...entry,
		slug: slugify(entry.term)
	}))
	.sort((a, b) => a.term.localeCompare(b.term));

export const getGlossaryTerm = (slug) => glossaryTerms.find((entry) => entry.slug === slug);
