<script>
  import PageEyebrow from "$lib/components/PageEyebrow.svelte";
  import { strands } from "$lib/data/strands.js";

  let { headingLevel = 1 } = $props();
  const instanceId = $props.id();
  const headingId = `${instanceId}-about-heading`;
</script>

<section class="container about-panel section-box anim-surface" aria-labelledby={headingId}>
  <div class="about-content" data-fragment-copy>
    <hgroup class="page-head">
      <PageEyebrow />
      <svelte:element this={`h${headingLevel}`} class="display about-title" id={headingId}>About</svelte:element>
    </hgroup>
    <p class="about-lead">
      Artificial Intelligence and blockchain become increasingly intertwined
      with human creativity, leading to novel forms of expression that
      decentralise traditional notions of creative agency, authorship,
      ownership, and the ontology of the artwork. <b>Posthuman Music</b> investigates
      what happens to music, creativity, and artistic practice when we decenter the
      human, embrace technological agency, and think in terms of assemblages rather
      than works.
    </p>
    <div class="about-detail">
      <p class="about-body">
        Combining philosophical perspectives from posthumanism and assemblage
        theory with artistic research on composition with these technologies, the
        project bridges the gap between theory and practice. It will generate new
        musical objects, develop new taxonomies for musical works that reflect
        human-AI collaboration, explore the creative potential of blockchain
        through smart contracts, and contribute to the ethical and aesthetic
        discourse surrounding posthuman creativity.
      </p>
      <p class="grant-note">
        Posthuman Music is an ERC Advanced Grant led by Paulo de Assis and funded
        by the European Research Council under the EU Horizon Europe research and
        innovation programme (Grant Agreement No. 101200558).
      </p>
    </div>
    <nav class="strand-links" aria-label="Research strands">
      {#each strands as strand (strand.id)}
        <a href={`/research-strands#${strand.slug}`}>
          <span class="strand-number">RS{Number(strand.id)}</span>
          <span class="strand-name">{strand.title}</span>
        </a>
      {/each}
    </nav>
  </div>
</section>

<style>
  .about-panel {
    display: flex;
    flex-direction: column;
    max-width: none;
    padding-block: 110px 96px;
    background: var(--page-bg);
    background-image: none;
    color: var(--ink);
    touch-action: pan-y pinch-zoom;
  }

  .about-content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 64px;
    width: 100%;
    min-width: 0;
  }

  .about-panel::before,
  .about-panel::after {
    display: none;
  }

  .about-title {
    margin: 0;
  }

  /* Spans about four of the six columns. */
  .about-lead {
    max-width: 880px;
    margin: 0;
    font-size: 32px;
    font-weight: 300;
    line-height: 1.38;
    color: var(--ink-strong);
  }

  .about-lead b {
    font-weight: 600;
  }

  /* Indented one third, onto the third column. */
  .about-detail {
    display: flex;
    flex-wrap: wrap;
    gap: 32px 64px;
    padding-left: max(0px, calc(33.33% - 32px));
  }

  .about-body {
    flex: 1 1 380px;
    margin: 0;
    font-size: 18px;
    font-weight: 400;
    line-height: 1.7;
    color: var(--ink-muted);
  }

  .grant-note {
    flex: 0 1 300px;
    margin: 0;
    font-size: 14px;
    font-weight: 400;
    font-style: italic;
    line-height: 1.7;
    color: var(--ink-faint);
  }

  .strand-links {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0 24px;
  }

  .strand-links a {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-height: 44px;
    padding: 20px 0 8px;
    border-top: 1px solid var(--rule);
    border-bottom: 0;
    transition: border-color 0.2s ease;
  }

  .strand-links a:hover {
    border-top-color: var(--accent);
    opacity: 1;
  }

  .strand-number {
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.12em;
    color: var(--accent);
  }

  .strand-name {
    font-size: 18px;
    font-weight: 400;
    line-height: 1.35;
    color: var(--ink);
  }

  .strand-links a:hover .strand-name {
    color: var(--ink-bright);
  }

  @media (max-width: 900px) {
    .about-panel {
      padding-block: 56px 72px;
    }

    .about-content {
      gap: 40px;
    }

    .about-lead {
      font-size: clamp(22px, 5.6vw, 32px);
    }

    .about-detail {
      padding-left: 0;
    }

    .strand-links {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 24px 20px;
    }
  }

  @media (max-width: 480px) {
    .strand-links {
      grid-template-columns: 1fr;
      gap: 0;
    }
  }
</style>
