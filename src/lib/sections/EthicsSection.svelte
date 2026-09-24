<script>
  import CornerAssemblage from "$lib/components/CornerAssemblage.svelte";

  let { headingLevel = 1 } = $props();
  const instanceId = $props.id();
  const headingId = `${instanceId}-ethics-heading`;
</script>

<section class="container ethics-hero section-box anim-surface" aria-labelledby={headingId}>
  <CornerAssemblage opposite />
  <div class="ethics-content" data-fragment-copy>
    <svelte:element this={`h${headingLevel}`} class="display" id={headingId}>Ethics</svelte:element>
    <div class="intro-text">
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
      <p>
        The project is also acutely aware of the environmental sustainability
        challenges posed by AI and blockchain technologies. To reduce impact, the
        blockchain operations will be designed to be energetically efficient,
        utilizing low-consumption blockchain networks, preferring protocols such
        as Liquid Proof-of-Stake (LPoS), Pure Proof-of-Stake (PPoS), and
        Proof-of-Stake (Pos), which are much more energy-efficient and consume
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
    gap: 18px;
    max-width: var(--max-width);
    min-height: 100vh;
    justify-content: center;
    padding-block: clamp(95px, 12vh, 110px);
    background: var(--page-bg);
    background-image: none;
    color: #000000;
    touch-action: pan-y pinch-zoom;
  }

  .ethics-hero::before,
  .ethics-hero::after {
    display: none;
  }

  .ethics-content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: 18px;
    width: 100%;
    min-width: 0;
  }

  .intro-text {
    display: grid;
    gap: 18px;
    padding: 0;
    color: #000000;
  }

  .intro-text p {
    font-size: 1.3rem;
    color: #000000;
  }

  @media (max-width: 900px) {
    :global(#ethics) > .ethics-hero.section-box {
      padding-top: clamp(95px, 12vh, 110px);
    }
  }

  @media (max-width: 700px) {
    .intro-text p {
      font-size: 1.12rem;
    }
  }
</style>
