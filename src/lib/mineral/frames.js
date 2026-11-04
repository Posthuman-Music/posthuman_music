// Direction A page frames: the eyebrow above each page title and the small
// corner field in its top-right, one seed and cluster set per page (ported
// from the design canvas; denser, with three ember clusters each, 2026-11-04).

const frame = (eyebrow, seed, density, clusters) => ({
	eyebrow,
	field: { seed, density, clusters }
});

const c = (x, y, sx, sy, w, ember = false) => ({ x, y, sx, sy, w, ...(ember && { ember }) });

export const PAGE_FRAMES = {
	'/about': frame('01 — About', 31, 500, [
		c(66, 42, 12, 14, 0.3), c(88, 20, 6, 8, 0.14), c(80, 60, 3, 3.5, 0.12, true), c(46, 18, 8, 5, 0.1),
		c(90, 24, 2.5, 3, 0.07, true), c(52, 20, 2.5, 2.5, 0.07, true)
	]),
	'/research-strands': frame('02 — Research', 53, 500, [
		c(70, 36, 11, 12, 0.28), c(90, 58, 5, 9, 0.14), c(62, 20, 3, 3, 0.12, true), c(44, 34, 7, 5, 0.12),
		c(88, 60, 2.5, 3, 0.07, true), c(76, 44, 2.5, 2.5, 0.07, true)
	]),
	'/people': frame('03 — People', 71, 450, [
		c(72, 30, 10, 11, 0.28), c(88, 60, 5, 8, 0.14), c(56, 46, 3, 3, 0.12, true), c(50, 16, 8, 5, 0.12),
		c(86, 62, 2.5, 3, 0.07, true), c(80, 22, 2.5, 2.5, 0.07, true)
	]),
	'/events': frame('04 — Events', 89, 450, [
		c(64, 40, 12, 12, 0.28), c(90, 26, 5, 9, 0.14), c(76, 68, 3, 3, 0.12, true), c(42, 22, 7, 5, 0.12),
		c(90, 24, 2.5, 3, 0.07, true), c(56, 30, 2.5, 2.5, 0.07, true)
	]),
	'/ethics': frame('05 — Ethics', 103, 450, [
		c(70, 44, 11, 12, 0.28), c(88, 18, 6, 6, 0.14), c(84, 54, 3, 3, 0.12, true), c(52, 26, 7, 5, 0.12),
		c(88, 20, 2.5, 2.5, 0.07, true), c(60, 40, 2.5, 2.5, 0.07, true)
	]),
	'/news': frame('06 — News', 127, 400, [
		c(68, 34, 11, 12, 0.28), c(90, 50, 5, 9, 0.14), c(58, 22, 3, 3, 0.12, true), c(46, 40, 7, 5, 0.12),
		c(90, 52, 2.5, 3, 0.07, true), c(76, 40, 2.5, 2.5, 0.07, true)
	]),
	'/foundations': frame('07 — Foundations', 151, 400, [
		c(72, 40, 10, 12, 0.28), c(88, 20, 6, 7, 0.14), c(62, 62, 3, 3, 0.12, true), c(48, 22, 7, 5, 0.12),
		c(88, 22, 2.5, 2.5, 0.07, true), c(78, 44, 2.5, 2.5, 0.07, true)
	]),
	'/glossary': frame('08 — Glossary', 173, 400, [
		c(66, 38, 12, 12, 0.28), c(90, 24, 5, 8, 0.14), c(78, 58, 3, 3, 0.12, true), c(50, 18, 7, 5, 0.12),
		c(90, 26, 2.5, 3, 0.07, true), c(58, 30, 2.5, 2.5, 0.07, true)
	])
};

// Pages the canvas doesn't draw (accessibility, the advisory-board route) get
// a field of their own but no eyebrow number.
const FALLBACK = { eyebrow: null, field: { ...PAGE_FRAMES['/glossary'].field, seed: 197 } };

/** The frame for a pathname; sub-pages (e.g. a glossary entry) share their section's. */
export function frameFor(pathname) {
	if (pathname === '/') return null;
	const key = Object.keys(PAGE_FRAMES).find(
		(path) => pathname === path || pathname.startsWith(`${path}/`)
	);
	return key ? PAGE_FRAMES[key] : FALLBACK;
}
