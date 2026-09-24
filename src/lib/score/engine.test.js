import assert from "node:assert/strict";
import test from "node:test";
import { createScoreEngine } from "./engine.js";

test("the same seed and visitor inputs reproduce the same score", () => {
  const first = createScoreEngine(127);
  const second = createScoreEngine(127);
  const different = createScoreEngine(128);

  for (let tick = 0; tick < 160; tick++) {
    if (tick % 7 === 0) {
      const influence = Math.sin(tick / 5);
      for (const engine of [first, second, different]) engine.influence(influence);
    }
    assert.deepEqual(first.execute(), second.execute());
    different.execute();
  }

  assert.deepEqual(first.candidates, second.candidates);
  assert.deepEqual(first.memory, second.memory);
  assert.deepEqual(first.pending, second.pending);
  assert.notDeepEqual(first.ledger, different.ledger);
});

test("visitor influence and later execution cannot rewrite committed records", () => {
  const engine = createScoreEngine();
  for (let tick = 0; tick < 10; tick++) engine.execute();
  const committed = [...engine.ledger];
  const values = structuredClone(committed);

  for (const influence of [-1, 1, -0.5, 0.75]) {
    engine.influence(influence);
    engine.execute();
  }

  assert.deepEqual(committed, values);
  for (let index = 0; index < committed.length; index++) {
    const record = committed[index];
    assert.equal(engine.ledger[index], record);
    assert.ok(Object.isFrozen(record));
    for (const field of ["pitches", "motifs", "echoes", "durations"]) {
      assert.ok(Object.isFrozen(record[field]));
    }
  }
  assert.throws(() => { committed[0].pitches[0] = 99; }, TypeError);
  assert.throws(() => { committed[0].tick = 99; }, TypeError);
});

test("opposing influences change future choices without executing a step", () => {
  const lower = createScoreEngine();
  const upper = createScoreEngine();
  for (let tick = 0; tick < 20; tick++) {
    lower.execute();
    upper.execute();
  }
  const prior = structuredClone(lower.ledger);
  const revision = lower.revision;

  lower.influence(-1);
  upper.influence(1);

  assert.equal(lower.tick, 20);
  assert.equal(upper.tick, 20);
  assert.equal(lower.revision, revision + 1);
  assert.deepEqual(lower.ledger, prior);
  assert.deepEqual(upper.ledger, prior);
  assert.notDeepEqual(lower.current, upper.current);
  const nextTotal = (engine) => engine.current.reduce(
    (sum, id, voice) => sum + engine.project(voice, id), 0,
  );
  assert.ok(nextTotal(upper) > nextTotal(lower));
});

test("scheduled echoes execute exactly three ticks later despite changed decisions", () => {
  const engine = createScoreEngine();
  const first = engine.execute();
  const scheduled = [...engine.pending];

  assert.deepEqual(first.echoes, [null, null, null, null]);
  assert.ok(scheduled.every(Object.isFrozen));
  for (const influence of [1, -1]) {
    engine.influence(influence);
    const record = engine.execute();
    assert.deepEqual(record.echoes, [null, null, null, null]);
    for (const event of scheduled) assert.ok(engine.pending.includes(event));
  }

  engine.influence(0.8);
  const fourth = engine.execute();
  assert.equal(fourth.tick, first.tick + 3);
  assert.deepEqual(fourth.echoes, first.pitches.map((pitch) => -pitch));
  for (const event of scheduled) assert.ok(!engine.pending.includes(event));
});

test("long-running scores retain bounded history and only upcoming echoes", () => {
  const engine = createScoreEngine();
  for (let tick = 0; tick < 10000; tick++) {
    if (tick % 37 === 0) engine.influence(Math.sin(tick));
    engine.execute();
    assert.ok(engine.ledger.length <= 96);
    assert.ok(engine.pending.length <= 12);
    assert.ok(engine.pending.every((event) =>
      event.at >= engine.tick && event.at <= engine.tick + 2,
    ));
  }

  assert.equal(engine.ledger.length, 96);
  assert.equal(engine.ledger[0].tick, engine.tick - 96);
  assert.equal(engine.ledger.at(-1).tick, engine.tick - 1);
  assert.equal(engine.pending.length, 12);
  assert.equal(new Set(engine.pending.map((event) => `${event.at}:${event.voice}`)).size, 12);
  assert.ok(engine.memory.every(Number.isFinite));
});
