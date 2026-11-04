import assert from 'node:assert/strict';
import test from 'node:test';
import { decay, easeInOutSine, settled, smoothDamp } from './easing.js';

test('ease-in-out sine runs 0 → 1, flat at both ends, clamped', () => {
	assert.equal(easeInOutSine(0), 0);
	assert.equal(easeInOutSine(1), 1);
	assert.ok(Math.abs(easeInOutSine(0.5) - 0.5) < 1e-12);
	assert.ok(easeInOutSine(0.05) < 0.05 / 2);
	assert.equal(easeInOutSine(-1), 0);
	assert.equal(easeInOutSine(2), 1);
});

test('smoothDamp arrives without overshooting', () => {
	const s = { x: 0, v: 0 };
	let max = 0;
	for (let i = 0; i < 240; i++) max = Math.max(max, smoothDamp(s, 10, 0.3, 1 / 60));
	assert.ok(max <= 10 + 1e-9);
	assert.ok(settled(s, 10));
});

test('smoothDamp is frame-rate independent', () => {
	const a = { x: 0, v: 0 };
	const b = { x: 0, v: 0 };
	for (let i = 0; i < 30; i++) smoothDamp(a, 1, 0.4, 1 / 60);
	for (let i = 0; i < 60; i++) smoothDamp(b, 1, 0.4, 1 / 120);
	assert.ok(Math.abs(a.x - b.x) < 0.01);
});

test('decay halves over one half-life', () => {
	assert.ok(Math.abs(decay(1, 0.25, 0.25) - 0.5) < 1e-12);
});
