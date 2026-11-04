const normalize = (value) => String(value ?? '')
  .normalize('NFKD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .trim();

/** Match every search word across the concept and its definition. */
export function searchGlossary(entries, query) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (!words.length) return entries;
  return entries.filter((entry) => {
    const text = normalize(`${entry.term ?? ''} ${entry.definition ?? ''}`);
    return words.every((word) => text.includes(word));
  });
}

export function glossaryLetter(term) {
  const first = normalize(term).charAt(0).toUpperCase();
  return /^[A-Z]$/.test(first) ? first : '#';
}

/** One jump destination for each populated letter, retaining the list's order. */
export function glossaryAlphabet(entries) {
  const seen = new Set();
  return entries.flatMap((entry) => {
    const letter = glossaryLetter(entry.term);
    if (seen.has(letter)) return [];
    seen.add(letter);
    return [{ letter, slug: entry.slug, id: `glossary-letter-${letter === '#' ? 'other' : letter.toLowerCase()}` }];
  });
}

const ABBREVIATION = /\b(?:e\.g|i\.e|cf|etc|vs|ca|c|mr|ms|dr|st|prof|eds?|vol|no|pp?)\.$/i;

/** The opening sentence of a definition, for the collapsed glossary preview. */
export function firstSentence(text = '') {
	const source = String(text).trim();
	const boundary = /[.!?](?=\s+["“(\[]?[A-Z]|\s*$)/g;
	let match;
	while ((match = boundary.exec(source))) {
		const sentence = source.slice(0, match.index + 1);
		if (!ABBREVIATION.test(sentence)) return sentence;
	}
	return source;
}
