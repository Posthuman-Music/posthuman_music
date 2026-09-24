import assert from "node:assert/strict";
import test from "node:test";
import { createAssemblage } from "./model.js";

const unchanged = (node) => node.x === 0 && node.y === 0 && node.turn === 0;
const assertBounds = (nodes) => {
  assert.equal(nodes.length, 8);
  for (const node of nodes) {
    assert.ok(Number.isFinite(node.x) && Math.abs(node.x) <= 1);
    assert.ok(Number.isFinite(node.y) && Math.abs(node.y) <= 1);
    assert.ok(Number.isFinite(node.turn) && Math.abs(node.turn) <= 0.25);
  }
};

test("a disturbance reaches its fragment before neighbouring and second-hop fragments", () => {
  const model = createAssemblage();
  model.disturb(0, 1, 0.5);
  assert.ok(model.nodes.every(unchanged), "a new target must not teleport any fragment");
  model.advance(160);
  assert.ok(model.nodes[0].x > 0);
  assert.ok(model.nodes.slice(1).every(unchanged));

  model.advance(60);
  assert.ok(model.nodes[1].x > 0 && model.nodes[7].x > 0);
  assert.ok(unchanged(model.nodes[2]) && unchanged(model.nodes[6]));
  model.advance(160);
  assert.ok(model.nodes[2].x > 0 && model.nodes[6].x > 0);
  assert.ok([3, 4, 5].every((index) => unchanged(model.nodes[index])));
  model.settle();
  assert.ok(model.nodes[0].x > model.nodes[1].x);
  assert.ok(model.nodes[1].x > model.nodes[2].x);
});

test("clockwise propagation wraps between the final and first perimeter nodes", () => {
  const model = createAssemblage();
  model.disturb(7, -0.5, 1);
  model.advance(220);
  assert.ok(model.nodes[0].y > 0 && model.nodes[6].y > 0);
  assert.ok(unchanged(model.nodes[1]) && unchanged(model.nodes[5]));
  model.advance(180);
  assert.ok(model.nodes[1].y > 0 && model.nodes[5].y > 0);
  assert.ok([2, 3, 4].every((index) => unchanged(model.nodes[index])));
});

test("identical gestures and elapsed time produce deterministic arrangements", () => {
  const first = createAssemblage();
  const second = createAssemblage();
  for (let index = 0; index < 40; index++) {
    for (const model of [first, second]) {
      model.disturb(index % 8, Math.sin(index), Math.cos(index));
      model.advance(73);
    }
    assert.deepEqual(first.nodes, second.nodes);
  }
});

test("damping and delayed effects are stable across different frame sizes", () => {
  const singleFrame = createAssemblage();
  const manyFrames = createAssemblage();
  for (const model of [singleFrame, manyFrames]) model.disturb(2, 0.7, -0.4);
  singleFrame.advance(500);
  for (let frame = 0; frame < 50; frame++) manyFrames.advance(10);
  for (let index = 0; index < 8; index++) {
    for (const field of ["x", "y", "turn"]) {
      assert.ok(Math.abs(singleFrame.nodes[index][field] - manyFrames.nodes[index][field]) < 1e-12);
    }
  }
});

test("bursts stay bounded and discard stale propagation rather than building a backlog", () => {
  const model = createAssemblage();
  model.disturb(0, 1, 1);
  for (let gesture = 0; gesture < 10000; gesture++) model.disturb(4, 100, -100);
  model.advance(1e100);
  assertBounds(model.nodes);
  model.settle();
  assertBounds(model.nodes);
  assert.ok(unchanged(model.nodes[1]) && unchanged(model.nodes[7]), "old queued effects are replaced by recent gestures");
  assert.equal(model.nodes[4].x, 1);
  assert.equal(model.nodes[4].y, -1);
  assert.equal(model.nodes[4].turn, 0.25);
});

test("settle applies delayed consequences instantly and retains the new arrangement", () => {
  const model = createAssemblage();
  const animated = createAssemblage();
  for (const item of [model, animated]) item.disturb(3, -0.8, 0.6);
  model.settle();
  for (let frame = 0; frame < 10; frame++) animated.advance(1000);
  for (let index = 0; index < 8; index++) {
    for (const field of ["x", "y", "turn"]) {
      assert.ok(Math.abs(model.nodes[index][field] - animated.nodes[index][field]) < 1e-12);
    }
  }
  const settled = structuredClone(model.nodes);
  model.advance(1000);
  model.settle();
  assert.deepEqual(model.nodes, settled);
  assert.ok(model.nodes.some((node) => !unchanged(node)));
});

test("invalid inputs and long frame gaps cannot produce non-finite offsets", () => {
  const model = createAssemblage();
  for (const index of [-1, 8, NaN, 0.5]) model.disturb(index, 1, 1);
  model.disturb(0, NaN, Infinity);
  assert.ok(model.nodes.every(unchanged));
  model.disturb(1, 1, -1);
  for (const delta of [-20, NaN, Infinity, 0]) model.advance(delta);
  assert.ok(model.nodes.every(unchanged));
  model.advance(Number.MAX_VALUE);
  assertBounds(model.nodes);
  assert.ok(model.nodes[1].x > 0);
});
