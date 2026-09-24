import assert from "node:assert/strict";
import test from "node:test";
import { mountScore } from "./field.js";
import { createScoreFlow } from "./flow.js";

function eventTarget(properties = {}) {
  const listeners = new Map();
  const registrations = [];
  return {
    ...properties,
    addEventListener(type, listener, options) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(listener);
      registrations.push({ type, listener, options });
    },
    removeEventListener(type, listener) {
      listeners.get(type)?.delete(listener);
    },
    emit(type, event = {}) {
      for (const listener of listeners.get(type) ?? []) listener(event);
    },
    listenerCount() {
      return [...listeners.values()].reduce((count, set) => count + set.size, 0);
    },
    optionsFor(type) {
      return registrations.filter((entry) => entry.type === type).map((entry) => entry.options);
    },
  };
}

function harness(t, { reducedMotion = false, width = 640, height = 210 } = {}) {
  const draws = [];
  const strokes = [];
  let path = [];
  const ctx = {};
  for (const method of [
    "beginPath", "moveTo", "lineTo", "bezierCurveTo", "stroke", "fillRect",
    "save", "restore", "rect", "clip", "arc", "setTransform",
  ]) {
    ctx[method] = (...args) => draws.at(-1)?.push([method, ...args]);
  }
  for (const method of ["beginPath", "moveTo", "lineTo", "bezierCurveTo", "arc"]) {
    ctx[method] = (...args) => {
      draws.at(-1)?.push([method, ...args]);
      if (method === "beginPath") path = [];
      else path.push([method, ...args]);
    };
  }
  ctx.stroke = () => {
    draws.at(-1)?.push(["stroke"]);
    strokes.at(-1)?.push(structuredClone(path));
  };
  ctx.clearRect = (...args) => {
    draws.push([["clearRect", ...args]]);
    strokes.push([]);
  };

  let bounds = { left: 0, top: 0, width, height };
  const canvas = eventTarget({
    clientWidth: width,
    clientHeight: height,
    getContext: () => ctx,
    getBoundingClientRect: () => bounds,
  });
  const backingWrites = [];
  for (const [dimension, initial] of [["width", 300], ["height", 150]]) {
    let value = initial;
    Object.defineProperty(canvas, dimension, {
      get: () => value,
      set: (next) => { value = next; backingWrites.push([dimension, next]); },
    });
  }
  const motion = eventTarget({ matches: reducedMotion });
  const document = eventTarget({ hidden: false });
  const window = eventTarget({
    devicePixelRatio: 3,
    matchMedia: () => motion,
  });
  const resizeObservers = [];
  const viewObservers = [];
  const observerClass = (instances) => class {
    constructor(callback) {
      this.callback = callback;
      this.targets = new Set();
      this.disconnected = false;
      instances.push(this);
    }
    observe(target) { this.targets.add(target); }
    disconnect() { this.targets.clear(); this.disconnected = true; }
    notify(entries) { this.callback(entries); }
  };
  const frames = new Map();
  let nextFrame = 0;
  let clock = 0;
  const globals = {
    window,
    document,
    performance: { now: () => clock },
    ResizeObserver: observerClass(resizeObservers),
    IntersectionObserver: observerClass(viewObservers),
    requestAnimationFrame: (callback) => {
      const id = ++nextFrame;
      frames.set(id, callback);
      return id;
    },
    cancelAnimationFrame: (id) => frames.delete(id),
  };
  const original = new Map();
  for (const [name, value] of Object.entries(globals)) {
    original.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
    Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
  }

  const controller = mountScore(canvas);
  t.after(() => {
    controller.destroy();
    for (const [name, descriptor] of original) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  });

  return {
    canvas, controller, draws, strokes, frames, motion, document, window, backingWrites,
    resizeObservers, viewObservers,
    snapshot: () => structuredClone(draws.at(-1)),
    setBounds: (value) => { bounds = value; },
    setTime: (value) => { clock = value; },
    setInView: (isIntersecting) => viewObservers[0].notify([{ isIntersecting }]),
    key(key, repeat = false) {
      const event = {
        key, code: key === " " ? "Space" : key, repeat, defaultPrevented: false,
        preventDefault() { this.defaultPrevented = true; },
      };
      canvas.emit("keydown", event);
      return event;
    },
    frame(now) {
      clock = now;
      assert.equal(frames.size, 1, "exactly one animation frame should be pending");
      const [id, callback] = frames.entries().next().value;
      frames.delete(id);
      callback(now);
    },
  };
}

