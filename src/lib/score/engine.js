// A local artistic model of choice and execution, not AI inference or a blockchain client.
export function createScoreEngine(seed = 73419, voiceCount = 4) {
  if (!Number.isInteger(voiceCount) || voiceCount < 1 || voiceCount > 4) {
    throw new RangeError("voiceCount must be between one and four");
  }
  let randomState = seed >>> 0;

  function random() {
    randomState = (Math.imul(1664525, randomState) + 1013904223) >>> 0;
    return randomState / 4294967296;
  }

  const motifs = [
    [0, 1, 0, -1],
    [0, 0, 1, 0],
    [0, -1, -1, 1],
    [0, 1, 2, 1],
    [0, -1, -2, -1],
    [0, 2, 0, -2],
  ];

  const engine = {
    tick: 0,
    memory: Array(voiceCount).fill(0),
    previous: [1, 3, 0, 4].slice(0, voiceCount),
    current: [1, 3, 0, 4].slice(0, voiceCount),
    bias: 0,
    ledger: [],
    pending: [],
    lastExecuted: Array(voiceCount).fill(0),
    lastEchoes: Array(voiceCount).fill(null),
    revision: 0,
  };

  function proposals(voice) {
    const last = engine.lastExecuted[voice];
    const target = Math.max(
      -2,
      Math.min(
        2,
        engine.memory[voice] * -0.45 +
          Math.sin(engine.tick * 0.29 + voice * 1.7) * 0.7 +
          engine.bias * 1.25,
      ),
    );

    return motifs
      .map((motif, id) => {
        const next = motif[(engine.tick + voice) % motif.length];
        const novelty = id === engine.previous[voice] ? -0.7 : 0.15;
        const continuity = -Math.abs(next - last) * 0.18;
        const score =
          -Math.abs(next - target) * 0.7 + novelty + continuity + random() * 0.4;
        return { id, next, score };
      })
      .sort((a, b) => b.score - a.score);
  }

  engine.decide = () => {
    engine.candidates = [];
    for (let voice = 0; voice < voiceCount; voice++) {
      const options = proposals(voice);
      engine.current[voice] = options[0].id;
      engine.candidates.push(options.slice(0, 3).map((option) => option.id));
    }
    engine.revision++;
  };

  engine.influence = (bias) => {
    engine.bias = Math.max(-1, Math.min(1, bias));
    engine.decide();
  };

  engine.execute = () => {
    // A clock event triggers fixed rules. Existing records and scheduled echoes retain their values.
    const due = engine.pending.filter((event) => event.at === engine.tick);
    engine.pending = engine.pending.filter((event) => event.at > engine.tick);
    const echoes = Array(voiceCount).fill(null);
    for (const event of due) echoes[event.voice] = event.pitch;

    const record = {
      tick: engine.tick,
      pitches: [],
      motifs: [...engine.current],
      echoes,
      durations: [],
    };

    for (let voice = 0; voice < voiceCount; voice++) {
      const motif = motifs[engine.current[voice]];
      const pitch = motif[(engine.tick + voice) % motif.length];
      record.pitches.push(pitch);
      record.durations.push(1 + ((engine.current[voice] + voice) % 3));
      engine.pending.push(
        Object.freeze({ at: engine.tick + 3, voice, pitch: -pitch }),
      );
      engine.memory[voice] =
        engine.memory[voice] * 0.76 +
        (pitch + (echoes[voice] ?? 0) * 0.35) * 0.24;
      engine.lastExecuted[voice] = pitch;
    }

    Object.freeze(record.pitches);
    Object.freeze(record.motifs);
    Object.freeze(record.echoes);
    Object.freeze(record.durations);
    Object.freeze(record);
    engine.ledger.push(record);
    if (engine.ledger.length > 96) engine.ledger.shift();
    engine.lastEchoes = echoes;
    engine.previous = [...engine.current];
    engine.tick++;
    engine.bias *= 0.87;
    if (engine.tick % 3 === 0) engine.decide();
    return record;
  };

  engine.project = (voice, id, ahead = 0) =>
    motifs[id][(engine.tick + voice + ahead) % 4];

  engine.decide();
  return engine;
}
