import assert from "node:assert/strict";
import test from "node:test";
import { createScoreFlow } from "./flow.js";

const timing = (flow) => flow.lanes.map((lane) => ({
  distance: lane.distance,
  resting: lane.resting,
  pulseTime: lane.pulseTime,
  records: lane.records.map(({ at, segment, mark }) => ({ at, segment, mark })),
}));
const musicalState = (flow) => flow.lanes.map((lane) => ({
  ...timing({ lanes: [lane] })[0],
  records: lane.records,
  candidates: lane.model.candidates,
  memory: lane.model.memory,
}));

test("four independent voices start with useful history, quiet pulses, and staggered marks", () => {
  const flow = createScoreFlow();
  assert.equal(flow.lanes.length, 4);
  for (const lane of flow.lanes) {
    assert.equal(lane.resting, false);
    assert.equal(lane.pulseTime, 0);
    assert.ok(lane.records.filter((record) => record.mark).length >= 10);
    assert.equal(lane.model.current.length, 1);
    assert.equal(lane.model.candidates.length, 1);
    assert.ok(Number.isFinite(lane.model.project(0, lane.model.current[0])));
  }

  const markTimes = [[], [], [], []];
  let prior = flow.lanes.map((lane) => lane.model.tick);
  let firstRest = null;
  for (let time = 20; time <= 16000; time += 20) {
    flow.advance(20);
    flow.lanes.forEach((lane, index) => {
      if (lane.model.tick !== prior[index]) markTimes[index].push(time);
      prior[index] = lane.model.tick;
    });
    if (firstRest === null && flow.lanes.some((lane) => lane.resting)) firstRest = time;
  }
  assert.equal(new Set(markTimes.map((times) => times[0])).size, 4);
  assert.ok(firstRest >= 4800 && firstRest <= 5500);
  for (const times of markTimes) {
    const intervals = times.slice(1).map((time, index) => time - times[index]);
    assert.ok(new Set(intervals).size >= 3, "each voice has irregular mark intervals");
  }
  assert.equal(new Set(flow.lanes.map((lane) => lane.distance)).size, 1);
});

test("all voices share one constant speed through marks, shared beats, and rests", () => {
  const flow = createScoreFlow();
  const rates = flow.lanes.map((lane) => lane.distance / 30000);
  const previousDistances = flow.lanes.map((lane) => lane.distance);
  assert.equal(flow.advance(10), false);
  assert.equal(new Set(rates).size, 1);
  for (const rate of rates) assert.ok(rate > 0.85 / 1900 && rate < 1.15 / 1900);
  rates.forEach((rate, index) => {
    assert.ok(Math.abs((flow.lanes[index].distance - previousDistances[index]) / 10 - rate) < 1e-12);
  });

  for (const elapsed of [5000, 17000, 43000, 180000]) {
    const before = flow.lanes.map((lane) => lane.distance);
    flow.advance(elapsed);
    assert.equal(new Set(flow.lanes.map((lane) => lane.distance)).size, 1);
    rates.forEach((rate, index) => {
      assert.ok(Math.abs((flow.lanes[index].distance - before[index]) / elapsed - rate) < 1e-12);
    });
  }
});

test("rare shared clusters contain one to four beats with fresh groups of two to four voices", () => {
  const participationCounts = new Set();
  const runLengths = new Set();
  const subsets = new Set();
  const clusterGaps = [];
  const openingWaits = [];
  let changingRuns = 0;
  let checkedRests = 0;

  for (const seed of [7, 37, 73419]) {
    const flow = createScoreFlow(seed);
    const rates = flow.lanes.map((lane) => lane.distance / 30000);
    const seen = new WeakSet(flow.lanes.flatMap((lane) => lane.records));
    const events = [];

    // Short batches retain every event without depending on a rendering frame rate.
    for (let elapsed = 0; elapsed < 600000; elapsed += 20000) {
      flow.advance(20000);
      flow.lanes.forEach((lane, index) => {
        for (const record of lane.records) {
          if (seen.has(record)) continue;
          seen.add(record);
          events.push({ time: record.at / rates[index], lane: index, record });
        }
      });
    }

    const shared = [];
    const marks = events.filter(({ record }) => record.mark).sort((a, b) => a.time - b.time);
    for (const event of marks) {
      const beat = shared.at(-1);
      if (beat && Math.abs(beat.time - event.time) < 1e-6) beat.lanes.push(event.lane);
      else shared.push({ time: event.time, lanes: [event.lane] });
    }
    const beats = shared.filter(({ lanes }) => lanes.length > 1);
    assert.ok(beats.length > 0, "shared beats must occur during the observation window");
    assert.ok(beats[0].time >= 40000, "the opening keeps at least ten seconds of independent marks");
    openingWaits.push(beats[0].time - 30000);

    const runs = [];
    for (const beat of beats) {
      assert.ok(beat.lanes.length >= 2 && beat.lanes.length <= 4);
      assert.equal(new Set(beat.lanes).size, beat.lanes.length, "a voice executes only once per shared beat");
      participationCounts.add(beat.lanes.length);
      subsets.add([...beat.lanes].sort().join(","));
      const run = runs.at(-1);
      const gap = run ? beat.time - run.at(-1).time : Infinity;
      if (gap <= 1000) {
        assert.ok(gap >= 500 - 1e-6 && gap <= 680 + 1e-6, "successive shared beats form a short, readable rhythm");
        run.push(beat);
      } else {
        assert.ok(gap >= 12000 - 1e-6, "clusters remain separated by an independent passage");
        if (Number.isFinite(gap)) clusterGaps.push(gap);
        runs.push([beat]);
      }
    }

    for (const run of runs) {
      assert.ok(run.length >= 1 && run.length <= 4);
      // The final cluster may continue past the observation window.
      if (run === runs.at(-1)) continue;
      runLengths.add(run.length);
      if (new Set(run.map(({ lanes }) => [...lanes].sort().join(","))).size > 1) changingRuns++;
    }

    for (let lane = 0; lane < 4; lane++) {
      const lineage = events.filter((event) => event.lane === lane);
      for (let index = 1; index < lineage.length; index++) {
        const before = lineage[index - 1];
        const after = lineage[index];
        if (before.record.segment === after.record.segment) continue;
        assert.equal(before.record.mark, false, "no ordinary or shared mark can follow a rest's closing boundary");
        assert.equal(after.record.mark, false, "resumption starts with a boundary before any new marks");
        assert.equal(after.record.segment, before.record.segment + 1);
        assert.ok(after.time - before.time >= 1100 - 1e-6);
        assert.ok(after.time - before.time <= 1800 + 1e-6);
        checkedRests++;
      }
    }
  }

  assert.deepEqual([...participationCounts].sort(), [2, 3, 4]);
  assert.deepEqual([...runLengths].sort(), [1, 2, 3, 4]);
  assert.ok(subsets.size >= 8, "different pairs, trios, and the full ensemble can coincide");
  assert.ok(changingRuns > 3, "successive beats independently change their participating voices");
  assert.ok(checkedRests > 100, "automatic silence remains intact across many shared clusters");
  assert.ok(Math.min(...openingWaits) < 16000, "a shared cluster can appear earlier in the opening");
  // Individual waits may exceed twenty-four seconds when existing rests postpone a cluster.
  assert.ok(clusterGaps.reduce((sum, gap) => sum + gap, 0) / clusterGaps.length < 24000,
    "shared clusters recur more often while still allowing independent passages");
});

