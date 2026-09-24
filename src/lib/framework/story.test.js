import assert from "node:assert/strict";
import test from "node:test";
import { progressForStory, stageStops, storyFrame } from "./story.js";

test("the full framework holds before shrinking and introducing the first strand", () => {
  for (const progress of [-1, 0, 0.05, 0.10]) {
    assert.deepEqual(storyFrame(progress), {
      strandId: null,
      compact: 0,
      textOpacity: 0,
      textOffset: 12,
    });
  }

  const shrinking = storyFrame(0.17);
  assert.equal(shrinking.strandId, null);
  assert.ok(shrinking.compact > 0 && shrinking.compact < 1);
  assert.equal(shrinking.textOpacity, 0);
  assert.equal(storyFrame(0.25).compact, 1);
});

test("scrolling reveals exactly four strands in order", () => {
  const seen = [];
  for (let step = 0; step <= 1000; step++) {
    const { strandId } = storyFrame(step / 1000);
    if (seen.at(-1) !== strandId) seen.push(strandId);
  }
  assert.deepEqual(seen, [null, "01", "02", "03", "04"]);
});

test("a strand's text is invisible when its identity changes", () => {
  for (const [boundary, previousId, nextId] of [
    [0.20, null, "01"],
    [0.40, "01", "02"],
    [0.60, "02", "03"],
    [0.80, "03", "04"],
  ]) {
    const before = storyFrame(boundary - 0.000001);
    const at = storyFrame(boundary);
    const after = storyFrame(boundary + 0.000001);
    assert.equal(before.strandId, previousId);
    assert.equal(at.strandId, nextId);
    assert.equal(after.strandId, nextId);
    assert.ok(before.textOpacity < 0.00001);
    assert.equal(at.textOpacity, 0);
    assert.ok(after.textOpacity < 0.00001);
    assert.equal(at.textOffset, 12);
  }
});

test("every strand has a long stable reading interval and a visible deep-link stop", () => {
  for (const [id, start, end] of [
    ["01", 0.25, 0.37],
    ["02", 0.43, 0.57],
    ["03", 0.63, 0.77],
    ["04", 0.83, 1],
  ]) {
    for (const progress of [start, (start + end) / 2, end, stageStops[id]]) {
      assert.deepEqual(storyFrame(progress), {
        strandId: id,
        compact: 1,
        textOpacity: 1,
        textOffset: 0,
      });
    }
  }
  assert.equal(storyFrame(stageStops.overview).strandId, null);
});

test("RS4 stays readable when the sticky story finishes", () => {
  assert.deepEqual(storyFrame(1), storyFrame(1.5));
  assert.equal(storyFrame(1).strandId, "04");
  assert.equal(storyFrame(1).textOpacity, 1);
});

test("reversing scroll retraces the exact visual state", () => {
  const positions = [0, 0.15, 0.20, 0.22, 0.30, 0.39, 0.40, 0.41, 0.50, 0.60, 0.79, 0.80, 0.90, 1];
  const down = positions.map(storyFrame);
  const up = [...positions].reverse().map(storyFrame).reverse();
  assert.deepEqual(up, down);
});

test("the graphic shrinks monotonically and all visual values remain bounded", () => {
  let lastCompact = 0;
  for (let step = -10; step <= 1010; step++) {
    const frame = storyFrame(step / 1000);
    assert.ok(frame.compact >= lastCompact);
    assert.ok(frame.compact >= 0 && frame.compact <= 1);
    assert.ok(frame.textOpacity >= 0 && frame.textOpacity <= 1);
    assert.ok(frame.textOffset >= 0 && frame.textOffset <= 12);
    lastCompact = frame.compact;
  }
});

test("invalid progress cannot leak NaN into rendering", () => {
  for (const progress of [undefined, null, NaN, "0.5", {}, -Infinity, Infinity]) {
    const frame = storyFrame(progress);
    for (const value of [frame.compact, frame.textOpacity, frame.textOffset]) {
      assert.ok(Number.isFinite(value));
    }
  }
  assert.deepEqual(storyFrame(Infinity), storyFrame(1));
  assert.deepEqual(storyFrame(-Infinity), storyFrame(0));
  assert.deepEqual(storyFrame(NaN), storyFrame(0));
});

test("viewport progress excludes the pinned panel and respects the header offset", () => {
  const geometry = { height: 5000, viewportHeight: 1000, stickyTop: 100 };
  assert.equal(progressForStory({ ...geometry, top: 500 }), 0);
  assert.equal(progressForStory({ ...geometry, top: 100 }), 0);
  assert.equal(progressForStory({ ...geometry, top: -1950 }), 0.5);
  assert.equal(progressForStory({ ...geometry, top: -4000 }), 1);
  assert.equal(progressForStory({ ...geometry, top: -4500 }), 1);
});

test("the default top offset and resized viewports yield normalized progress", () => {
  assert.equal(progressForStory({ top: -2000, height: 5000, viewportHeight: 1000 }), 0.5);
  assert.equal(progressForStory({ top: -2250, height: 5000, viewportHeight: 500 }), 0.5);
  assert.equal(progressForStory({ top: -500, height: 800, viewportHeight: 800 }), 1);
  assert.equal(progressForStory({ top: 0, height: 800, viewportHeight: 800 }), 0);
});

test("incomplete and invalid geometry leaves the overview stable", () => {
  for (const geometry of [
    undefined,
    {},
    { top: 0, height: 0, viewportHeight: 800 },
    { top: 0, height: 5000, viewportHeight: 0 },
    { top: NaN, height: 5000, viewportHeight: 800 },
    { top: 0, height: Infinity, viewportHeight: 800 },
    { top: 0, height: 5000, viewportHeight: 800, stickyTop: NaN },
  ]) {
    assert.equal(progressForStory(geometry), 0);
  }
});
