import { error } from '@sveltejs/kit';
import { getGlossaryTerm } from '$lib/data/glossary.js';

export const prerender = false;

export const load = ({ params }) => {
	const entry = getGlossaryTerm(params.slug);

	if (!entry) {
		throw error(404, 'Glossary term not found');
	}

	return { entry };
};
