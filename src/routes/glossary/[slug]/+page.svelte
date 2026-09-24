<script>
  let { data } = $props();
</script>

<section class="container glossary-entry section-box">
  <p class="entry-section-label">Glossary</p>
  <h1 class="entry-title">
    {#if data.entry.term.toLowerCase() === 'musical work (de assis)'}
      Musical <s>work</s> (de Assis)
    {:else}
      {data.entry.term}
    {/if}
  </h1>
  <p class="definition">{data.entry.definition}</p>
  <a class="entry-back" href={`/glossary#${data.entry.slug}`}><span aria-hidden="true">←</span> Back to glossary</a>
</section>

<style>
  .glossary-entry { display: flex; flex-direction: column; align-items: flex-start; gap: 24px; max-width: var(--max-width); padding-block: clamp(36px, 5vw, 64px); border-radius: 0; background: var(--page-bg); color: var(--ink); }
  .glossary-entry .entry-section-label { margin: 0; color: color-mix(in srgb, var(--ink) 65%, var(--paper)); font-size: var(--text-meta, 0.95rem); }
  .entry-title { max-width: 24ch; margin: 0; font-family: var(--display); font-size: clamp(1.8rem, 4.2vw, 3.6rem); font-weight: 500; line-height: 1.15; letter-spacing: -0.025em; overflow-wrap: break-word; }
  .glossary-entry .definition { max-width: var(--reading-measure, 68ch); margin: 0; color: var(--ink); font-size: 1.08rem; line-height: 1.75; white-space: pre-line; }
  .entry-back { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; border: 0; font-size: var(--text-meta, 0.95rem); text-decoration: underline; text-underline-offset: 4px; }
  @media (max-width: 900px) { .glossary-entry { padding-top: clamp(70px, 14vw, 120px); } }
</style>
