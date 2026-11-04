<script>
  import PageEyebrow from "$lib/components/PageEyebrow.svelte";

  let { headingLevel = 1 } = $props();
  const instanceId = $props.id();
  const headingId = `${instanceId}-ethics-heading`;
</script>

<section class="container ethics-hero section-box anim-surface" aria-labelledby={headingId}>
  <div class="ethics-content">
    <hgroup class="page-head">
      <PageEyebrow />
      <svelte:element this={`h${headingLevel}`} class="display" id={headingId}>Ethics</svelte:element>
    </hgroup>

    <!-- The original ethics statement, verbatim (only "Pos" → "PoS"), as one
         statement in three paragraphs, each under an orange keyword heading
         (Paulo, 2026-11-04): Authorship · Accountability · Sustainability. -->
    <div class="ethics-statement">
      <svelte:element this={`h${headingLevel + 1}`} class="keyword">Authorship</svelte:element>
      <p>
        The project will critically examine the ethical implications of
        AI-generated compositions for authorship, creativity, human-artificial
        agency, and the potential for algorithmic bias or discrimination. The
        project is committed to staying up to date with developments in these
        areas, including the European AI Act (2024). Together with the Advisory
        Board the project will ask: How do we attribute creativity and rights to
        AI-generated compositions? How might these technologies redefine musical
        creativity and human artists' roles? What are the implications of
        blockchain-based music distribution for artist autonomy and fair
        compensation?
      </p>
      <svelte:element this={`h${headingLevel + 1}`} class="keyword">Accountability</svelte:element>
      <p>
        The project will conduct regular ethical audits of its AI and blockchain
        implementations, ensuring transparency and addressing potential biases.
        The team will draft ethical guidelines for AI and blockchain use in music
        creation and distribution, potentially serving as a model for future
        research and industry applications. By placing ethics at the forefront of
        its practice-based research, the project aims to advance innovation while
        contributing to responsible frameworks for future music creation and
        distribution in a posthuman context.
      </p>
      <svelte:element this={`h${headingLevel + 1}`} class="keyword">Sustainability</svelte:element>
      <p>
        The project is also acutely aware of the environmental sustainability
        challenges posed by AI and blockchain technologies. To reduce impact, the
        blockchain operations will be designed to be energetically efficient,
        utilizing low-consumption blockchain networks, preferring protocols such
        as Liquid Proof-of-Stake (LPoS), Pure Proof-of-Stake (PPoS), and
        Proof-of-Stake (PoS), which are much more energy-efficient and consume
        significantly less energy (99% less) compared to conventional
        Proof-of-Work (PoW) systems.
      </p>
    </div>
  </div>
</section>

<style>
  .ethics-hero {
    display: flex;
    flex-direction: column;
    padding-block: 110px 96px;
    background: var(--page-bg);
    background-image: none;
    color: var(--ink);
    touch-action: pan-y pinch-zoom;
  }

  .ethics-hero::before,
  .ethics-hero::after {
    display: none;
  }

  .ethics-content {
    display: flex;
    flex-direction: column;
    gap: 64px;
    width: 100%;
    min-width: 0;
  }

  /* One statement read as a single text: large, light, one measure wide
     (about four of the six columns), paragraphs separated by space alone. */
  .ethics-statement {
    display: flex;
    flex-direction: column;
    gap: 1.1em;
    max-width: 900px;
    padding-top: 40px;
    border-top: 1px solid var(--rule);
    font-size: 24px;
    font-weight: 300;
    line-height: 1.6;
    color: var(--ink-soft);
  }

  /* Explicit, so the site-wide p rule (1.08rem / 350 / --ash) doesn't win. */
  .ethics-statement p {
    margin: 0;
    font-size: inherit;
    font-weight: inherit;
    line-height: inherit;
    color: inherit;
  }

  /* Keyword heading: orange, a step larger than the page eyebrow, on its
     own line above its paragraph; the space above it separates the three. */
  .ethics-statement .keyword {
    margin: 1.4em 0 -0.55em;
    font-family: var(--body);
    font-size: 17px;
    font-weight: 500;
    line-height: 1.4;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--accent);
  }

  .ethics-statement .keyword:first-child {
    margin-top: 0;
  }

  @media (max-width: 900px) {
    .ethics-hero {
      padding-block: 56px 72px;
    }

    .ethics-content {
      gap: 40px;
    }

    .ethics-statement {
      padding-top: 28px;
      font-size: 19px;
      line-height: 1.65;
    }
  }
</style>