test("the initial score renders without animating before intersection", (t) => {
  const h = harness(t);
  assert.equal(h.draws.length, 1);
  assert.equal(h.frames.size, 0);
  assert.equal(h.canvas.width, 1280, "device pixel ratio is capped at two");
  assert.equal(h.canvas.height, 420);
  assert.ok(h.viewObservers[0].targets.has(h.canvas));

  h.setInView(false);
  assert.equal(h.frames.size, 0);
  h.setInView(true);
  assert.equal(h.frames.size, 1);
  h.setInView(true);
  assert.equal(h.frames.size, 1, "repeated visibility notices must not duplicate the loop");
  h.frame(1000);
  const first = h.snapshot();
  h.frame(1064);
  assert.notDeepEqual(h.snapshot(), first);
});

test("pause and resume preserve the fractional score position", (t) => {
  const h = harness(t);
  h.setInView(true);
  h.frame(1000);
  h.frame(1064);
  h.frame(1128);
  const before = h.snapshot();

  assert.equal(h.key(" ").defaultPrevented, true);
  assert.equal(h.frames.size, 0);
  assert.deepEqual(h.snapshot(), before, "pausing must not snap marks to a whole tick");

  h.key(" ", true);
  assert.equal(h.frames.size, 0, "holding Space must not repeatedly toggle playback");
  h.key(" ");
  assert.deepEqual(h.snapshot(), before);
  h.frame(50000);
  assert.deepEqual(h.snapshot(), before, "paused wall-clock time must not advance the score");
  h.frame(50016);
  assert.notDeepEqual(h.snapshot(), before);
});

test("offscreen and hidden intervals do not cause catch-up on return", (t) => {
  const h = harness(t);
  h.setInView(true);
  h.frame(0);
  h.frame(64);
  h.frame(128);
  const before = h.snapshot();

  h.setInView(false);
  assert.equal(h.frames.size, 0);
  h.setInView(true);
  h.frame(100000);
  assert.deepEqual(h.snapshot(), before);

  h.document.hidden = true;
  h.document.emit("visibilitychange");
  assert.equal(h.frames.size, 0);
  h.document.hidden = false;
  h.document.emit("visibilitychange");
  h.frame(200000);
  assert.deepEqual(h.snapshot(), before);
  h.frame(200016);
  assert.notDeepEqual(h.snapshot(), before);
});

test("reduced motion starts paused and explicit playback only redraws discrete steps", (t) => {
  const h = harness(t, { reducedMotion: true });
  h.setInView(true);
  assert.equal(h.frames.size, 0);
  const initial = h.snapshot();

  h.key(" ");
  h.frame(0);
  assert.deepEqual(h.snapshot(), initial);
  let heldFrames = 0;
  let changedFrames = 0;
  for (let frame = 1; frame <= 250; frame++) {
    const beforeCount = h.draws.length;
    const before = h.snapshot();
    h.frame(frame * 32);
    const redraws = h.draws.length - beforeCount;
    assert.ok(redraws === 0 || redraws === 1, "a frame may publish at most one event snapshot");
    if (redraws === 0) {
      heldFrames++;
      assert.deepEqual(h.snapshot(), before, "between irregular lane events the score stays visually still");
    } else {
      changedFrames++;
      assert.notDeepEqual(h.snapshot(), before, "a lane event advances the discrete score snapshot");
    }
  }
  assert.ok(changedFrames >= 3, "explicit playback must publish multiple independent lane events");
  assert.ok(heldFrames > changedFrames, "reduced motion must not redraw the continuous flow between events");
});

