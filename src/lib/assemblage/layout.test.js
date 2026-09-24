import assert from "node:assert/strict";
import test from "node:test";
import { copyExclusion, cornerFragments, withinCopy } from "./layout.js";

test("the entire copy box and its gaps retain an 18px exclusion under a scaled panel", () => {
  const panel = { left: 40, top: 60, width: 800 * 0.88, height: 600 * 0.88 };
  const copy = {
    left: 40 + 100 * 0.88,
    top: 60 + 140 * 0.88,
    right: 40 + 700 * 0.88,
    bottom: 60 + 460 * 0.88,
  };
  const exclusion = copyExclusion(panel, copy, 800, 600);
  for (const [edge, expected] of Object.entries({ left: 82, top: 122, right: 718, bottom: 478 })) {
    assert.ok(Math.abs(exclusion[edge] - expected) < 1e-10);
  }
  for (const point of [[100, 140], [700, 460], [400, 300], [83, 123], [717, 477]]) {
    assert.equal(withinCopy(...point, exclusion), true, "paragraph gaps and padded edges are protected");
  }
  assert.equal(withinCopy(80, 300, exclusion), false);
  assert.equal(withinCopy(400, 120, exclusion), false);
});

test("narrow and desktop layouts keep four visible fragments in the top-left and bottom-right corners", () => {
  for (const width of [280, 320, 375, 1024]) {
    const exclusion = { left: 0, right: width, top: 96, bottom: 704 };
    const fragments = cornerFragments(width, 800, exclusion);
    assert.equal(fragments.length, 8);
    assert.deepEqual(fragments.flatMap((fragment, index) => fragment.visible ? [index] : []), [0, 1, 4, 5]);
    fragments.forEach((fragment, index) => {
      assert.ok(fragment.x >= 0 && fragment.x <= width);
      assert.ok(index < 4 ? fragment.y < exclusion.top : fragment.y > exclusion.bottom);
      assert.ok(!withinCopy(fragment.x, fragment.y, exclusion));
      assert.ok([fragment.x, fragment.y, fragment.angle, fragment.scale, fragment.length].every(Number.isFinite));
    });
    assert.ok(fragments.slice(0, 2).every((fragment) => fragment.x < width / 2 && fragment.y < exclusion.top));
    assert.ok(fragments.slice(4, 6).every((fragment) => fragment.x > width / 2 && fragment.y > exclusion.bottom));
  }
});

test("copy at the panel edges hides fragments when no safe top or bottom band remains", () => {
  const panel = { left: 0, top: 0, width: 320, height: 700 };
  const exclusion = copyExclusion(panel, { left: 0, top: 0, right: 320, bottom: 700 }, 320, 700);
  assert.deepEqual(exclusion, { left: 0, top: 0, right: 320, bottom: 700 });
  assert.ok(cornerFragments(320, 700, exclusion).every((fragment) => !fragment.visible));
  assert.ok(cornerFragments(320, 700, exclusion, true).every((fragment) => !fragment.visible));
});

test("opposite layouts occupy only the top-right and bottom-left corners at every size", () => {
  for (const width of [280, 320, 375, 1024]) {
    const exclusion = { left: 0, right: width, top: 96, bottom: 704 };
    const fragments = cornerFragments(width, 800, exclusion, true);
    assert.deepEqual(fragments.flatMap((fragment, index) => fragment.visible ? [index] : []), [2, 3, 6, 7]);
    assert.ok(fragments.slice(2, 4).every((fragment) => fragment.x > width / 2 && fragment.y < exclusion.top));
    assert.ok(fragments.slice(6, 8).every((fragment) => fragment.x < width / 2 && fragment.y > exclusion.bottom));
    for (const fragment of fragments.filter((fragment) => fragment.visible)) {
      assert.ok(!withinCopy(fragment.x, fragment.y, exclusion));
      assert.ok([fragment.x, fragment.y, fragment.angle, fragment.scale, fragment.length].every(Number.isFinite));
    }
  }
});

test("a single corner keeps only its outer fragment and still respects the copy exclusion", () => {
  const corners = { "top-left": 0, "top-right": 3, "bottom-right": 4, "bottom-left": 7 };
  for (const width of [280, 320, 375, 1024]) {
    const exclusion = { left: 0, right: width, top: 96, bottom: 704 };
    for (const opposite of [false, true]) {
      for (const [corner, expected] of Object.entries(corners)) {
        const fragments = cornerFragments(width, 800, exclusion, opposite, corner);
        assert.deepEqual(fragments.flatMap((fragment, index) => fragment.visible ? [index] : []), [expected]);
        assert.ok(!withinCopy(fragments[expected].x, fragments[expected].y, exclusion));
      }
      const bottomLeft = cornerFragments(width, 800, exclusion, opposite, "bottom-left")[7];
      assert.ok(bottomLeft.x < width / 2 && bottomLeft.y > exclusion.bottom);
      const noBottomBand = { ...exclusion, bottom: 760 };
      assert.ok(cornerFragments(width, 800, noBottomBand, opposite, "bottom-left")
        .every((fragment) => !fragment.visible));
    }
  }
});
