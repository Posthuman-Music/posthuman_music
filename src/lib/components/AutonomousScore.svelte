<script>
  import { onMount } from "svelte";
  import { mountScore } from "$lib/score/field.js";

  let canvas;

  onMount(() => {
    const score = mountScore(canvas);
    return () => score?.destroy();
  });
</script>

<canvas
  class="autonomous-score"
  bind:this={canvas}
  tabindex="0"
  aria-label="Interactive musical score. Arrow keys influence the score; Space pauses or resumes it."
></canvas>

<style>
  .autonomous-score {
    display: block;
    width: min(100%, 860px);
    min-width: 0;
    height: clamp(154px, 23vh, 210px);
    margin: 0;
    touch-action: pan-y pinch-zoom;
  }

  @media (max-width: 600px) {
    .autonomous-score { height: 172px; }
  }
</style>
