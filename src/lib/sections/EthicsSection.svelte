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

    <ol class="ethics-questions" aria-label="Questions the project will ask">
      <li><span class="question-number">Q1</span>How do we attribute creativity and rights to AI-generated compositions?</li>
      <li><span class="question-number">Q2</span>How might these technologies redefine musical creativity and human artists' roles?</li>
      <li><span class="question-number">Q3</span>What are the implications of blockchain-based music distribution for artist autonomy and fair compensation?</li>
    </ol>

    <div class="ethics-columns">
      <div class="ethics-column">
        <p class="column-label">Critical examination</p>
        <p>
          The project will critically examine the ethical implications of
          AI-generated compositions for authorship, creativity, human-artificial
          agency, and the potential for algorithmic bias or discrimination. The
          project is committed to staying up to date with developments in these
          areas, including the European AI Act (2024), and will address these
          questions together with the Advisory Board.
        </p>
      </div>
      <div class="ethics-column">
        <p class="column-label">Audits and guidelines</p>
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
      </div>
      <div class="ethics-column">
        <p class="column-label">Sustainability</p>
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

  .ethics-questions {
    display: flex;
    flex-direction: column;
    gap: 22px;
    max-width: 920px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .ethics-questions li {
    display: flex;
    gap: 22px;
    font-size: 30px;
    font-weight: 300;
    line-height: 1.35;
    color: var(--ink-strong);
  }

  .question-number {
    flex: 0 0 auto;
    padding-top: 12px;
    font-size: 14px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: 0.12em;
    color: var(--accent);
  }

  .ethics-columns {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 40px;
  }

  .ethics-column {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-top: 18px;
    border-top: 1px solid var(--rule);
  }

  .ethics-column p {
    margin: 0;
    font-size: 16px;
    font-weight: 400;
    line-height: 1.7;
    color: var(--ink-muted);
  }

  .ethics-column .column-label {
    font-size: 13px;
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--ink-faint);
  }

  @media (max-width: 900px) {
    .ethics-hero {
      padding-block: 56px 72px;
    }

    .ethics-content {
      gap: 40px;
    }

    .ethics-questions li {
      gap: 14px;
      font-size: clamp(21px, 5vw, 30px);
    }

    .question-number {
      padding-top: 8px;
    }

    .ethics-columns {
      grid-template-columns: 1fr;
    }
  }
</style>
