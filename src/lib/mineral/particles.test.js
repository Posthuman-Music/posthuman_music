import assert from 'node:assert/strict';
import test from 'node:test';
import { buildField, HERO_CLUSTERS, SIZE_SCALE } from './particles.js';
import { PAGE_FRAMES, frameFor } from './frames.js';

test('the same seed always draws the same field', () => {
	assert.deepEqual(buildField({ seed: 11 }), buildField({ seed: 11 }));
	assert.notDeepEqual(buildField({ seed: 11 }), buildField({ seed: 12 }));
});

test('cluster weights and the uniform share sum to one', () => {
	const total = HERO_CLUSTERS.reduce((sum, cluster) => sum + cluster.w, 0.25);
	assert.ok(Math.abs(total - 1) < 1e-9);
});

test('points stay inside the field with the specified sizes and opacities', () => {
	const points = buildField({ density: 1600 });
	assert.ok(points.length > 1400 && points.length <= 1600);
	for (const p of points) {
		assert.ok(p.x >= 0 && p.x <= 100 && p.y >= 0 && p.y <= 100);
		assert.ok(p.r >= 0.4 * SIZE_SCALE - 0.01 && p.r <= 3 * SIZE_SCALE + 0.01);
		if (p.ember) assert.ok(p.o >= 0.6 && p.o <= 1);
		else assert.ok(p.o >= 0.18 && p.o <= 0.73);
	}
	assert.ok(points.some((p) => p.ember));
});

test('density scales the number of points', () => {
	assert.ok(buildField({ density: 200 }).length < buildField({ density: 900 }).length);
});

test('corner fields keep their own, fainter recipe', () => {
	const { seed, density, clusters } = PAGE_FRAMES['/about'].field;
	const points = buildField({ seed, density, clusters, variant: 'corner' });
	assert.ok(points.length > 0 && points.length < density);
	for (const p of points) {
		assert.ok(p.r >= 0.4 * SIZE_SCALE - 0.01 && p.r <= 2.75 * SIZE_SCALE + 0.01);
		if (!p.ember) assert.ok(p.o >= 0.16 && p.o <= 0.66);
	}
});

test('every page frame has weights summing to one with the corner scatter', () => {
	for (const { field } of Object.values(PAGE_FRAMES)) {
		const total = field.clusters.reduce((sum, cluster) => sum + cluster.w, 0.2);
		assert.ok(Math.abs(total - 1) < 1e-9);
	}
});

test('sub-pages share their section frame; home has none', () => {
	assert.equal(frameFor('/'), null);
	assert.equal(frameFor('/glossary/assemblage'), PAGE_FRAMES['/glossary']);
	assert.equal(frameFor('/accessibility').eyebrow, null);
});
