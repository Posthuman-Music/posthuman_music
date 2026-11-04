import test from 'node:test';
import assert from 'node:assert/strict';
import { searchGlossary, glossaryAlphabet, firstSentence } from './search.js';

const entries = [
  { term: 'Agency', slug: 'agency', definition: 'Humans and artificial systems make musical decisions.' },
  { term: 'Assemblage', slug: 'assemblage', definition: 'Relations in artistic practice.' },
  { term: 'Blockchain', slug: 'blockchain', definition: 'A shared record across a network.' },
  { term: 'Écriture', slug: 'ecriture', definition: 'Writing and musical notation.' },
];

test('search matches both concept names and definitions without changing their order', () => {
  assert.deepEqual(searchGlossary(entries, 'agency'), [entries[0]]);
  assert.deepEqual(searchGlossary(entries, 'musical'), [entries[0], entries[3]]);
  assert.deepEqual(searchGlossary(entries, 'blockchain shared'), [entries[2]]);
});

test('search tolerates case, accents and extra spaces while requiring every word', () => {
  assert.deepEqual(searchGlossary(entries, '  ECRITURE   notation '), [entries[3]]);
  assert.deepEqual(searchGlossary(entries, 'artificial notation'), []);
  assert.deepEqual(searchGlossary(entries, 'no-such-concept'), []);
  assert.equal(searchGlossary(entries, '  '), entries);
});

test('alphabet jumps only target populated letters and their first concepts', () => {
  assert.deepEqual(glossaryAlphabet(entries), [
    { letter: 'A', slug: 'agency', id: 'glossary-letter-a' },
    { letter: 'B', slug: 'blockchain', id: 'glossary-letter-b' },
    { letter: 'E', slug: 'ecriture', id: 'glossary-letter-e' },
  ]);
  assert.deepEqual(glossaryAlphabet([]), []);
  assert.equal(glossaryAlphabet([{ term: '3D sound', slug: '3d-sound' }])[0].id, 'glossary-letter-other');
});

test('firstSentence stops at the first real sentence end, not at abbreviations', () => {
	assert.equal(firstSentence('An assemblage is a whole. It has parts.'), 'An assemblage is a whole.');
	assert.equal(firstSentence('Tools, e.g. DAOs, organise work. More follows.'), 'Tools, e.g. DAOs, organise work.');
	assert.equal(firstSentence('See cf. Deleuze. Next.'), 'See cf. Deleuze.');
	assert.equal(firstSentence('Version 2.0 is current. Older ones exist.'), 'Version 2.0 is current.');
	assert.equal(firstSentence('No full stop at all'), 'No full stop at all');
});