test("motion preferences pause the score and restore autoplay when reduction is disabled", (t) => {
  const h = harness(t);
  h.setInView(true);
  h.frame(0);
  h.frame(64);
  h.motion.matches = true;
  h.motion.emit("change");
  assert.equal(h.frames.size, 0);
  h.motion.matches = false;
  h.motion.emit("change");
  assert.equal(h.frames.size, 1);
  const before = h.snapshot();
  h.frame(50000);
  assert.deepEqual(h.snapshot(), before);
  h.frame(50016);
  assert.notDeepEqual(h.snapshot(), before);
});

test("mouse positions account for the hero transform", (t) => {
  const h = harness(t);
  h.setBounds({ left: 40, top: 30, width: 320, height: 105 });
  h.canvas.emit("pointerdown", { pointerType: "mouse", clientX: 200, clientY: 56.25 });
  const ring = h.snapshot().findLast((operation) => operation[0] === "arc" && operation[3] === 18);
  assert.ok(ring, "pointer influence should have a visible ring");
  assert.deepEqual(ring.slice(1, 3), [320, 52.5]);
  assert.equal(h.canvas.width, 1280, "the scroll transform must not resize the drawing buffer");

  h.setTime(250);
  h.canvas.emit("pointermove", { pointerType: "mouse", clientX: 250, clientY: 95 });
  const movedRing = h.snapshot().findLast((operation) => operation[0] === "arc" && operation[3] === 18);
  assert.deepEqual(movedRing.slice(1, 3), [420, 130]);
});

test("an active finger influences future paths without blocking native page scrolling", (t) => {
  const h = harness(t);
  let prevented = 0;
  const touch = (clientY, pointerId = 7) => ({
    pointerType: "touch", pointerId, clientX: 320, clientY,
    preventDefault() { prevented++; },
  });
  h.canvas.emit("pointerdown", touch(20));
  const before = h.snapshot();
  h.setTime(250);
  h.canvas.emit("pointermove", touch(190));
  const after = h.snapshot();
  const curves = (draw) => draw.filter((operation) => operation[0] === "bezierCurveTo");
  const marks = (draw) => draw.filter((operation) => operation[0] === "fillRect");
  assert.notDeepEqual(curves(after), curves(before), "finger movement must influence possible futures");
  assert.deepEqual(marks(after), marks(before), "touch influence must not rewrite committed marks");
  assert.equal(prevented, 0);
  for (const type of ["pointerdown", "pointermove", "pointerup", "pointercancel"]) {
    assert.ok(h.canvas.optionsFor(type).every((options) => options?.passive === true));
  }

  h.canvas.emit("pointerup", touch(190));
  assert.ok(!h.snapshot().some((operation) => operation[0] === "arc" && operation[3] === 18));
  const releasedDrawCount = h.draws.length;
  h.setTime(500);
  h.canvas.emit("pointermove", touch(20));
  assert.equal(h.draws.length, releasedDrawCount, "released touches must no longer influence the score");
});

test("touch cancellation clears its influence target and ignores unrelated fingers", (t) => {
  const h = harness(t);
  const touch = (pointerId, clientY = 40) => ({ pointerType: "touch", pointerId, clientX: 320, clientY });
  h.canvas.emit("pointerdown", touch(7));
  const active = h.snapshot();
  const activeDrawCount = h.draws.length;
  h.canvas.emit("pointerdown", touch(8, 180));
  h.canvas.emit("pointermove", touch(8, 180));
  h.canvas.emit("pointercancel", touch(8));
  assert.equal(h.draws.length, activeDrawCount);
  assert.deepEqual(h.snapshot(), active);

  h.canvas.emit("pointercancel", touch(7));
  assert.ok(!h.snapshot().some((operation) => operation[0] === "arc" && operation[3] === 18));
  const cancelledDrawCount = h.draws.length;
  h.setTime(500);
  h.canvas.emit("pointermove", touch(7, 180));
  assert.equal(h.draws.length, cancelledDrawCount);
  h.canvas.emit("pointerdown", touch(8));
  assert.equal(h.draws.length, cancelledDrawCount + 1, "a new finger can interact after cancellation");
});

