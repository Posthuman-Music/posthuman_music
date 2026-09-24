import assert from 'node:assert/strict';
import test from 'node:test';
import { layoutTimeline } from './overview.js';

const records = (length) => Array.from({ length }, (_, index) => ({
	key: `event-${index}`,
	event: { title: `Event ${index}` }
}));

function assertFits(layout, width) {
	const historyWidth = width * layout.historyEnd / 100;
	assert.equal(layout.historyEnd, 82);
	assert.ok(layout.nodes.length <= 10);
	for (const [index, node] of layout.nodes.entries()) {
		assert.ok(Number.isFinite(node.x));
		assert.ok(Number.isFinite(node.labelWidth));
		assert.ok(node.labelWidth > 0);
		assert.ok(node.x - node.labelWidth / 2 >= -0.00001);
		assert.ok(node.x + node.labelWidth / 2 <= historyWidth + 0.00001);
		assert.equal(node.side, index % 2 === 0 ? 'above' : 'below');
		if (index > 0) assert.ok(node.x > layout.nodes[index - 1].x);
		if (index > 1) {
			const previous = layout.nodes[index - 2];
			assert.ok(node.x - node.labelWidth / 2 - (previous.x + previous.labelWidth / 2) >= 12 - 0.00001);
		}
	}
}

test('all four current events remain individual on a 320px timeline', () => {
	const entries = records(4);
	const result = layoutTimeline(entries, 320);
	assert.equal(result.nodes.length, 4);
	assert.deepEqual(result.nodes.map((node) => node.entries), entries.map((entry) => [entry]));
	assert.deepEqual(result.nodes.map((node) => node.key), entries.map((entry) => entry.key));
	assertFits(result, 320);
});

test('large archives group consecutively without losing events or adding rows', () => {
	const entries = records(60);
	for (const width of [250, 320, 480, 640, 1000, 1600, 3000]) {
		const result = layoutTimeline(entries, width);
		assertFits(result, width);
		assert.ok(result.nodes.length < entries.length);
		assert.deepEqual(result.nodes.flatMap((node) => node.entries), entries);
		assert.equal(new Set(result.nodes.map((node) => node.key)).size, result.nodes.length);
	}
});

test('same-side labels fit without overlap across archive sizes and screen widths', () => {
	for (const width of [250, 280, 320, 390, 600, 639, 640, 768, 1000, 1440]) {
		for (const length of [1, 2, 3, 4, 5, 8, 10, 11, 30, 60, 300]) {
			const entries = records(length);
			const result = layoutTimeline(entries, width);
			assertFits(result, width);
			assert.deepEqual(result.nodes.flatMap((node) => node.entries), entries);
		}
	}
});

test('group keys are deterministic and include both endpoints', () => {
	const entries = records(60);
	const result = layoutTimeline(entries, 320);
	assert.deepEqual(layoutTimeline(entries, 320), result);
	for (const node of result.nodes) {
		assert.equal(node.key, `group:${JSON.stringify([node.entries[0].key, node.entries.at(-1).key])}`);
	}
});

test('a single event is centered in the history region and empty input stays empty', () => {
	assert.deepEqual(layoutTimeline(), { nodes: [], historyEnd: 82 });
	assert.deepEqual(layoutTimeline([], 320), { nodes: [], historyEnd: 82 });
	const { nodes } = layoutTimeline(records(1), 1000);
	assert.equal(nodes[0].x, 410);
	assert.equal(nodes[0].side, 'above');
});

test('invalid or transient widths still return finite bounded geometry', () => {
	for (const width of [0, -100, 1, 249]) {
		assertFits(layoutTimeline(records(60), width), 250);
	}
	for (const width of [NaN, Infinity, -Infinity, undefined, null]) {
		assertFits(layoutTimeline(records(60), width), 1000);
	}
});

test('layout does not mutate the prepared timeline or its entries', () => {
	const entries = Object.freeze(records(60).map(Object.freeze));
	const original = [...entries];
	const result = layoutTimeline(entries, 320);
	assert.deepEqual(entries, original);
	assert.equal(result.nodes[0].entries[0], entries[0]);
	assert.notEqual(result.nodes[0].entries, entries);
});
