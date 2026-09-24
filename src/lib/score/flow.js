import { createScoreEngine } from "./engine.js";

const HISTORY_LIMIT = 128;
const PULSE_MS = 650;
const INITIAL_RESTS = [4800, 8900, 11700, 14500];
const INITIAL_MARKS = [320, 680, 1070, 1460];
const FLOW_SPEED = 1 / 1900;

function timingRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// Musical choices and temporal decisions have separate random streams.
export function createScoreFlow(seed = 73419) {
  let time = 0;
  const states = [];
  const burstRandom = timingRandom(seed ^ 0xc2b2ae35);
  let nextBurst = Infinity;
  let beatsRemaining = 0;
  let beatInterval = 0;
  const lanes = Array.from({ length: 4 }, (_, index) => {
    const laneSeed = (seed ^ Math.imul(index + 1, 0x9e3779b9)) >>> 0;
    const random = timingRandom(laneSeed ^ 0x85ebca6b);
    const lane = {
      distance: 0,
      records: [],
      resting: false,
      pulseTime: 0,
      model: createScoreEngine(laneSeed, 1),
    };
    states.push({
      random,
      nextMark: 350 + index * 340 + random() * 220,
      nextRest: 8000 + random() * 8000,
      restUntil: Infinity,
      pulseAt: -Infinity,
      segment: 0,
    });
    lane.records.push(Object.freeze({ at: 0, pitch: 0, echo: null, segment: 0, mark: false }));
    return lane;
  });

  // One constant speed keeps simultaneous marks vertically aligned in every lane.
  function distanceAt(at) {
    return at * FLOW_SPEED;
  }

  function append(lane, state, at, mark, musicalRecord) {
    lane.records.push(Object.freeze({
      at: distanceAt(at),
      pitch: musicalRecord?.pitches[0] ?? lane.model.lastExecuted[0],
      echo: musicalRecord?.echoes[0] ?? null,
      segment: state.segment,
      mark,
    }));
    if (lane.records.length > HISTORY_LIMIT) lane.records.shift();
  }

  function resume(lane, state, at) {
    lane.resting = false;
    state.segment++;
    append(lane, state, at, false);
    state.nextMark = at + 700 + state.random() * 1800;
    state.nextRest = at + 8000 + state.random() * 8000;
    state.restUntil = Infinity;
  }

  function mark(lane, state, at) {
    append(lane, state, at, true, lane.model.execute());
    state.pulseAt = at;
    state.nextMark = at + 700 + state.random() * 1800;
  }

  function sharedBeat(at) {
    if (!beatsRemaining) {
      beatsRemaining = 1 + Math.floor(burstRandom() * 4);
      beatInterval = 500 + burstRandom() * 180;
    }

    // Wait for room for the entire cluster, keeping every existing rest intact.
    const lastBeat = at + (beatsRemaining - 1) * beatInterval;
    const blocked = states.filter((state, index) => lanes[index].resting || state.nextRest <= lastBeat);
    if (blocked.length) {
      nextBurst = Math.max(...blocked.map((state) => Math.min(state.nextRest, state.restUntil)));
      return false;
    }

    // Every beat draws a fresh subset, even within the same short cluster.
    const count = 2 + Math.floor(burstRandom() * 3);
    const available = [0, 1, 2, 3];
    for (let i = 0; i < count; i++) {
      const choice = Math.floor(burstRandom() * available.length);
      const [index] = available.splice(choice, 1);
      mark(lanes[index], states[index], at);
    }
    beatsRemaining--;
    nextBurst = at + (beatsRemaining ? beatInterval : 12000 + burstRandom() * 12000);
    return true;
  }

  function advance(deltaMs) {
    if (!Number.isFinite(deltaMs) || deltaMs <= 0 || !Number.isFinite(time + deltaMs)) return false;
    const end = time + deltaMs;
    let boundary = false;

    // A single timeline makes shared beats exact, regardless of frame size.
    while (true) {
      const next = Math.min(nextBurst, ...states.map((state, index) =>
        lanes[index].resting ? state.restUntil : Math.min(state.nextMark, state.nextRest),
      ));
      if (next > end) break;

      // Rest boundaries take precedence; shared beats replace coincident solo marks.
      lanes.forEach((lane, index) => {
        const state = states[index];
        if (lane.resting && state.restUntil === next) {
          resume(lane, state, next);
          boundary = true;
        } else if (!lane.resting && state.nextRest === next) {
          append(lane, state, next, false);
          lane.resting = true;
          state.restUntil = next + 1100 + state.random() * 700;
          state.nextMark = Infinity;
          state.nextRest = Infinity;
          boundary = true;
        }
      });

      if (nextBurst === next) boundary = sharedBeat(next) || boundary;
      lanes.forEach((lane, index) => {
        const state = states[index];
        if (lane.resting || state.nextMark !== next) return;
        mark(lane, state, next);
        boundary = true;
      });
    }

    lanes.forEach((lane, index) => {
      const state = states[index];
      lane.distance = distanceAt(end);
      lane.pulseTime = Math.max(0, PULSE_MS - (end - state.pulseAt));
    });

    time = end;
    return boundary;
  }

  function influence(bias) {
    for (const lane of lanes) lane.model.influence(bias);
  }

  advance(30000);
  lanes.forEach((lane, index) => {
    const state = states[index];
    if (lane.resting) resume(lane, state, time);
    state.nextMark = time + INITIAL_MARKS[index] + state.random() * 220;
    state.nextRest = time + INITIAL_RESTS[index] + state.random() * 700;
    state.pulseAt = -Infinity;
    lane.pulseTime = 0;
  });
  nextBurst = time + 10000 + burstRandom() * 6000;

  return { lanes, advance, influence };
}