test("arrow keys influence choices while preserving the committed score", (t) => {
  const h = harness(t, { reducedMotion: true });
  h.setInView(true);
  const before = h.snapshot();
  assert.equal(h.key("ArrowUp").defaultPrevented, true);
  const upper = h.snapshot();
  assert.equal(h.key("ArrowDown").defaultPrevented, true);
  const lower = h.snapshot();
  const marks = (draw) => draw.filter((operation) => operation[0] === "fillRect");
  assert.deepEqual(marks(upper), marks(before));
  assert.deepEqual(marks(lower), marks(before));
  assert.notDeepEqual(upper, lower);
  assert.equal(h.frames.size, 0, "keyboard influence must not start reduced-motion playback");
  assert.equal(h.key("ArrowLeft").defaultPrevented, true);
  assert.equal(h.key("ArrowRight").defaultPrevented, true);
  const drawCount = h.draws.length;
  assert.equal(h.key("Tab").defaultPrevented, false);
  assert.equal(h.draws.length, drawCount);
});

test("destroy cancels animation and disconnects every observer and listener", (t) => {
  const h = harness(t);
  h.setInView(true);
  assert.equal(h.frames.size, 1);
  assert.ok(h.canvas.listenerCount() > 0);
  h.controller.destroy();

  assert.equal(h.frames.size, 0);
  for (const target of [h.canvas, h.document, h.motion, h.window]) {
    assert.equal(target.listenerCount(), 0);
  }
  for (const observer of [...h.resizeObservers, ...h.viewObservers]) {
    assert.equal(observer.disconnected, true);
    assert.equal(observer.targets.size, 0);
  }
  const drawCount = h.draws.length;
  h.document.emit("visibilitychange");
  h.window.emit("resize");
  h.motion.emit("change");
  h.canvas.emit("pointerdown", { clientX: 10, clientY: 10 });
  h.key(" ");
  h.key("ArrowUp");
  assert.equal(h.frames.size, 0);
  assert.equal(h.draws.length, drawCount);
});

test("resizing to narrow layouts keeps all canvas geometry finite", (t) => {
  const h = harness(t, { width: 280, height: 176 });
  for (const width of [252, 280, 320, 460, 768]) {
    h.canvas.clientWidth = width;
    h.resizeObservers[0].notify([{ target: h.canvas }]);
    assert.equal(h.canvas.width, width * 2);
    assert.equal(h.canvas.height, 352);
    for (const [method, ...args] of h.snapshot()) {
      assert.ok(args.every(Number.isFinite), `${method} must receive finite coordinates at ${width}px`);
    }
  }
  assert.equal(h.frames.size, 0, "resizing alone must not start playback outside the viewport");
});

test("unchanged viewport and observer resizes do not rebuild an offscreen score", (t) => {
  const h = harness(t, { width: 350, height: 172 });
  const writes = h.backingWrites.length;
  const draws = h.draws.length;
  for (let i = 0; i < 100; i++) {
    h.window.emit("resize");
    h.resizeObservers[0].notify([{ target: h.canvas }]);
  }
  assert.equal(h.backingWrites.length, writes, "unchanged dimensions must never reset the canvas");
  assert.equal(h.draws.length, draws, "offscreen resize noise must not cause new draws");
  assert.equal(h.frames.size, 0);
});

