import { error } from '@sveltejs/kit';
import { getGlossaryTerm, glossaryTerms } from '$lib/data/glossary.js';

export const prerender = true;

export const entries = () => glossaryTerms.map(({ slug }) => ({ slug }));

export const load = ({ params }) => {
	const entry = getGlossaryTerm(params.slug);

	if (!entry) {
		throw error(404, 'Glossary term not found');
	}

	return { entry };
};
