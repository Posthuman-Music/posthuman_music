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
  .glossary-entry { display: flex; flex-direction: column; align-items: flex-start; gap: 28px; padding-block: 110px 96px; border-radius: 0; background: var(--page-bg); color: var(--ink); }
  .glossary-entry .entry-section-label { margin: 0; color: var(--accent); font-size: 14px; font-weight: 500; letter-spacing: 0.12em; text-transform: uppercase; }
  .entry-title { max-width: 20ch; margin: -14px 0 0; color: var(--ink-strong); font-family: var(--display); font-size: clamp(44px, 8vw, 72px); font-weight: 300; line-height: 1; letter-spacing: -0.02em; overflow-wrap: break-word; }
  .glossary-entry .definition { max-width: 760px; margin: 0; color: var(--ink-muted); font-size: 18px; font-weight: 400; line-height: 1.75; white-space: pre-line; }
  .entry-back { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; border: 0; color: var(--ink); font-size: 14px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; text-decoration: underline; text-decoration-color: var(--accent); text-decoration-thickness: 1px; text-underline-offset: 6px; }
  .entry-back:hover { color: var(--ink-bright); opacity: 1; }
  @media (max-width: 900px) { .glossary-entry { gap: 24px; padding-block: 56px 72px; } }
</style>