test("real score dimensions and pixel density still update once without restarting playback", (t) => {
  const h = harness(t, { width: 350, height: 172 });
  const initialWrites = h.backingWrites.length;
  const initialDraws = h.draws.length;
  h.canvas.clientWidth = 390;
  h.window.emit("resize");
  h.resizeObservers[0].notify([{ target: h.canvas }]);
  assert.equal(h.canvas.width, 780);
  assert.equal(h.canvas.height, 344);
  assert.deepEqual(h.backingWrites.slice(initialWrites), [["width", 780]]);
  assert.equal(h.draws.length, initialDraws + 1, "observer notification reuses the same resize result");

  h.window.devicePixelRatio = 1.5;
  h.window.emit("resize");
  assert.equal(h.canvas.width, 585);
  assert.equal(h.canvas.height, 258);
  assert.equal(h.draws.length, initialDraws + 2);
  assert.equal(h.frames.size, 0);

  h.setInView(true);
  h.frame(1000);
  h.frame(1064);
  const animated = h.snapshot();
  const animatedDraws = h.draws.length;
  h.window.emit("resize");
  assert.equal(h.draws.length, animatedDraws);
  assert.deepEqual(h.snapshot(), animated, "resize noise preserves the current composition");
  assert.equal(h.frames.size, 1, "the existing playback loop remains intact");
});

function laneBaseline(voice, height) {
  return 14 + ((height - 38) / 4) * (voice + 0.5);
}

test("shared pairs, trios, and quartets render as single travelling bars at mobile and desktop widths", (t) => {
  const probe = createScoreFlow();
  const initialDistance = probe.lanes[0].distance;
  const speed = initialDistance / 30000;
  probe.advance(180000);
  const groups = new Map();
  probe.lanes.forEach((lane, voice) => {
    for (const record of lane.records) {
      if (!record.mark || record.at <= initialDistance) continue;
      if (!groups.has(record.at)) groups.set(record.at, []);
      groups.get(record.at).push({ voice, record });
    }
  });
  const examples = new Map();
  for (const [at, points] of [...groups].sort(([a], [b]) => a - b)) {
    if (points.length >= 2 && !examples.has(points.length)) {
      examples.set(points.length, { at, points, time: at / speed - 30000 + 3000 });
    }
  }
  assert.deepEqual([...examples.keys()].sort(), [2, 3, 4]);
  const h = harness(t);
  h.setInView(true);
  h.frame(0);
  let elapsed = 0;

  for (const { at, points, time } of [...examples.values()].sort((a, b) => a.time - b.time)) {
    while (elapsed < time) {
      elapsed += Math.min(64, time - elapsed);
      h.draws.length = 0;
      h.strokes.length = 0;
      h.frame(elapsed);
    }
    for (const [width, height] of [[320, 172], [860, 210]]) {
      h.canvas.clientWidth = width;
      h.canvas.clientHeight = height;
      h.resizeObservers[0].notify([{ target: h.canvas }]);
      const edge = width * 0.71;
      const unit = (edge - 14) / (width < 460 ? 10 : 15);
      const x = edge - ((30000 + elapsed) * speed - at) * unit;
      const ys = points.map(({ voice, record }) =>
        laneBaseline(voice, height) - record.pitch * Math.min(8, (height - 38) / 4 * 0.18),
      );
      const bars = h.snapshot().filter(([method, left]) => method === "fillRect" && Math.abs(left + 1.2 - x) < 1e-8);
      assert.equal(bars.length, 1, "one continuous bar replaces the separate simultaneous marks");
      const [, , top, , length] = bars[0];
      assert.equal(top, Math.min(...ys) - 4.5);
      assert.equal(top + length, Math.max(...ys) + 4.5);
      assert.ok(x < edge, "the connection remains visible after travelling away from its birth point");
    }
  }
});

function structuralPaths(h, voice, height) {
  const baseline = laneBaseline(voice, height);
  const halfLane = (height - 38) / 8;
  return h.strokes.at(-1).flatMap((path) => {
    if (path.some(([method]) => method === "arc")) return [];
    const points = path.flatMap(([, ...args]) => {
      const result = [];
      for (let i = 0; i < args.length; i += 2) result.push([args[i], args[i + 1]]);
      return result;
    });
    if (!points.length) return [];
    const meanY = points.reduce((sum, [, y]) => sum + y, 0) / points.length;
    if (Math.abs(meanY - baseline) >= halfLane) return [];
    const trace = path.some(([method]) => method === "bezierCurveTo");
    const guide = points.every(([, y]) => Math.abs(y - baseline) < 1e-9);
    return trace || guide ? [points] : [];
  });
}

