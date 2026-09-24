<script>
  import { onMount } from "svelte";

  let { seed, active = false } = $props();
  let surface;
  let elapsed = $state(0);
  let response = $state(0);

  function phaseFor(value) {
    let hash = 0;
    for (const character of String(value)) {
      hash = (Math.imul(hash, 31) + character.charCodeAt(0)) | 0;
    }
    return (Math.abs(hash) % 6283) / 1000;
  }

  const phase = $derived(phaseFor(seed) + elapsed / 6200);
  const paths = $derived.by(() => {
    const spread = 1 + response * 0.2;
    const upper = (3.4 + Math.sin(phase) * 1.4) * spread;
    const lower = (3.4 + Math.cos(phase * 0.83 + 1.3) * 1.4) * spread;
    // All strand events sit on the uninterrupted history before this fork.
    const curve = (offset) =>
      `M144 12 C174 12 199 ${12 + offset} 240 ${12 + offset}`;

    return [curve(-upper), curve(lower)];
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
        response += ((active ? 1 : 0) - response) * (1 - Math.exp(-step / 500));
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

    const observer = window.IntersectionObserver
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          syncPlayback();
        })
      : null;

    observer?.observe(surface);
    document.addEventListener("visibilitychange", syncPlayback);
    reducedMotion.addEventListener("change", syncPlayback);
    syncPlayback();

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      reducedMotion.removeEventListener("change", syncPlayback);
    };
  });
</script>

<svg
  bind:this={surface}
  class:active
  viewBox="0 0 240 24"
  preserveAspectRatio="none"
  aria-hidden="true"
  focusable="false"
>
  <path class="history" d="M0 12H240" />
  <path class="possibility" d={paths[0]} />
  <path class="possibility" d={paths[1]} />
</svg>

<style>
  svg {
    position: absolute;
    inset: 0 0 auto;
    display: block;
    width: 100%;
    height: 24px;
    overflow: visible;
    color: var(--ink);
    pointer-events: none;
  }

  path {
    fill: none;
    stroke: currentColor;
    stroke-width: 0.8;
    vector-effect: non-scaling-stroke;
    transition: stroke-opacity 300ms ease;
  }

  .history {
    stroke-opacity: 0.4;
  }

  .possibility {
    stroke-opacity: 0.16;
  }

  .active .history {
    stroke-opacity: 0.58;
  }

  .active .possibility {
    stroke-opacity: 0.25;
  }

  @media (prefers-reduced-motion: reduce) {
    path {
      transition: none;
    }
  }
</style>
