import assert from "node:assert/strict";
import test from "node:test";
import { createScoreFlow } from "./flow.js";
import { voiceGeometry } from "./geometry.js";

const dimensions = { edge: 200, unit: 10, visibleUnits: 20, baseline: 50, pitchUnit: 4 };
const record = (at, pitch, segment, mark = true) => Object.freeze({
  at, pitch, segment, mark, echo: null,
});

test("rest boundaries divide history into separate paths without mutating committed records", () => {
  const records = [record(1, 0, 0), record(3, 1, 0, false), record(6, -1, 1, false), record(8, 2, 1)];
  const before = structuredClone(records);
  const lane = { distance: 9, resting: false, records };
  const result = voiceGeometry(lane, dimensions);

  assert.deepEqual(result.segments.map(({ id }) => id), [0, 1]);
  assert.deepEqual(result.segments.map(({ points }) => points.map(({ record }) => record?.segment ?? null)), [[0, 0], [1, 1, null]]);
  const oldEnd = result.segments[0].points.at(-1);
  const newStart = result.segments[1].points[0];
  assert.equal(oldEnd.x, 140);
  assert.equal(newStart.x, 170);
  assert.equal(newStart.x - oldEnd.x, 30, "the entire silent interval must survive as empty horizontal space");
  assert.equal(result.head.x, dimensions.edge);
  assert.equal(result.lastMark.record, records.at(-1));
  assert.deepEqual(records, before);
});

test("a resting lane ends at its committed boundary and has no projected head", () => {
  const boundary = record(4, 1, 2, false);
  const records = [record(1, -1, 2), record(3, 1, 2), boundary];
  const result = voiceGeometry({ distance: 6, resting: true, records }, dimensions);

  assert.equal(result.head, null);
  assert.equal(result.segments.length, 1);
  assert.equal(result.segments[0].points.at(-1).record, boundary);
  assert.equal(result.segments[0].points.at(-1).x, 180);
  assert.ok(result.segments[0].points.every(({ record }) => record !== null), "no synthetic continuation may fill the rest");
  assert.equal(result.lastMark.record, records[1], "an unmarked boundary is not a musical mark");
});

test("resuming creates an isolated unmarked segment before its first musical mark", () => {
  const records = [record(1, 0, 0), record(4, 1, 0, false), record(7, -1, 1, false)];
  const resumed = voiceGeometry({ distance: 7, resting: false, records }, dimensions);
  assert.equal(resumed.segments.length, 2);
  assert.equal(resumed.segments[1].points.length, 1);
  assert.equal(resumed.segments[1].points[0].record.mark, false);
  assert.equal(resumed.head.x, 200);
  assert.equal(resumed.head.y, 54);
  assert.equal(resumed.segments[0].points.at(-1).x, 170);

  const advancing = voiceGeometry({ distance: 8, resting: false, records }, dimensions);
  assert.deepEqual(advancing.segments[1].points.map(({ x }) => x), [190, 200]);
  assert.equal(advancing.segments[0].points.at(-1).x, 160);
  assert.equal(advancing.segments[1].points[0].x - advancing.segments[0].points.at(-1).x, 30, "flowing onward must not close the established rest gap");
});

test("cropping keeps one predecessor so an irregular trace enters the viewport continuously", () => {
  const records = [record(0, 0, 0), record(8, 1, 0), record(12, -1, 1), record(16, 2, 1), record(19, 0, 1)];
  const result = voiceGeometry({ distance: 20, resting: false, records }, { ...dimensions, visibleUnits: 5 });
  assert.equal(result.segments.length, 1);
  assert.equal(result.segments[0].id, 1);
  assert.deepEqual(result.segments[0].points.filter(({ record }) => record).map(({ record }) => record.at), [12, 16, 19]);
  assert.equal(result.segments[0].points[0].x, 120);
  assert.ok(result.segments[0].points[0].x < 150, "the entering curve retains its offscreen predecessor");
});

