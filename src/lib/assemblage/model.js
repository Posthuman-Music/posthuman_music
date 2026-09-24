const NODE_COUNT = 8;
const MAX_PENDING = 32;
const RESPONSE_MS = 180;
const clamp = (value, limit = 1) => Math.max(-limit, Math.min(limit, value));
const finite = (value) => Number.isFinite(value) ? value : 0;

// Offsets follow the perimeter clockwise; the renderer owns their resting positions.
export function createAssemblage() {
  const nodes = Array.from({ length: NODE_COUNT }, () => ({ x: 0, y: 0, turn: 0 }));
  const targets = nodes.map((node) => ({ ...node }));
  let pending = [];

  function apply({ index, x, y, turn }) {
    const target = targets[index];
    target.x = clamp(target.x + x);
    target.y = clamp(target.y + y);
    target.turn = clamp(target.turn + turn, 0.25);
  }

  function approach(deltaMs) {
    const amount = -Math.expm1(-deltaMs / RESPONSE_MS);
    nodes.forEach((node, index) => {
      const target = targets[index];
      node.x += (target.x - node.x) * amount;
      node.y += (target.y - node.y) * amount;
      node.turn += (target.turn - node.turn) * amount;
    });
  }

  function disturb(index, dx, dy) {
    if (!Number.isInteger(index) || index < 0 || index >= NODE_COUNT) return;
    const x = clamp(finite(dx));
    const y = clamp(finite(dy));
    if (x === 0 && y === 0) return;
    const impulse = { x: x * 0.34, y: y * 0.34, turn: (x - y) * 0.1 };
    apply({ index, ...impulse });

    for (const [distance, attenuation] of [[1, 0.44], [2, 0.18]]) {
      for (const direction of [-1, 1]) {
        pending.push({
          index: (index + direction * distance + NODE_COUNT) % NODE_COUNT,
          delay: distance * 180,
          x: impulse.x * attenuation,
          y: impulse.y * attenuation,
          turn: impulse.turn * attenuation,
        });
      }
    }
    // Keep recent gestures responsive instead of accumulating an unbounded backlog.
    if (pending.length > MAX_PENDING) pending.splice(0, pending.length - MAX_PENDING);
  }

  function advance(deltaMs) {
    let remaining = Math.min(1000, Math.max(0, finite(deltaMs)));
    while (remaining > 0) {
      const next = pending.length ? Math.min(...pending.map((event) => event.delay)) : remaining;
      const step = Math.min(remaining, next);
      approach(step);
      remaining -= step;
      for (const event of pending) event.delay -= step;

      const due = pending.filter((event) => event.delay <= 0);
      pending = pending.filter((event) => event.delay > 0);
      for (const event of due) apply(event);
    }
  }

  function settle() {
    for (const event of pending.sort((a, b) => a.delay - b.delay)) apply(event);
    pending = [];
    nodes.forEach((node, index) => Object.assign(node, targets[index]));
  }

  return { nodes, disturb, advance, settle };
}
