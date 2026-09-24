<script>
  import { onMount } from "svelte";
  import { strands } from "$lib/data/strands.js";

  let { selectedId = null, compact = false } = $props();

  const instanceId = $props.id();
  const titleId = `${instanceId}-title`;
  const descriptionId = `${instanceId}-description`;
  const selectedStrand = $derived(strands.find((strand) => strand.id === selectedId));
  const labColor = "#FFFDD0";
  let diagram;
  let motionActive = $state(false);

  // Every layer uses the coordinates of the original framework illustration.
  // Blue, rose, green and yellow with stronger fills to keep the layers readable.
  const layers = [
    { id: "01", points: "960,260 1076,821 844,821", color: "#46658b", fill: 0.44, x: 1017, y: 803 },
    { id: "02", points: "679,424 1240,540 679,656", color: "#ac5264", fill: 0.4, x: 719, y: 595 },
    { id: "03", points: "1240,424 679,540 1240,656", color: "#357c6b", fill: 0.42, x: 1204, y: 595 },
    { id: "04", color: labColor, fill: 0.4, x: 1017, y: 328 },
  ];

  const petal =
    "M960 535 C965 485 1030 470 1030 415 C1030 376 999 343 960 343 C921 343 890 376 890 415 C890 470 955 485 960 535 Z";

  onMount(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const syncMotion = () => {
      motionActive = inView && !document.hidden && !reducedMotion.matches;
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncMotion();
    });
    observer.observe(diagram);
    document.addEventListener("visibilitychange", syncMotion);
    reducedMotion.addEventListener("change", syncMotion);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncMotion);
      reducedMotion.removeEventListener("change", syncMotion);
    };
  });
</script>

<svg
  class="research-framework"
  class:compact
  class:lab-focused={selectedId === "04"}
  class:animating={motionActive && selectedId === "04"}
  bind:this={diagram}
  viewBox="330 140 1320 810"
  role="img"
  data-selected-id={selectedId ?? "overview"}
  aria-labelledby={titleId}
  aria-describedby={descriptionId}
>
  <title id={titleId}>
    {selectedStrand
      ? `Research framework: Research Strand ${Number(selectedStrand.id)}, ${selectedStrand.title}`
      : "Research framework"}
  </title>
  <desc id={descriptionId}>
    Four overlapping research strands connect music philosophy and music practice,
    and the study of emerging practices with the development of new creative practices.
    Research Strand 4, the Experimental Creative Lab, encompasses and brings together
    the other three strands.
    {#if selectedStrand}
      Research Strand {Number(selectedStrand.id)} is highlighted.
    {:else}
      All four research strands are shown together.
    {/if}
  </desc>

  <g class="axes" aria-hidden="true">
    <path class="axis" d="M960 214V864 M638 540H1288" />
    <path
      class="arrowheads"
      d="M945 237L960 214L975 237 M945 841L960 864L975 841 M661 525L638 540L661 555 M1265 525L1288 540L1265 555"
    />
  </g>

  {#each layers as layer (layer.id)}
    <g
      class="framework-layer"
      class:emphasized={selectedId === layer.id}
      class:subdued={selectedId !== null && selectedId !== layer.id}
      class:selected={selectedId === layer.id}
      data-layer-id={layer.id}
      style={`--layer-color: ${layer.color}; --layer-fill: ${layer.fill}`}
      aria-hidden="true"
    >
      {#if layer.points}
        <polygon class="layer-shape" points={layer.points} />
      {:else}
        {#each [0, 90, 180, 270] as rotation}
          <path
            class="layer-shape petal"
            d={petal}
            transform={`rotate(${rotation} 960 539)`}
          />
        {/each}
      {/if}

      <text class="strand-label" x={layer.x} y={layer.y} aria-hidden="true">
        RS {Number(layer.id)}
      </text>
    </g>
  {/each}

  <g class="axis-labels" aria-hidden="true">
    <text x="960" y="174">
      <tspan x="960">MUSIC PRACTICE</tspan>
      <tspan class="axis-context" x="960" dy="27">(Composition + Performance)</tspan>
    </text>
    <text x="960" y="897">
      <tspan x="960">MUSIC PHILOSOPHY</tspan>
      <tspan class="axis-context" x="960" dy="30">(Posthumanism + Assemblage Theory)</tspan>
    </text>
    <text x="478" y="510">
      <tspan x="478">STUDY OF</tspan>
      <tspan x="478" dy="30">EMERGING PRACTICES</tspan>
      <tspan class="axis-context" x="478" dy="30">(Digital tools)</tspan>
    </text>
    <text x="1472" y="510">
      <tspan x="1472">DEVELOPMENT OF</tspan>
      <tspan x="1472" dy="30">NEW CREATIVE PRACTICES</tspan>
      <tspan class="axis-context" x="1472" dy="30">(AI + Blockchain)</tspan>
    </text>
  </g>
</svg>

<style>
  .research-framework {
    display: block;
    width: 100%;
    min-width: 0;
    height: auto;
    aspect-ratio: 1320 / 810;
    color: var(--ink, #111);
    font-family: var(--body, sans-serif);
    overflow: visible;
    pointer-events: none;
  }

  /* Animate only the fill of RS4's original shapes, never beyond their outlines. */
  .lab-focused .petal {
    animation: lab-shine 8s ease-in-out infinite;
    animation-play-state: paused;
  }
  .lab-focused.animating .petal { animation-play-state: running; }

  @keyframes lab-shine {
    0%, 100% { fill-opacity: calc(var(--layer-fill) + 0.16); }
    50% { fill-opacity: calc(var(--layer-fill) + 0.46); }
  }

  .axis,
  .arrowheads {
    fill: none;
    stroke: currentColor;
    stroke-width: 7;
  }

  .arrowheads {
    stroke-linecap: square;
    stroke-linejoin: round;
  }

  .layer-shape {
    fill: var(--layer-color);
    fill-opacity: var(--layer-fill);
    stroke: var(--layer-color);
    stroke-width: 1;
    stroke-opacity: 0.8;
    vector-effect: non-scaling-stroke;
    transition: fill-opacity 220ms ease, stroke-opacity 220ms ease;
  }

  .petal {
    stroke-width: 1.7;
    stroke-dasharray: 4 4;
    stroke-opacity: 0.85;
  }

  .framework-layer.emphasized .layer-shape {
    fill-opacity: calc(var(--layer-fill) + 0.16);
    stroke-opacity: 1;
  }

  .framework-layer.subdued .layer-shape {
    fill-opacity: calc(var(--layer-fill) * 0.2);
    stroke-opacity: 0.18;
  }

  .framework-layer.selected .layer-shape {
    stroke-width: 1.5;
  }

  .framework-layer.selected .petal {
    stroke-width: 2;
  }

  .strand-label {
    fill: currentColor;
    font-size: 32px;
    font-weight: 500;
    text-anchor: middle;
    dominant-baseline: central;
    pointer-events: none;
  }

  .framework-layer.selected .strand-label,
  .framework-layer.emphasized .strand-label {
    font-weight: 650;
  }

  .axis-labels {
    fill: currentColor;
    font-size: 24px;
    font-weight: 500;
    text-anchor: middle;
  }

  .axis-context {
    font-weight: 400;
    transition: opacity 220ms ease;
  }

  .compact .axis-context {
    opacity: 0.4;
  }

  @media (prefers-reduced-motion: reduce), print {
    .lab-focused .petal { animation: none; }
    .layer-shape,
    .axis-context {
      transition: none;
    }
  }
</style>
