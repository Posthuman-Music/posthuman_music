<script>
  import { page } from "$app/state";
  import { frameFor } from "$lib/mineral/frames.js";

  const eyebrow = $derived(frameFor(page.url.pathname)?.eyebrow);
</script>

{#if eyebrow}
  <p class="page-eyebrow">{eyebrow}</p>
{/if}

<style>
  .page-eyebrow {
    margin: 0;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--accent);
  }
</style>