test("a true rest emits only boundary endpoints and leaves a travelling gap in the lineage", () => {
  const flow = createScoreFlow();
  const lane = flow.lanes[0];
  while (!lane.resting) flow.advance(10);
  const ending = lane.records.at(-1);
  const records = [...lane.records];
  const tick = lane.model.tick;
  const distance = lane.distance;
  assert.equal(ending.mark, false);

  flow.advance(500);
  assert.equal(lane.resting, true);
  assert.deepEqual(lane.records, records);
  assert.equal(lane.model.tick, tick);
  assert.ok(lane.distance > distance, "history keeps moving during silence");

  while (lane.resting) flow.advance(10);
  const beginning = lane.records.at(-1);
  assert.equal(beginning.mark, false);
  assert.equal(beginning.segment, ending.segment + 1);
  assert.ok(beginning.at > ending.at);
  assert.equal(lane.model.tick, tick, "rest endpoints do not execute musical marks");
  assert.equal(lane.records.length, records.length + 1);
});

test("seeding and elapsed time reproduce the same score regardless of frame partition", () => {
  const oneFrame = createScoreFlow(7);
  const manyFrames = createScoreFlow(7);
  oneFrame.advance(90000);
  for (let frame = 0; frame < 9000; frame++) manyFrames.advance(10);
  assert.deepEqual(musicalState(oneFrame), musicalState(manyFrames));
  const different = createScoreFlow(8);
  different.advance(90000);
  assert.notDeepEqual(timing(oneFrame), timing(different));
});

test("visitor influence changes music without retiming voices or rewriting history", () => {
  const untouched = createScoreFlow();
  const influenced = createScoreFlow();
  const committed = influenced.lanes.map((lane) => [...lane.records]);
  const values = structuredClone(committed);
  for (let frame = 0; frame < 900; frame++) {
    if (frame % 5 === 0) influenced.influence(Math.sin(frame));
    untouched.advance(100);
    influenced.advance(100);
    assert.deepEqual(timing(influenced), timing(untouched));
  }
  assert.deepEqual(committed, values);
  assert.ok(committed.flat().every(Object.isFrozen));
  assert.notDeepEqual(influenced.lanes.map((lane) => lane.records), untouched.lanes.map((lane) => lane.records));
});

test("echoes remain tied to three actual local marks, including across rests", () => {
  const flow = createScoreFlow();
  flow.advance(90000);
  for (const lane of flow.lanes) {
    const marks = lane.records.filter((record) => record.mark);
    assert.ok(new Set(marks.map((record) => record.segment)).size > 1);
    for (let index = 3; index < marks.length; index++) {
      assert.equal(marks[index].echo, -marks[index - 3].pitch);
    }
  }
});

test("long-running independent voices retain bounded immutable history and finite state", () => {
  const flow = createScoreFlow();
  for (let minute = 0; minute < 60; minute++) {
    flow.advance(60000);
    for (const lane of flow.lanes) {
      assert.ok(lane.records.length <= 128);
      assert.ok(lane.model.ledger.length <= 96);
      assert.ok(lane.model.pending.length <= 3);
      assert.ok(lane.records.every(Object.isFrozen));
      assert.ok(Number.isFinite(lane.distance));
      assert.ok(lane.pulseTime >= 0 && lane.pulseTime <= 650);
      assert.ok(lane.records.every((record) => Number.isFinite(record.at) && record.at <= lane.distance));
    }
  }
});
