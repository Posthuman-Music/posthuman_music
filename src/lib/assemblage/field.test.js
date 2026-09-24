import assert from "node:assert/strict";
import test from "node:test";
import { mountAssemblage } from "./field.js";

function target(properties = {}) {
  const events = new Map();
  return {
    ...properties,
    addEventListener(type, listener, options) {
      if (!events.has(type)) events.set(type, new Map());
      events.get(type).set(listener, options);
    },
    removeEventListener(type, listener) { events.get(type)?.delete(listener); },
    emit(type, event = {}) { for (const listener of events.get(type)?.keys() ?? []) listener(event); },
    listenerCount() { return [...events.values()].reduce((count, listeners) => count + listeners.size, 0); },
    optionsFor(type) { return [...(events.get(type)?.values() ?? [])]; },
  };
}

function harness(t, { reducedMotion = false, opposite = false, singleCorner = null } = {}) {
  const draws = [];
  const context = {};
  for (const method of ["save", "restore", "beginPath", "rect", "clip", "translate", "rotate", "moveTo", "bezierCurveTo", "stroke", "fillRect", "setTransform"]) {
    context[method] = (...args) => draws.at(-1)?.push([method, ...args]);
  }
  context.clearRect = (...args) => draws.push([["clearRect", ...args]]);
  const scale = 0.88;
  const panel = target({
    clientWidth: 800, clientHeight: 600,
    getBoundingClientRect: () => ({ left: 40, top: 60, width: 800 * scale, height: 600 * scale }),
  });
  const copy = { getBoundingClientRect: () => ({
    left: 40 + 100 * scale, top: 60 + 140 * scale,
    right: 40 + 700 * scale, bottom: 60 + 460 * scale,
  }) };
  const canvas = target({ getContext: () => context });
  const backingWrites = [];
  for (const [dimension, initial] of [["width", 300], ["height", 150]]) {
    let value = initial;
    Object.defineProperty(canvas, dimension, {
      get: () => value,
      set: (next) => { value = next; backingWrites.push([dimension, next]); },
    });
  }
  const motion = target({ matches: reducedMotion });
  const document = target({ hidden: false });
  const window = target({ devicePixelRatio: 3, matchMedia: () => motion });
  const resizes = [];
  const views = [];
  const observer = (instances) => class {
    constructor(callback) { this.callback = callback; this.targets = new Set(); instances.push(this); }
    observe(element) { this.targets.add(element); }
    disconnect() { this.targets.clear(); this.disconnected = true; }
    notify(entries) { this.callback(entries); }
  };
  const frames = new Map();
  let clock = 0;
  let nextId = 0;
  const globals = {
    window, document, performance: { now: () => clock },
    ResizeObserver: observer(resizes), IntersectionObserver: observer(views),
    requestAnimationFrame: (callback) => { const id = ++nextId; frames.set(id, callback); return id; },
    cancelAnimationFrame: (id) => frames.delete(id),
  };
  const originals = new Map();
  for (const [name, value] of Object.entries(globals)) {
    originals.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  }
  const controller = mountAssemblage(canvas, panel, copy, { opposite, singleCorner });
  t.after(() => {
    controller.destroy();
    for (const [name, descriptor] of originals) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  });
  return {
    canvas, panel, copy, document, window, motion, controller, draws, frames, resizes, views, backingWrites,
    geometry: () => structuredClone(draws.at(-1).filter(([method]) => method === "translate" || method === "rotate")),
    setTime: (now) => { clock = now; },
    inView: (isIntersecting) => views[0].notify([{ isIntersecting }]),
    pointer(x, y, pointerType = "mouse", pointerId = 1) {
      return { pointerType, pointerId, clientX: 40 + x * scale, clientY: 60 + y * scale,
        preventDefault() { throw new Error("pointer gestures must retain native scrolling"); } };
    },
    key(key) {
      const event = { key, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
      canvas.emit("keydown", event);
      return event;
    },
    frame(now) {
      clock = now;
      assert.equal(frames.size, 1);
      const [id, callback] = frames.entries().next().value;
      frames.delete(id);
      callback(now);
    },
  };
}

test("every draw clips the whole padded copy area with an even-odd exclusion", (t) => {
  const h = harness(t);
  assert.equal(h.draws.length, 1);
  assert.equal(h.frames.size, 0);
  assert.equal(h.canvas.width, 1600);
  assert.equal(h.canvas.height, 1200);
  assert.deepEqual(h.resizes[0].targets, new Set([h.panel, h.copy]));
  const first = h.draws[0];
  assert.deepEqual(first.find(([method]) => method === "clip"), ["clip", "evenodd"]);
  const rectangles = first.filter(([method]) => method === "rect");
  assert.deepEqual(rectangles[0], ["rect", 0, 0, 800, 600]);
  for (let index = 0; index < 4; index++) {
    assert.ok(Math.abs(rectangles[1][index + 1] - [82, 122, 636, 356][index]) < 1e-10);
  }
  assert.ok(first.findIndex(([method]) => method === "clip") < first.findIndex(([method]) => method === "translate"));
});

test("text and paragraph-gap gestures leave the arrangement unchanged while edge gestures influence it", (t) => {
  const h = harness(t, { reducedMotion: true });
  const before = h.geometry();
  for (const [x, y] of [[400, 150], [400, 300], [400, 455], [83, 123], [717, 477]]) {
    h.panel.emit("pointerdown", h.pointer(x, y));
    assert.deepEqual(h.geometry(), before);
  }
  h.panel.emit("pointerdown", h.pointer(40, 24));
  const changed = h.geometry();
  assert.notDeepEqual(changed, before);
  h.setTime(300);
  h.panel.emit("pointermove", h.pointer(400, 300));
  assert.deepEqual(h.geometry(), changed);
  assert.equal(h.frames.size, 0, "reduced-motion interactions settle without starting animation");
});

test("edge finger movement is passive and release or cancellation ends its influence", (t) => {
  const h = harness(t, { reducedMotion: true });
  h.panel.emit("pointerdown", h.pointer(40, 24, "touch", 7));
  const tapped = h.geometry();
  h.setTime(250);
  h.panel.emit("pointermove", h.pointer(10, 70, "touch", 7));
  assert.notDeepEqual(h.geometry(), tapped);
  for (const type of ["pointerdown", "pointermove", "pointerup", "pointercancel"]) {
    assert.ok(h.panel.optionsFor(type).every((options) => options?.passive === true));
  }
  h.panel.emit("pointerup", h.pointer(10, 70, "touch", 7));
  const releasedCount = h.draws.length;
  const released = h.geometry();
  h.setTime(500);
  h.panel.emit("pointermove", h.pointer(40, 24, "touch", 7));
  assert.equal(h.draws.length, releasedCount);
  assert.deepEqual(h.geometry(), released);

  h.panel.emit("pointerdown", h.pointer(40, 24, "touch", 8));
  h.panel.emit("pointercancel", h.pointer(40, 24, "touch", 8));
  const cancelledCount = h.draws.length;
  h.setTime(750);
  h.panel.emit("pointermove", h.pointer(10, 70, "touch", 8));
  assert.equal(h.draws.length, cancelledCount);
});

test("opposite corners respond to mouse, touch and keyboard while copy and unused corners stay untouched", (t) => {
  const h = harness(t, { reducedMotion: true, opposite: true });
  const before = h.geometry();
  for (const [x, y] of [[400, 150], [400, 300], [400, 455], [40, 24], [760, 576]]) {
    h.panel.emit("pointerdown", h.pointer(x, y));
    assert.deepEqual(h.geometry(), before);
  }
  h.panel.emit("pointerdown", h.pointer(760, 24));
  const mouseChanged = h.geometry();
  assert.notDeepEqual(mouseChanged, before);
  h.panel.emit("pointerdown", h.pointer(40, 576, "touch", 7));
  const touchChanged = h.geometry();
  assert.notDeepEqual(touchChanged, mouseChanged);
  h.panel.emit("pointerup", h.pointer(40, 576, "touch", 7));
  assert.equal(h.key("ArrowRight").defaultPrevented, true);
  assert.notDeepEqual(h.geometry(), touchChanged);
  const keyChanged = h.geometry();
  h.panel.emit("pointerdown", h.pointer(400, 300));
  assert.deepEqual(h.geometry(), keyChanged);
  assert.equal(h.frames.size, 0, "reduced-motion gestures remain static after settling");
});

test("one bottom-left fragment responds to mouse, touch and keyboard while all other corners and copy stay untouched", (t) => {
  const h = harness(t, { reducedMotion: true, singleCorner: "bottom-left" });
  const before = h.geometry();
  assert.equal(before.filter(([method]) => method === "translate").length, 1);
  for (const [x, y] of [[400, 150], [400, 300], [400, 455], [40, 24], [760, 24], [760, 576]]) {
    h.panel.emit("pointerdown", h.pointer(x, y));
    assert.deepEqual(h.geometry(), before);
  }
  h.panel.emit("pointerdown", h.pointer(40, 576));
  const mouseChanged = h.geometry();
  assert.notDeepEqual(mouseChanged, before);
  h.panel.emit("pointerdown", h.pointer(70, 560, "touch", 7));
  const touchChanged = h.geometry();
  assert.notDeepEqual(touchChanged, mouseChanged);
  h.panel.emit("pointerup", h.pointer(70, 560, "touch", 7));
  assert.equal(h.key("ArrowRight").defaultPrevented, true);
  assert.notDeepEqual(h.geometry(), touchChanged);
  assert.equal(h.geometry().filter(([method]) => method === "translate").length, 1);
  assert.equal(h.frames.size, 0, "reduced-motion interactions settle without starting animation");
});

test("idle motion stops offscreen and while hidden without catching up on return", (t) => {
  const h = harness(t);
  assert.equal(h.frames.size, 0);
  h.inView(true);
  h.inView(true);
  assert.equal(h.frames.size, 1);
  h.frame(0);
  const initial = h.geometry();
  h.frame(64);
  const moved = h.geometry();
  assert.notDeepEqual(moved, initial);
  h.inView(false);
  assert.equal(h.frames.size, 0);
  h.inView(true);
  h.frame(100000);
  assert.deepEqual(h.geometry(), moved);
  h.document.hidden = true;
  h.document.emit("visibilitychange");
  assert.equal(h.frames.size, 0);
  h.document.hidden = false;
  h.document.emit("visibilitychange");
  h.frame(200000);
  assert.deepEqual(h.geometry(), moved);
});

test("reduced motion is static, preferences resume idle drift, and Space pauses it", (t) => {
  const h = harness(t, { reducedMotion: true });
  h.inView(true);
  assert.equal(h.frames.size, 0);
  h.motion.matches = false;
  h.motion.emit("change");
  assert.equal(h.frames.size, 1);
  h.frame(0);
  h.frame(64);
  assert.equal(h.key(" ").defaultPrevented, true);
  assert.equal(h.frames.size, 0);
  const paused = h.geometry();
  assert.equal(h.key("ArrowRight").defaultPrevented, true);
  assert.notDeepEqual(h.geometry(), paused);
  assert.equal(h.frames.size, 0);
  h.key(" ");
  assert.equal(h.frames.size, 1);
  h.motion.matches = true;
  h.motion.emit("change");
  assert.equal(h.frames.size, 0);
});

test("cleanup cancels the loop and removes panel, canvas, window and preference listeners", (t) => {
  const h = harness(t);
  h.inView(true);
  h.controller.destroy();
  assert.equal(h.frames.size, 0);
  for (const element of [h.panel, h.canvas, h.window, h.document, h.motion]) {
    assert.equal(element.listenerCount(), 0);
  }
  for (const observer of [...h.resizes, ...h.views]) {
    assert.equal(observer.disconnected, true);
    assert.equal(observer.targets.size, 0);
  }
  const count = h.draws.length;
  h.panel.emit("pointerdown", h.pointer(40, 24));
  h.canvas.emit("keydown", { key: "ArrowRight" });
  h.window.emit("resize");
  h.document.emit("visibilitychange");
  h.motion.emit("change");
  h.resizes[0].notify([]);
  assert.equal(h.draws.length, count);
  assert.equal(h.frames.size, 0);
});

test("unchanged viewport and observer resizes leave offscreen corner canvases untouched", (t) => {
  const h = harness(t);
  const writes = h.backingWrites.length;
  const draws = h.draws.length;
  for (let i = 0; i < 100; i++) {
    h.window.emit("resize");
    h.resizes[0].notify([{ target: h.panel }, { target: h.copy }]);
  }
  assert.equal(h.backingWrites.length, writes);
  assert.equal(h.draws.length, draws);
  assert.equal(h.frames.size, 0);
});

test("copy reflow redraws the exclusion without resetting the backing store", (t) => {
  const h = harness(t);
  const writes = h.backingWrites.length;
  const draws = h.draws.length;
  const originalRect = h.copy.getBoundingClientRect;
  h.copy.getBoundingClientRect = () => {
    const rect = originalRect();
    return { ...rect, top: rect.top + 18, bottom: rect.bottom - 18 };
  };
  h.resizes[0].notify([{ target: h.copy }]);
  assert.equal(h.backingWrites.length, writes, "copy-only changes preserve the existing bitmap size");
  assert.equal(h.draws.length, draws + 1);
  const rects = h.draws.at(-1).filter(([method]) => method === "rect");
  assert.ok(rects[1][2] > 122, "the drawing exclusion follows the new copy position");
  h.window.emit("resize");
  assert.equal(h.draws.length, draws + 1, "a duplicate window notice does not redraw again");
});

test("real corner canvas dimensions and DPR changes are retained without duplicate work", (t) => {
  const h = harness(t);
  const writes = h.backingWrites.length;
  const draws = h.draws.length;
  h.panel.clientWidth = 900;
  h.window.emit("resize");
  h.resizes[0].notify([{ target: h.panel }]);
  assert.equal(h.canvas.width, 1800);
  assert.equal(h.canvas.height, 1200);
  assert.deepEqual(h.backingWrites.slice(writes), [["width", 1800]]);
  assert.equal(h.draws.length, draws + 1);

  h.window.devicePixelRatio = 1.5;
  h.window.emit("resize");
  assert.equal(h.canvas.width, 1350);
  assert.equal(h.canvas.height, 900);
  assert.equal(h.draws.length, draws + 2);
  assert.equal(h.frames.size, 0);
});