test("cropping cannot join the preceding segment to a newly visible segment", () => {
  const records = [record(8, 0, 0), record(12, 1, 0, false), record(16, -1, 1, false), record(19, 2, 1)];
  const result = voiceGeometry({ distance: 20, resting: false, records }, { ...dimensions, visibleUnits: 5 });
  assert.deepEqual(result.segments.map(({ id }) => id), [0, 1]);
  assert.equal(result.segments[0].points.length, 1);
  assert.equal(result.segments[0].points[0].record, records[1]);
  assert.equal(result.segments[1].points[0].record, records[2]);
});

test("empty and single-record histories remain safe at rest and while flowing", () => {
  for (const resting of [false, true]) {
    assert.deepEqual(voiceGeometry({ distance: 0, resting, records: [] }, dimensions), {
      segments: [], head: null, lastMark: null,
    });
    const point = record(0, 0, 0, false);
    const result = voiceGeometry({ distance: 0, resting, records: [point] }, dimensions);
    assert.equal(result.segments.length, 1);
    assert.equal(result.segments[0].points.length, 1);
    assert.equal(result.lastMark, null);
    assert.equal(result.head === null, resting);
  }
});

test("responsive mapping retains the same separated history and finite geometry", () => {
  const records = [record(1, 0, 0), record(3, 1, 0, false), record(4.2, -1, 1, false), record(7, 2, 1)];
  const lane = { distance: 8, resting: false, records };
  for (const width of [252, 320, 459, 460, 640, 860]) {
    const edge = width * 0.71;
    const visibleUnits = width < 460 ? 10 : 15;
    const unit = (edge - 14) / visibleUnits;
    const result = voiceGeometry(lane, { ...dimensions, edge, unit, visibleUnits });
    assert.deepEqual(result.segments.map(({ id }) => id), [0, 1]);
    const gap = result.segments[1].points[0].x - result.segments[0].points.at(-1).x;
    assert.ok(Math.abs(gap - 1.2 * unit) < 1e-9);
    for (const { points } of result.segments) {
      assert.ok(points.every(({ x, y }) => Number.isFinite(x) && Number.isFinite(y)));
    }
    assert.equal(result.head.x, edge);
    assert.equal(lane.distance, 8, "resizing must only remap the existing history");
  }
});

test("real simultaneous marks remain horizontally aligned as they travel at every width", () => {
  const probe = createScoreFlow();
  const initialDistance = probe.lanes[0].distance;
  const speed = initialDistance / 30000;
  probe.advance(60000);
  const groups = new Map();
  probe.lanes.forEach((lane, index) => {
    for (const point of lane.records) {
      if (!point.mark || point.at <= initialDistance) continue;
      if (!groups.has(point.at)) groups.set(point.at, []);
      groups.get(point.at).push(index);
    }
  });
  const shared = [...groups].find(([, voices]) => voices.length >= 2);
  assert.ok(shared, "the real score must produce an exactly simultaneous group");
  const [at, voices] = shared;
  const flow = createScoreFlow();
  // Replay to its birth; the tiny allowance avoids rounding before the event.
  flow.advance(at / speed - 30000 + 1e-7);
  const birthPositions = new Map();

  for (const elapsed of [0, 8000]) {
    flow.advance(elapsed);
    for (const width of [320, 860]) {
      const edge = width * 0.71;
      const visibleUnits = width < 460 ? 10 : 15;
      const unit = (edge - 14) / visibleUnits;
      const positions = voices.map((voice) => {
        const lane = flow.lanes[voice];
        const geometry = voiceGeometry(lane, { ...dimensions, edge, unit, visibleUnits, baseline: 20 + voice * 40 });
        const point = geometry.segments.flatMap(({ points }) => points).find(({ record }) => record?.mark && record.at === at);
        assert.ok(point, "the shared mark remains in the visible history");
        return point.x;
      });
      assert.equal(new Set(positions).size, 1, "shared marks have exactly the same x across their voices");
      if (!elapsed) {
        assert.ok(Math.abs(positions[0] - edge) < 1e-7, "shared marks begin at the production edge");
        birthPositions.set(width, positions[0]);
      } else {
        assert.ok(positions[0] < birthPositions.get(width), "the aligned group travels left together");
      }
    }
  }
});
