<script>
  import CornerAssemblage from "$lib/components/CornerAssemblage.svelte";

  let { headingLevel = 1 } = $props();
  const instanceId = $props.id();
  const headingId = `${instanceId}-about-heading`;
</script>

<section class="container about-panel section-box anim-surface" aria-labelledby={headingId}>
  <CornerAssemblage />
  <div class="about-content" data-fragment-copy>
    <svelte:element this={`h${headingLevel}`} class="display about-title" id={headingId}>About</svelte:element>
    <div class="intro-text">
      <p>
        Artificial Intelligence and blockchain become increasingly intertwined
        with human creativity, leading to novel forms of expression that
        decentralise traditional notions of creative agency, authorship,
        ownership, and the ontology of the artwork. <b>Posthuman Music</b> investigates
        what happens to music, creativity, and artistic practice when we decenter the
        human, embrace technological agency, and think in terms of assemblages rather
        than works.
      </p>
      <p>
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
  </div>
</section>

<style>
  .about-panel {
    display: flex;
    flex-direction: column;
    max-width: var(--max-width);
    min-height: 100vh;
    justify-content: center;
    padding-block: clamp(95px, 12vh, 110px);
    background: var(--page-bg);
    background-image: none;
    color: #000000;
    touch-action: pan-y pinch-zoom;
  }

  .about-content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: clamp(20px, 4vw, 36px);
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

  .intro-text {
    display: grid;
    gap: 18px;
    max-width: min(100%, var(--max-width));
  }

  .intro-text p {
    font-size: 1.3rem;
    color: #000000;
  }

  .intro-text .grant-note {
    font-size: 1.05rem;
    font-style: italic;
    margin-top: 10px;
  }

  @media (max-width: 900px) {
    :global(#about) > .about-panel.section-box {
      padding-top: clamp(95px, 12vh, 110px);
    }
  }

  @media (max-width: 700px) {
    .intro-text p {
      font-size: 1.12rem;
    }

    .intro-text .grant-note {
      font-size: 0.95rem;
    }
  }
</style>
