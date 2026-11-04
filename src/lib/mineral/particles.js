// Static particle field for Direction A ("Mineral"). Seeded, so every visit
// draws the same field; nothing here moves or reads in a direction.

// Gaussian clusters as % of the field's width/height. Their weights plus the
// 25% uniform scatter sum to 1. The weight sits right so a bottom-left title
// stays clear; the four `ember` clusters take the accent colour.
export const HERO_CLUSTERS = [
	{ x: 70, y: 38, sx: 9, sy: 13, w: 0.2 },
	{ x: 86, y: 22, sx: 5, sy: 6, w: 0.08 },
	{ x: 57, y: 62, sx: 12, sy: 7, w: 0.12 },
	{ x: 90, y: 66, sx: 4, sy: 9, w: 0.08 },
	{ x: 76, y: 50, sx: 2.2, sy: 2.6, w: 0.07, ember: true },
	{ x: 40, y: 30, sx: 6, sy: 4, w: 0.05 },
	{ x: 89, y: 18, sx: 2, sy: 2.4, w: 0.05, ember: true },
	{ x: 34, y: 22, sx: 2.4, sy: 2, w: 0.05, ember: true },
	{ x: 64, y: 80, sx: 2.4, sy: 2.2, w: 0.05, ember: true }
];

// The two recipes on the canvas: the full-bleed hero field, and the small
// corner field on every inner page, whose scatter thins towards the bottom
// left so it fades out under the page title.
const RECIPES = {
	hero: { uniform: 0.25, thinScatter: false, fallback: 'last', large: [3, 3], small: [0.8, 1.8], opacity: [0.18, 0.55] },
	corner: { uniform: 0.2, thinScatter: true, fallback: 'first', large: [3, 2.5], small: [0.8, 1.7], opacity: [0.16, 0.5] }
};

// All dots are drawn this much larger than the canvas recipe (Paulo, 2026-11-04).
export const SIZE_SCALE = 1.1;

// Park–Miller minimal standard generator.
export function seededRandom(seed) {
	let s = seed % 2147483647;
	if (s <= 0) s += 2147483646;
	return () => {
		s = (s * 16807) % 2147483647;
		return (s - 1) / 2147483646;
	};
}

/**
 * @param {{ density?: number, seed?: number, clusters?: typeof HERO_CLUSTERS, variant?: 'hero' | 'corner' }} [options]
 * @returns {{ x: number, y: number, r: number, o: number, ember: boolean }[]}
 *   x/y in % of the field, r (radius) in px, o = opacity.
 */
export function buildField({ density = 1400, seed = 11, clusters = HERO_CLUSTERS, variant = 'hero' } = {}) {
	const recipe = RECIPES[variant];
	const rnd = seededRandom(seed);
	const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) / 2;
	const points = [];
	for (let i = 0; i < density; i++) {
		const pick = rnd();
		let x;
		let y;
		let ember = false;
		if (pick < recipe.uniform) {
			x = rnd() * 100;
			y = rnd() * 100;
			if (recipe.thinScatter && rnd() > (x / 100) * (1 - y / 100) * 1.8) continue;
		} else {
			let acc = recipe.uniform;
			let cluster = recipe.fallback === 'first' ? clusters[0] : clusters[clusters.length - 1];
			for (const candidate of clusters) {
				acc += candidate.w;
				if (pick < acc) {
					cluster = candidate;
					break;
				}
			}
			x = cluster.x + gauss() * cluster.sx * 2;
			y = cluster.y + gauss() * cluster.sy * 2;
			ember = Boolean(cluster.ember);
		}
		if (x < 0 || x > 100 || y < 0 || y > 100) continue;
		const [large, largeSpan] = recipe.large;
		const [small, smallSpan] = recipe.small;
		const size = (rnd() < 0.04 ? large + rnd() * largeSpan : small + rnd() * smallSpan) * SIZE_SCALE;
		const [faint, faintSpan] = recipe.opacity;
		const o = ember ? 0.6 + rnd() * 0.4 : faint + rnd() * faintSpan;
		points.push({
			x: Number(x.toFixed(2)),
			y: Number(y.toFixed(2)),
			r: Number((size / 2).toFixed(2)),
			o: Number(o.toFixed(2)),
			ember
		});
	}
	return points;
}