function assertUnbridgedGaps(h, flow, width, height) {
  const edge = width * 0.71;
  const unit = (edge - 14) / (width < 460 ? 10 : 15);
  let checked = 0;
  flow.lanes.forEach((lane, voice) => {
    const paths = structuralPaths(h, voice, height);
    for (let i = 1; i < lane.records.length; i++) {
      const before = lane.records[i - 1];
      const after = lane.records[i];
      if (before.segment === after.segment) continue;
      const left = edge - (lane.distance - before.at) * unit;
      const right = edge - (lane.distance - after.at) * unit;
      if (right <= 10 || left >= edge) continue;
      const middle = (Math.max(10, left) + Math.min(edge, right)) / 2;
      checked++;
      for (const points of paths) {
        const xs = points.map(([x]) => x);
        assert.ok(
          !(Math.min(...xs) < middle && Math.max(...xs) > middle),
          "neither a main trace, parallel trace, nor faint guide may cross a committed rest gap in lane " + voice,
        );
      }
    }
  });
  assert.ok(checked > 0, "the rendered history must exercise at least one visible rest gap");
}

for (const width of [252, 640]) {
  test("all rendered traces and guides preserve rest gaps at " + width + "px", (t) => {
    const height = width < 460 ? 172 : 210;
    const h = harness(t, { width, height });
    const flow = createScoreFlow();
    assertUnbridgedGaps(h, flow, width, height);
    h.setInView(true);
    h.frame(0);
    for (let frame = 1; frame <= 100; frame++) {
      flow.advance(32);
      h.frame(frame * 32);
    }
    assertUnbridgedGaps(h, flow, width, height);
  });
}

test("a live rest removes future paths while history moves, then resumes in a separate segment", (t) => {
  const width = 252;
  const height = 172;
  const voice = 0;
  const edge = width * 0.71;
  const right = width - 14;
  const unit = (edge - 14) / 10;
  const baseline = laneBaseline(voice, height);
  const h = harness(t, { width, height });
  const flow = createScoreFlow();
  const futureTips = () => h.snapshot().filter(([method, x, y]) =>
    method === "arc" && Math.abs(x - right) < 1e-9 &&
    Math.abs(y - baseline) < (height - 38) / 8,
  );
  h.setInView(true);
  h.frame(0);
  assert.equal(futureTips().length, 3);
  let firstBoundaryX;
  let observedTravel = false;
  let resumed = false;

  for (let frame = 1; frame <= 300; frame++) {
    flow.advance(32);
    h.frame(frame * 32);
    const lane = flow.lanes[voice];
    if (lane.resting) {
      assert.equal(futureTips().length, 0, "a resting lane must not draw possible futures");
      const boundaryX = edge - (lane.distance - lane.records.at(-1).at) * unit;
      firstBoundaryX ??= boundaryX;
      observedTravel ||= boundaryX < firstBoundaryX - 0.5;
      for (const points of structuralPaths(h, voice, height)) {
        assert.ok(points.every(([x]) => x <= boundaryX + 1e-8), "history must stop at its old boundary instead of extending into the resting area");
      }
    } else if (firstBoundaryX !== undefined) {
      assert.equal(futureTips().length, 3, "future paths return when production resumes");
      assert.equal(lane.records.at(-1).mark, false, "resumption begins with a separate unmarked boundary");
      assert.notEqual(lane.records.at(-1).segment, lane.records.at(-2).segment);
      assertUnbridgedGaps(h, flow, width, height);
      resumed = true;
      break;
    }
  }
  assert.ok(observedTravel, "the prior history must continue travelling during a production rest");
  assert.ok(resumed, "the lane must complete a rest and resume during the observation window");
});
