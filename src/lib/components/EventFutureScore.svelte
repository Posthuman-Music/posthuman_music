<script>
  import { onMount } from "svelte";

  const instanceId = $props.id();
  const gradientId = `${instanceId}-future-fade`;
  let surface;
  const width = 200;
  let elapsed = $state(0);

  const lines = $derived.by(() => {
    const available = Math.max(0, width - 8);
    const phase = elapsed / 6800;

    return [18, 38, 90, 106].map((destination, index) => {
      const drift = Math.sin(phase * (0.72 + index * 0.08) + index * 1.4);
      const endY = destination + drift * 2.5;
      const controlX = 8 + available * 0.38;
      const shoulderX = 8 + available * 0.74;

      return `M8 60 C${controlX} 60 ${shoulderX} ${60 + (endY - 60) * 0.74} ${width} ${endY}`;
    });
  });

  onMount(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = !window.IntersectionObserver;
    let frame = 0;
    let previous = 0;

    function animate(now) {
      if (!previous) previous = now;
      const delta = now - previous;
      if (delta >= 1000 / 24) {
        const step = Math.min(delta, 100);
        elapsed += step;
        previous = now;
      }
      frame = requestAnimationFrame(animate);
    }

    function syncPlayback() {
      const shouldPlay = visible && !document.hidden && !reducedMotion.matches;
      if (shouldPlay && !frame) frame = requestAnimationFrame(animate);
      else if (!shouldPlay && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = 0;
      }
    }

    const intersectionObserver = window.IntersectionObserver
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          syncPlayback();
        })
      : null;
    intersectionObserver?.observe(surface);
    document.addEventListener("visibilitychange", syncPlayback);
    reducedMotion.addEventListener("change", syncPlayback);
    syncPlayback();

    return () => {
      cancelAnimationFrame(frame);
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      reducedMotion.removeEventListener("change", syncPlayback);
    };
  });
</script>

<svg
  bind:this={surface}
  viewBox="0 0 200 120"
  preserveAspectRatio="none"
  aria-hidden="true"
  focusable="false"
>
  <defs>
    <linearGradient id={gradientId} x1="0" y1="0" x2={width} y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="currentColor" stop-opacity="0.5" />
      <stop offset="0.85" stop-color="currentColor" stop-opacity="0.5" />
      <stop offset="1" stop-color="currentColor" stop-opacity="0.15" />
    </linearGradient>
  </defs>
  <g stroke={`url(#${gradientId})`}>
    <path d={`M0 60 H${width}`} />
    {#each lines as line}
      <path d={line} />
    {/each}
  </g>
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: 120px;
    overflow: hidden;
    color: var(--ink);
    pointer-events: none;
  }

  path {
    fill: none;
    stroke-width: 1;
    vector-effect: non-scaling-stroke;
  }
</style>
