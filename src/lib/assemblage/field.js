import { createAssemblage } from "./model.js";
import { copyExclusion, cornerFragments, withinCopy } from "./layout.js";

export function mountAssemblage(canvas, panel, copy, { opposite = false, singleCorner = null } = {}) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const model = createAssemblage();
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 1;
  let height = 1;
  let pixelRatio = 0;
  let exclusion = { left: 0, top: 0, right: 1, bottom: 1 };
  let fragments = [];
  let frame = 0;
  let lastTime = null;
  let age = 0;
  let inView = false;
  let paused = false;
  let destroyed = false;
  let active = -1;
  let activeTouch = null;
  let lastGesture = -Infinity;

  function position(fragment, index) {
    const node = model.nodes[index];
    const drift = motion.matches ? 0 : Math.sin(age * 0.0004 + index * 1.3);
    return {
      x: fragment.x + node.x * 12 * fragment.scale + drift * 0.8,
      y: fragment.y + node.y * 8 * fragment.scale + drift * 1.2,
      angle: fragment.angle + node.turn + drift * 0.012,
    };
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.rect(exclusion.left, exclusion.top,
      exclusion.right - exclusion.left, exclusion.bottom - exclusion.top);
    ctx.clip("evenodd");
    ctx.strokeStyle = "#171717";
    ctx.fillStyle = "#171717";

    fragments.forEach((fragment, index) => {
      if (!fragment.visible) return;
      const point = position(fragment, index);
      const points = Array.from({ length: 5 }, (_, i) => [
        (i / 4 - 0.5) * fragment.length,
        Math.sin(i * 1.4 + index * 0.8) * 4.5 * fragment.scale,
      ]);
      ctx.save();
      ctx.translate(point.x, point.y);
      ctx.rotate(point.angle);

      for (const offset of [-3, 0, 3]) {
        ctx.beginPath();
        ctx.moveTo(points[0][0], points[0][1] + offset);
        for (let i = 1; i < points.length; i++) {
          const [x, y] = points[i];
          const [px, py] = points[i - 1];
          const middle = (px + x) / 2;
          ctx.bezierCurveTo(middle, py + offset, middle, y + offset, x, y + offset);
        }
        ctx.lineWidth = offset === 0 ? 1.05 : 0.7;
        ctx.globalAlpha = offset === 0 ? (index === active ? 0.72 : 0.48) : 0.12;
        ctx.stroke();
      }
      ctx.globalAlpha = index === active ? 0.85 : 0.62;
      for (const mark of [1, 3]) {
        const [x, y] = points[mark];
        ctx.fillRect(x - 1, y - 3.5, 2, 7);
      }
      ctx.restore();
    });
    ctx.restore();
  }

  function resize() {
    if (destroyed) return;
    const nextWidth = Math.max(panel.clientWidth, 1);
    const nextHeight = Math.max(panel.clientHeight, 1);
    const nextExclusion = copyExclusion(
      panel.getBoundingClientRect(), copy.getBoundingClientRect(), nextWidth, nextHeight,
    );
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const sizeChanged = nextWidth !== width || nextHeight !== height;
    // Ignore subpixel cancellation noise when both rectangles move on scroll.
    const copyChanged = ["left", "top", "right", "bottom"].some(
      (edge) => Math.abs(nextExclusion[edge] - exclusion[edge]) > 0.01,
    );
    if (!sizeChanged && !copyChanged && ratio === pixelRatio) return;
    width = nextWidth;
    height = nextHeight;
    pixelRatio = ratio;
    exclusion = nextExclusion;
    fragments = cornerFragments(width, height, exclusion, opposite, singleCorner);
    // Copy reflow changes the safe drawing region without reallocating the canvas.
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  function canAnimate() {
    return inView && !paused && !motion.matches && !document.hidden && !destroyed;
  }

  function step(now) {
    frame = 0;
    if (!canAnimate()) return;
    const delta = lastTime === null ? 0 : Math.min(now - lastTime, 64);
    lastTime = now;
    age += delta;
    model.advance(delta);
    draw();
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

  function interact(event, immediate = false) {
    const rect = panel.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((event.clientX - rect.left) / rect.width) * width;
    const y = ((event.clientY - rect.top) / rect.height) * height;
    active = -1;
    if (!withinCopy(x, y, exclusion)) {
      let distance = 84;
      fragments.forEach((fragment, index) => {
        if (!fragment.visible) return;
        const point = position(fragment, index);
        const candidate = Math.hypot(x - point.x, y - point.y);
        if (candidate < distance) {
          active = index;
          distance = candidate;
        }
      });
      if (active >= 0 && (immediate || performance.now() - lastGesture > 180)) {
        const point = position(fragments[active], active);
        // A local nudge is passed on by the model, rather than moving every part at once.
        model.disturb(active, (point.x - x) / 36 || 0.35, (point.y - y) / 28 || -0.35);
        lastGesture = performance.now();
        if (motion.matches || paused) model.settle();
      }
    }
    if (!canAnimate()) draw();
  }

  function pointerMove(event) {
    if (event.pointerType === "touch" && event.pointerId !== activeTouch) return;
    interact(event);
  }

  function pointerDown(event) {
    if (event.pointerType === "touch") {
      if (activeTouch !== null && activeTouch !== event.pointerId) return;
      activeTouch = event.pointerId;
    }
    interact(event, true);
  }

  function pointerEnd(event) {
    if (event.pointerType === "touch" && activeTouch !== event.pointerId) return;
    activeTouch = null;
    active = -1;
    if (!canAnimate()) draw();
  }

  function pointerLeave() {
    active = -1;
    if (!canAnimate()) draw();
  }

  function keyDown(event) {
    if (event.key === " ") {
      event.preventDefault();
      if (!event.repeat) paused = !paused;
      syncAnimation();
    } else if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
      event.preventDefault();
      const visible = fragments.flatMap((fragment, index) => fragment.visible ? [index] : []);
      if (!visible.length) return;
      active = visible[(visible.indexOf(active) + 1) % visible.length];
      const dx = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
      const dy = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
      model.disturb(active, dx, dy);
      if (motion.matches || paused) model.settle();
      draw();
    }
  }

  function visibilityChange() {
    if (document.hidden) { active = -1; activeTouch = null; }
    syncAnimation();
  }

  function motionChange() {
    if (motion.matches) model.settle();
    syncAnimation();
    draw();
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(panel);
  resizeObserver.observe(copy);
  const viewObserver = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (!inView) { active = -1; activeTouch = null; }
    syncAnimation();
  });
  viewObserver.observe(panel);
  const pointerListeners = {
    pointermove: pointerMove,
    pointerdown: pointerDown,
    pointerup: pointerEnd,
    pointercancel: pointerEnd,
    pointerleave: pointerLeave,
  };
  for (const [type, listener] of Object.entries(pointerListeners)) {
    panel.addEventListener(type, listener, { passive: true });
  }
  canvas.addEventListener("keydown", keyDown);
  document.addEventListener("visibilitychange", visibilityChange);
  motion.addEventListener("change", motionChange);
  window.addEventListener("resize", resize, { passive: true });
  resize();

  return {
    destroy() {
      destroyed = true;
      syncAnimation();
      resizeObserver.disconnect();
      viewObserver.disconnect();
      canvas.removeEventListener("keydown", keyDown);
      document.removeEventListener("visibilitychange", visibilityChange);
      motion.removeEventListener("change", motionChange);
      window.removeEventListener("resize", resize);
      for (const [type, listener] of Object.entries(pointerListeners)) {
        panel.removeEventListener(type, listener);
      }
    },
  };
}
