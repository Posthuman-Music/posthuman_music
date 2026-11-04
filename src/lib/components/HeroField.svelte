<script>
  import { onMount } from "svelte";
  import { buildField, seededRandom, HERO_CLUSTERS } from "$lib/mineral/particles.js";
  import { decay, easeInOutSine, settled, smoothDamp } from "$lib/mineral/easing.js";

  // The field is rendered once as a static SVG (also on the server). That
  // still image is what touch devices, reduced-motion visitors and the first
  // paint see. variant "corner" is the small top-right field of inner pages.
  let { density = 1400, seed = 11, accent = "var(--ember, var(--accent))", clusters = HERO_CLUSTERS, variant = "hero" } = $props();

  const points = $derived(buildField({ density, seed, clusters, variant }));

  // Live 3D field (Paulo, 2026-11-04). With a mouse or trackpad, a canvas
  // takes over from the SVG and gives every dot a depth: bigger dots sit
  // nearer. Three motions:
  //  · parallax — the field turns against the cursor, near dots most;
  //  · zoom — moving the mouse quickly flies the camera in towards the
  //    cursor (near dots fly out and swell), then it eases back out;
  //  · lens — around the cursor the field is magnified: dots spread apart
  //    and swell, most at the centre, fading out at the lens edge.
  // Easing: every quantity follows its target with a critically damped,
  // time-based smoothDamp (no bounce, same feel at 60 or 120 Hz); the cursor
  // itself is smoothed before anything uses it; the zoom level is shaped by
  // an ease-in-out sine, so it gathers and releases gently.
  // Off entirely under prefers-reduced-motion. Idle once everything settles.
  const PARALLAX = 16; // px shift of the nearest dots at the window edge
  const ZOOM_PER_PX = 0.0028; // zoom energy gained per px of mouse travel
  const ZOOM_MAX = 0.45; // strongest zoom-in (1 + this × depth)
  const RADIUS = 190; // px radius of the lens around the cursor
  const SPREAD = 0.75; // how far the lens spreads dots apart at its centre (0.75 → +75%)
  const LENS = 1.6; // extra size at the lens centre (1.6 → dots 2.6× larger)

  // Seconds. Larger = softer and slower.
  const EASE_CURSOR = 0.16; // how closely the zoom/push focus trails the cursor
  const EASE_PARALLAX = 0.55; // how the field turns towards its new angle
  const EASE_ZOOM = 0.32; // how the zoom rises and falls
  const ZOOM_HALF_LIFE = 0.35; // how quickly the zoom energy drains away
  const EASE_LENS = 0.25; // how the lens fades in and out

  let wrap;
  let svg;
  let canvas;
  let live = $state(false);

  onMount(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const ctx = canvas.getContext("2d");
    if (!finePointer.matches || !ctx) return;

    const field = points;
    const n = field.length;
    const jitter = seededRandom(seed * 7 + 3);
    const depth = Float32Array.from(field, (p) => Math.min(1, Math.max(0, (p.r - 0.4) / 1.6)) * 0.7 + jitter() * 0.3);

    let width = 0;
    let height = 0;
    let dotColour = "";
    let emberColour = "";
    let frame = 0;
    let lastTime = 0;
    let visible = true;

    // Targets, set by the pointer events.
    let pointerX = 0;
    let pointerY = 0;
    let inside = false;
    let parallaxX = 0;
    let parallaxY = 0;
    let energy = 0; // 0–1, charged by mouse travel, drains over time
    let lastClientX = null;
    let lastClientY = null;

    // Eased followers.
    const focusX = { x: 0, v: 0 };
    const focusY = { x: 0, v: 0 };
    const camX = { x: 0, v: 0 };
    const camY = { x: 0, v: 0 };
    const zoom = { x: 0, v: 0 };
    const push = { x: 0, v: 0 };

    const readColours = () => {
      const dot = svg.querySelector("circle:not(.ember)");
      const ember = svg.querySelector("circle.ember");
      dotColour = dot ? getComputedStyle(dot).fill : "#888";
      emberColour = ember ? getComputedStyle(ember).fill : dotColour;
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!inside) {
        focusX.x = pointerX = width / 2;
        focusY.x = pointerY = height / 2;
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const z = ZOOM_MAX * easeInOutSine(zoom.x);
      const fx = focusX.x;
      const fy = focusY.x;
      const strength = push.x;
      const reach2 = RADIUS * RADIUS;
      for (let i = 0; i < n; i++) {
        const p = field[i];
        const d = depth[i];
        const k = 1 + z * (0.25 + d);
        let x = fx + ((p.x / 100) * width - fx) * k + camX.x * (0.15 + d);
        let y = fy + ((p.y / 100) * height - fy) * k + camY.x * (0.15 + d);
        let magnify = 1;
        if (strength > 0.001) {
          const dx = x - fx;
          const dy = y - fy;
          const d2 = dx * dx + dy * dy;
          if (d2 < reach2 && d2 > 0.01) {
            const dist = Math.sqrt(d2);
            const falloff = strength * (1 - dist / RADIUS) ** 2;
            // Proportional to distance, like a glass: no hole at the centre.
            const s = falloff * SPREAD * (0.5 + 0.7 * d);
            x += dx * s;
            y += dy * s;
            magnify = 1 + falloff * LENS;
          }
        }
        ctx.globalAlpha = p.o;
        ctx.fillStyle = p.ember ? emberColour : dotColour;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(0.3, p.r * (1 + z * d * 1.8) * magnify), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const step = (now) => {
      frame = 0;
      const dt = Math.min(0.05, lastTime ? (now - lastTime) / 1000 : 1 / 60);
      lastTime = now;

      energy = decay(energy, ZOOM_HALF_LIFE, dt);
      if (energy < 0.001) energy = 0;
      smoothDamp(focusX, pointerX, EASE_CURSOR, dt);
      smoothDamp(focusY, pointerY, EASE_CURSOR, dt);
      smoothDamp(camX, parallaxX, EASE_PARALLAX, dt);
      smoothDamp(camY, parallaxY, EASE_PARALLAX, dt);
      smoothDamp(zoom, energy, EASE_ZOOM, dt);
      smoothDamp(push, inside ? 1 : 0, EASE_LENS, dt);

      draw();

      const resting =
        energy === 0 &&
        settled(focusX, pointerX, 0.05) &&
        settled(focusY, pointerY, 0.05) &&
        settled(camX, parallaxX, 0.02) &&
        settled(camY, parallaxY, 0.02) &&
        settled(zoom, 0, 0.0005) &&
        settled(push, inside ? 1 : 0, 0.001);
      if (!resting && visible) frame = requestAnimationFrame(step);
      else lastTime = 0;
    };

    const schedule = () => {
      if (live && visible && !frame) frame = requestAnimationFrame(step);
    };

    const onMove = (event) => {
      if (!live) return;
      const rect = wrap.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      inside = true;
      parallaxX = -((event.clientX / window.innerWidth) * 2 - 1) * PARALLAX;
      parallaxY = -((event.clientY / window.innerHeight) * 2 - 1) * PARALLAX;
      if (lastClientX !== null) {
        const travel = Math.hypot(event.clientX - lastClientX, event.clientY - lastClientY);
        energy = Math.min(1, energy + (travel * ZOOM_PER_PX) / ZOOM_MAX);
      }
      lastClientX = event.clientX;
      lastClientY = event.clientY;
      schedule();
    };

    // The focus stays where the cursor left; the push and the turn ease away.
    const onLeave = () => {
      inside = false;
      parallaxX = 0;
      parallaxY = 0;
      lastClientX = null;
      lastClientY = null;
      schedule();
    };

    const start = () => {
      readColours();
      resize();
      draw();
      live = true;
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      live = false;
    };

    const onMotionPreference = () => (reducedMotion.matches ? stop() : start());

    const resizer = new ResizeObserver(() => {
      if (!live) return;
      resize();
      draw();
    });
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
    });
    // The light/dark toggle changes the dot colours.
    const themeWatcher = new MutationObserver(() => {
      readColours();
      if (live) draw();
    });

    if (!reducedMotion.matches) start();
    resizer.observe(wrap);
    watcher.observe(wrap);
    themeWatcher.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    reducedMotion.addEventListener("change", onMotionPreference);

    return () => {
      stop();
      resizer.disconnect();
      watcher.disconnect();
      themeWatcher.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      reducedMotion.removeEventListener("change", onMotionPreference);
    };
  });
</script>

<div class="hero-field" class:live aria-hidden="true" style:--field-accent={accent} bind:this={wrap}>
  <svg focusable="false" bind:this={svg}>
    {#each points as p, i (i)}
      <circle class:ember={p.ember} cx="{p.x}%" cy="{p.y}%" r={p.r} opacity={p.o} />
    {/each}
  </svg>
  <canvas bind:this={canvas}></canvas>
</div>

<style>
  .hero-field {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
  }

  svg,
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  svg {
    fill: var(--particle);
  }

  .ember {
    fill: var(--field-accent);
  }

  canvas {
    display: none;
  }

  .live canvas {
    display: block;
  }

  .live svg {
    visibility: hidden;
  }
</style>
