<script>
  import PageEyebrow from "$lib/components/PageEyebrow.svelte";
  import ResearchFramework from "$lib/components/ResearchFramework.svelte";
  import StrandDialog from "$lib/components/StrandDialog.svelte";
  import { strands } from "$lib/data/strands.js";
  import { strandDetails } from "$lib/data/strand-details.js";

  // showQuestions mirrors the canvas tweak that hides the research questions.
  let { headingLevel = 1, showQuestions = true } = $props();
  const instanceId = $props.id();
  const headingId = `${instanceId}-strands-heading`;
  let activeStrand = $state(null);
</script>

<section class="container strands-panel section-box" aria-labelledby={headingId}>
  <header class="strands-heading">
    <hgroup class="page-head">
      <PageEyebrow />
      <svelte:element this={`h${headingLevel}`} class="display strands-title" id={headingId}>Research Strands</svelte:element>
    </hgroup>
    <a class="leaflet-link" href="/documents/Posthuman_Music.pdf" target="_blank" rel="noopener">
      Project leaflet <span class="file-type">PDF</span><span aria-hidden="true"> ↗</span>
    </a>
  </header>

  <!-- The framework stays as one static figure: the four strands at once. -->
  <div class="strands-framework">
    <ResearchFramework />
  </div>

  <div class="strand-list">
    {#each strands as strand (strand.id)}
      <article class="strand-row" id={strand.slug} aria-labelledby={strand.slug + "-title"}>
        <p class="strand-number"><span class="sr-only">Research Strand </span>{strand.id}</p>
        <div class="strand-text">
          <svelte:element this={`h${headingLevel + 1}`} class="strand-title" id={strand.slug + "-title"}>{strand.title}</svelte:element>
          <p class="strand-lead">{strand.leadLabel ?? "Lead"} · {strand.lead}</p>
          <p class="strand-description">{strand.description}</p>
          <button
            class="strand-open"
            type="button"
            aria-haspopup="dialog"
            aria-label={`Read full strand: Research Strand ${Number(strand.id)}, ${strand.title}`}
            onclick={() => (activeStrand = strand)}
          >Read full strand <span aria-hidden="true">↗</span></button>
        </div>
        {#if showQuestions}
          <ul class="strand-questions" aria-label={`Research questions, strand ${Number(strand.id)}`}>
            {#each strand.questions as question (question)}
              <li>{question}</li>
            {/each}
          </ul>
        {/if}
      </article>
    {/each}
  </div>
</section>

{#if activeStrand}
  <StrandDialog strand={activeStrand} content={strandDetails[activeStrand.id]} onclose={() => (activeStrand = null)} />
{/if}

<style>
  .strands-panel {
    display: flex;
    flex-direction: column;
    gap: 72px;
    padding-block: 110px 96px;
    background: var(--page-bg);
  }

  .strands-heading {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-end;
    gap: 24px;
  }

  .strands-title { margin: 0; color: var(--ink); }

  .leaflet-link {
    padding-bottom: 4px;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink);
    border-bottom: 1px solid var(--accent);
  }

  .leaflet-link:hover {
    color: var(--ink-bright);
    border-color: var(--accent);
    opacity: 1;
  }

  .file-type {
    margin-left: 4px;
    color: var(--ink-faint);
  }

  .strands-framework {
    width: min(100%, 760px);
    margin-inline: auto;
  }

  .strand-row {
    display: flex;
    flex-wrap: wrap;
    gap: 24px 48px;
    padding: 40px 0 48px;
    border-top: 1px solid var(--rule);
  }

  .strand-number {
    flex: 0 0 150px;
    margin: 0;
    font-size: 76px;
    font-weight: 300;
    line-height: 0.9;
    letter-spacing: -0.03em;
    color: var(--accent);
  }

  .strand-text {
    display: flex;
    flex: 1 1 420px;
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
    min-width: 0;
  }

  .strand-title {
    margin: 0;
    font-size: 34px;
    font-weight: 400;
    line-height: 1.2;
    color: var(--ink-strong);
  }

  .strand-lead {
    margin: 0;
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-faint);
  }

  .strand-description {
    margin: 4px 0 0;
    font-size: 17px;
    font-weight: 400;
    line-height: 1.7;
    color: var(--ink-muted);
  }

  .strand-open {
    margin-top: 6px;
    padding: 0 0 4px;
    min-height: 32px;
    border: 0;
    border-bottom: 1px solid var(--accent);
    background: none;
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink);
    cursor: pointer;
  }

  .strand-open:hover { color: var(--ink-bright); }

  .strand-questions {
    display: flex;
    flex: 1 1 340px;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    margin: 0;
    padding: 0;
  }

  .strand-questions li {
    display: flex;
    gap: 12px;
    font-size: 15px;
    font-weight: 400;
    line-height: 1.55;
    color: var(--ink-soft);
  }

  .strand-questions li::before {
    content: "";
    flex: 0 0 auto;
    width: 6px;
    height: 6px;
    margin-top: 9px;
    border-radius: 50%;
    background: var(--accent);
  }

  @media (max-width: 900px) {
    .strands-panel {
      gap: 48px;
      padding-block: 56px 72px;
    }

    .strand-number {
      flex-basis: 100%;
      font-size: 56px;
    }

    .strand-title { font-size: 26px; }
  }
</style>
