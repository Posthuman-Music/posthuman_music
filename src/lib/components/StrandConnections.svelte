<script>
  import { untrack } from "svelte";

  let { rows, activeId = null, interaction = 0 } = $props();
  let rail = $state();
  let drawing = $state({ width: 36, height: 1, paths: [] });
  let reducedMotion = $state(false);
  let lastInteraction = 0;
  let animations = [];

  const isActive = (id) => activeId === id || activeId === "04";

  function cancelTraces() {
    animations.forEach((animation) => animation.cancel());
    animations = [];
  }

  function trace(id) {
    cancelTraces();
    if (!rail || reducedMotion || !id) return;

    for (const path of rail.querySelectorAll(".connection-trace")) {
      if (id !== "04" && path.dataset.strandId !== id) continue;
      if (typeof path.animate !== "function") continue;
      animations.push(
        path.animate(
          [
            { strokeDashoffset: "14", opacity: 0, offset: 0 },
            { strokeDashoffset: "0", opacity: 0.75, offset: 0.12 },
            { strokeDashoffset: "-86", opacity: 0.75, offset: 0.88 },
            { strokeDashoffset: "-100", opacity: 0, offset: 1 },
          ],
          { duration: 900, easing: "ease-in-out" },
        ),
      );
    }
  }

  $effect(() => {
    const container = rows;
    const svg = rail;
    if (!container || !svg) return;
    let disposed = false;
    let frame = 0;

    const measure = () => {
      frame = 0;
      if (disposed) return;
      const bounds = container.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const scaleX = container.clientWidth / bounds.width;
      const scaleY = container.clientHeight / bounds.height;
      const width = svg.getBoundingClientRect().width * scaleX;
      const height = container.clientHeight;
      if (!width || !height) return;

      const anchors = ["01", "02", "03", "04"].map((id) => {
        const anchor = container.querySelector(
          `.strand-section[data-strand-id="${id}"] [data-strand-anchor]`,
        );
        if (!anchor) return null;
        const rect = anchor.getBoundingClientRect();
        return (rect.top + rect.height / 2 - bounds.top) * scaleY;
      });
      if (anchors.some((anchor) => anchor === null)) return;

      const endX = Math.max(4, width - 3);
      const targetY = anchors[3];
      const paths = anchors.slice(0, 3).map((startY, index) => {
        const x = 4 + index * Math.max(1, (width - 17) / 3);
        const bend = Math.min(18, Math.max(0, (targetY - startY) / 4));
        return {
          id: `0${index + 1}`,
          startY,
          d: `M ${endX} ${startY} C ${x} ${startY}, ${x} ${startY}, ${x} ${startY + bend} L ${x} ${targetY - bend} C ${x} ${targetY}, ${x} ${targetY}, ${endX} ${targetY}`,
        };
      });
      drawing = { width, height, paths, endX, targetY };
    };

    const scheduleMeasure = () => {
      if (!disposed && !frame) frame = requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(container);
    container.querySelectorAll(".strand-section").forEach((row) => observer.observe(row));
    window.addEventListener("resize", scheduleMeasure);
    document.fonts?.ready.then(scheduleMeasure);
    measure();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      cancelTraces();
    };
  });

  $effect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reducedMotion = preference.matches;
      if (preference.matches) cancelTraces();
    };
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  });

  $effect(() => {
    const current = interaction;
    if (current === lastInteraction) return;
    lastInteraction = current;
    // Geometry and active-state changes do not restart an existing trace.
    untrack(() => trace(activeId));
  });
</script>

<svg
  class="strand-connections"
  bind:this={rail}
  viewBox={`0 0 ${drawing.width} ${drawing.height}`}
  preserveAspectRatio="none"
  aria-hidden="true"
  focusable="false"
>
  {#each drawing.paths as path (path.id)}
    <path class="connection" class:active={isActive(path.id)} d={path.d} />
    <path
      class="connection-trace"
      data-strand-id={path.id}
      d={path.d}
      pathLength="100"
    />
    <circle
      class="connection-node"
      class:active={isActive(path.id)}
      cx={drawing.endX}
      cy={path.startY}
      r="1.65"
    />
  {/each}
  {#if drawing.paths.length}
    <circle
      class="connection-node"
      class:active={activeId !== null}
      cx={drawing.endX}
      cy={drawing.targetY}
      r="1.65"
    />
  {/if}
</svg>

<style>
  .strand-connections {
    position: absolute;
    top: 0;
    left: 0;
    display: block;
    width: var(--strand-rail-width, 36px);
    height: 100%;
    overflow: visible;
    pointer-events: none;
    color: var(--panel-text, #171717);
  }

  .connection,
  .connection-trace {
    fill: none;
    stroke: currentColor;
    stroke-width: 0.85;
    vector-effect: non-scaling-stroke;
  }

  .connection {
    opacity: 0.13;
    transition: opacity 180ms ease;
  }

  .connection.active { opacity: 0.35; }

  .connection-trace {
    stroke-width: 1.15;
    stroke-linecap: round;
    stroke-dasharray: 14 100;
    stroke-dashoffset: 14;
    opacity: 0;
  }

  .connection-node {
    fill: currentColor;
    opacity: 0.25;
    transition: opacity 180ms ease;
  }

  .connection-node.active { opacity: 0.65; }

  @media (prefers-reduced-motion: reduce) {
    .connection,
    .connection-node { transition: none; }
  }
</style>
