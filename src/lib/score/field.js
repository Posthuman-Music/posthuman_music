import { createScoreFlow } from "./flow.js";
import { voiceGeometry } from "./geometry.js";

const INK = "#171717";
const LINE = "#e5e5e5";

// A local visual interpretation of choice and execution; no external services.
export function mountScore(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const model = createScoreFlow();

  let width = 640;
  let height = 210;
  let pixelRatio = 0;
  let frame = 0;
  let running = !motion.matches;
  let inView = false;
  let destroyed = false;
  let lastTime = null;
  let lastPointerDecision = -Infinity;
  let activeTouchPointer = null;
  let pointer = { active: false, x: 0, y: 0 };

  function strokePath(points, alpha, thickness = 1) {
    if (points.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i];
      const [px, py] = points[i - 1];
      const middle = px + (x - px) * 0.5;
      ctx.bezierCurveTo(middle, py, middle, y, x, y);
    }
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = INK;
    ctx.lineWidth = thickness;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    const left = 14;
    const edge = width * 0.71;
    const right = width - 14;
    const count = width < 460 ? 10 : 15;
    const dx = (edge - left) / count;
    const vertical = (height - 38) / 4;
    const pitchUnit = Math.min(8, vertical * 0.18);
    const marks = new Map();

    for (let voice = 0; voice < 4; voice++) {
      const lane = model.lanes[voice];
      const baseline = 14 + vertical * (voice + 0.5);
      const { segments, head, lastMark } = voiceGeometry(lane, {
        edge, unit: dx, visibleUnits: count, baseline, pitchUnit,
      });
      ctx.save();
      ctx.beginPath();
      ctx.rect(left - 4, 0, edge - left + 8, height);
      ctx.clip();

      for (const segment of segments) {
        const points = segment.points.map(({ x, y }) => [x, y]);
        ctx.strokeStyle = LINE;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(points[0][0], baseline);
        ctx.lineTo(points.at(-1)[0], baseline);
        ctx.stroke();
        strokePath(points, 0.76, 1.15);
        strokePath(points.map(([x, y]) => [x, y + 3]), 0.12, 0.75);
        strokePath(points.map(([x, y]) => [x, y - 3]), 0.12, 0.75);

        for (const { x, y, record } of segment.points) {
          if (!record?.mark) continue;
          // Shared timestamps become one continuous bar between the outermost notes.
          const active = record === lastMark?.record;
          const mark = marks.get(record.at);
          if (mark) {
            mark.top = Math.min(mark.top, y);
            mark.bottom = Math.max(mark.bottom, y);
            mark.active ||= active;
          } else {
            marks.set(record.at, { x, top: y, bottom: y, active });
          }
          if (record.echo !== null) {
            const echoY = baseline - record.echo * pitchUnit + 4;
            ctx.strokeStyle = INK;
            ctx.lineWidth = 0.8;
            ctx.globalAlpha = 0.25;
            ctx.beginPath();
            ctx.moveTo(x - 3, echoY);
            ctx.lineTo(x + 3, echoY);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
      }
      ctx.restore();

      if (head) {
        ctx.strokeStyle = LINE;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        ctx.moveTo(edge, baseline);
        ctx.lineTo(right, baseline);
        ctx.stroke();
        lane.model.candidates[0].forEach((id, option) => {
          const positions = [[head.x, head.y]];
          for (let i = 0; i < 4; i++) {
            positions.push([
              edge + ((right - edge) * (i + 1)) / 4,
              baseline - lane.model.project(0, id, i) * pitchUnit,
            ]);
          }
          strokePath(positions, option === 0 ? 0.47 : 0.12, option === 0 ? 1.05 : 0.8);
          const final = positions[positions.length - 1];
          ctx.beginPath();
          ctx.arc(...final, option === 0 ? 3 : 2.1, 0, Math.PI * 2);
          ctx.lineWidth = 0.8;
          ctx.strokeStyle = INK;
          ctx.globalAlpha = option === 0 ? 0.55 : 0.2;
          ctx.stroke();
          ctx.globalAlpha = 1;
        });
      }

      if (lane.pulseTime > 0 && lastMark && !motion.matches && !lane.resting) {
        const age = 1 - lane.pulseTime / 650;
        ctx.beginPath();
        ctx.arc(lastMark.x, lastMark.y, 3 + age * 7, 0, Math.PI * 2);
        ctx.strokeStyle = INK;
        ctx.globalAlpha = (1 - age) * 0.25;
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(left - 4, 0, edge - left + 8, height);
    ctx.clip();
    ctx.fillStyle = INK;
    for (const { x, top, bottom, active } of marks.values()) {
      ctx.globalAlpha = active ? 1 : 0.72;
      ctx.fillRect(x - 1.2, top - 4.5, 2.4, bottom - top + 9);
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    if (pointer.active && !motion.matches) {
      ctx.strokeStyle = INK;
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  function resize() {
    if (destroyed) return;
    // Layout dimensions stay stable while the existing hero scales on scroll.
    const nextWidth = Math.max(canvas.clientWidth, 1);
    const nextHeight = Math.max(canvas.clientHeight, 1);
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    // Mobile browser chrome can resize the viewport without changing the score.
    // Assigning even the same canvas dimensions resets its entire backing store.
    if (nextWidth === width && nextHeight === height && ratio === pixelRatio) return;
    width = nextWidth;
    height = nextHeight;
    pixelRatio = ratio;
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  function canAnimate() {
    return running && inView && !document.hidden && !destroyed;
  }

  function step(now) {
    frame = 0;
    if (!canAnimate()) return;
    const delta = lastTime === null ? 0 : Math.min(now - lastTime, 64);
    lastTime = now;
    const changed = model.advance(delta);
    // An explicit start with reduced motion advances in discrete steps only.
    if (!motion.matches || changed) draw();
    frame = requestAnimationFrame(step);
  }

  function syncAnimation() {
    if (canAnimate()) {
      if (!frame) {
        lastTime = null;
        frame = requestAnimationFrame(step);
      }
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = null;
    }
  }

  function updatePointer(event) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;
    pointer = {
      active: true,
      x: Math.max(0, Math.min(width, ((event.clientX - rect.left) / rect.width) * width)),
      y: Math.max(0, Math.min(height, ((event.clientY - rect.top) / rect.height) * height)),
    };
    return true;
  }

  function influence() {
    model.influence((0.5 - pointer.y / height) * 2);
    lastPointerDecision = performance.now();
  }

  function pointerMove(event) {
    if (event.pointerType === "touch" && event.pointerId !== activeTouchPointer) return;
    if (!updatePointer(event)) return;
    if (performance.now() - lastPointerDecision > 180) influence();
    if (!canAnimate() || motion.matches) draw();
  }

  function pointerDown(event) {
    if (event.pointerType === "touch" && activeTouchPointer !== null && event.pointerId !== activeTouchPointer) return;
    if (!updatePointer(event)) return;
    if (event.pointerType === "touch") activeTouchPointer = event.pointerId;
    influence();
    draw();
  }

  function clearPointer() {
    pointer.active = false;
    draw();
  }

  function pointerUp(event) {
    if (event.pointerType !== "touch" || event.pointerId !== activeTouchPointer) return;
    activeTouchPointer = null;
    clearPointer();
  }

  function pointerCancel(event) {
    if (event.pointerType === "touch") pointerUp(event);
    else clearPointer();
  }

  function toggle() {
    running = !running;
    syncAnimation();
    draw();
  }

  let disturbanceBias = 0.95;
  function disturb(bias = -disturbanceBias) {
    disturbanceBias = bias;
    model.influence(bias);
    draw();
  }

  function keyDown(event) {
    if (event.key === " " || event.code === "Space") {
      event.preventDefault();
      if (!event.repeat) toggle();
    } else if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
      event.preventDefault();
      disturb(event.key === "ArrowUp" || event.key === "ArrowRight" ? 0.95 : -0.95);
    }
  }

  function motionChange() {
    running = !motion.matches;
    syncAnimation();
    draw();
  }

  const resizeObserver = new ResizeObserver(resize);
  const viewObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (!inView) {
      pointer.active = false;
      activeTouchPointer = null;
    }
    syncAnimation();
  });
  resizeObserver.observe(canvas);
  viewObserver.observe(canvas);
  const pointerListeners = {
    pointermove: pointerMove,
    pointerdown: pointerDown,
    pointerleave: clearPointer,
    pointerup: pointerUp,
    pointercancel: pointerCancel,
  };
  for (const [type, listener] of Object.entries(pointerListeners)) {
    canvas.addEventListener(type, listener, { passive: true });
  }
  canvas.addEventListener("keydown", keyDown);
  document.addEventListener("visibilitychange", syncAnimation);
  motion.addEventListener("change", motionChange);
  window.addEventListener("resize", resize, { passive: true });
  resize();

  return {
    toggle,
    disturb,
    destroy() {
      destroyed = true;
      syncAnimation();
      resizeObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener("visibilitychange", syncAnimation);
      motion.removeEventListener("change", motionChange);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("keydown", keyDown);
      for (const [type, listener] of Object.entries(pointerListeners)) {
        canvas.removeEventListener(type, listener);
      }
    },
  };
}
