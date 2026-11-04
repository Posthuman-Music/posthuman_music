<script>
  import { buildField, HERO_CLUSTERS } from "$lib/mineral/particles.js";

  // Static and non-directional: rendered once (also on the server), no motion.
  // variant "corner" is the small top-right field of the inner pages.
  let { density = 900, seed = 11, accent = "var(--accent)", clusters = HERO_CLUSTERS, variant = "hero" } = $props();

  const points = $derived(buildField({ density, seed, clusters, variant }));
</script>

<svg class="hero-field" aria-hidden="true" focusable="false" style:--field-accent={accent}>
  {#each points as p, i (i)}
    <circle class:ember={p.ember} cx="{p.x}%" cy="{p.y}%" r={p.r} opacity={p.o} />
  {/each}
</svg>

<style>
  .hero-field {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    pointer-events: none;
    fill: var(--particle);
  }

  .ember {
    fill: var(--field-accent);
  }
</style>
