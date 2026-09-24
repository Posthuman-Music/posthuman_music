<script>
  import { onMount } from "svelte";
  import { mountAssemblage } from "$lib/assemblage/field.js";

  let { opposite = false, singleCorner = null } = $props();
  let canvas;

  onMount(() => {
    const panel = canvas.parentElement;
    const copy = panel.querySelector("[data-fragment-copy]");
    const assemblage = mountAssemblage(canvas, panel, copy, { opposite, singleCorner });
    return () => assemblage?.destroy();
  });
</script>

<canvas
  class="corner-fragments"
  bind:this={canvas}
  tabindex="0"
  aria-label="Musical fragments around the page. Arrow keys influence the fragments; Space pauses or resumes their movement."
></canvas>

<style>
  .corner-fragments {
    position: absolute;
    inset: 0;
    z-index: 0;
    display: block;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .corner-fragments:focus-visible { outline-offset: -4px; }
</style>
