<script>
  let { strand } = $props();
</script>

<section class="strand-section anim-surface anim-static" id={strand.slug}>
  <div class="strand-top">
    <p class="eyebrow">Research Strand {strand.id}</p>
    <h2 class="title strand-title" class:pad-title={strand.id === "03"}>
      {strand.title}
    </h2>
  </div>
  <div class="strand-meta">
    <p class="lead-label" class:lead-label-nudge={strand.id === "03"}>
      {strand.leadLabel ?? "Lead researcher"}
    </p>
    <p class="lead-name" class:lead-nudge={strand.id === "03"}>{strand.lead}</p>
  </div>
  <p class="description">{strand.description}</p>
</section>

<style>
  .strand-section {
    display: flex;
    flex-direction: column;
    gap: clamp(16px, 2.6vw, 22px);
    padding: clamp(24px, 4vw, 48px);
    max-width: 100%;
    margin: 0;
    min-height: clamp(360px, 38vw, 520px);
    border-radius: 0;
    border: none;
    box-shadow: var(--shadow-soft);
    color: var(--panel-text);
  }

  .strand-top {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-height: calc(1em + 12px + (1.15em * 5));
  }

  .strand-section :global(.eyebrow) {
    color: var(--panel-text);
    font-size: 0.9rem;
    letter-spacing: 0.22em;
    line-height: 1;
    min-height: 1em;
  }

  .strand-title {
    overflow-wrap: anywhere;
    font-size: clamp(1.15rem, 3.4vw, 2.8rem);
    line-height: 1.15;
    min-height: calc(1.15em * 5);
  }

  .pad-title {
    margin-bottom: 10px;
  }

  .strand-meta {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-height: calc(1em + (1.15em * 2.3));
  }

  .lead-label {
    font-family: var(--mono);
    font-size: 0.84rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--panel-muted-2);
    line-height: 1;
    min-height: 1em;
  }

  .lead-name {
    font-family: var(--display);
    font-size: clamp(1.05rem, 2.3vw, 1.5rem);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    font-weight: 400;
    line-height: 1.15;
    min-height: calc(1.15em * 2);
  }

  .lead-nudge {
    margin-top: 2px;
  }

  .lead-label-nudge {
    margin-top: -8px;
  }

  .description {
    color: var(--panel-text);
    font-size: clamp(0.92rem, 2vw, 1.15rem);
    line-height: 1.55;
    min-height: calc(1.55em * 6);
    margin-top: 0;
  }

  @media (min-width: 1200px) {
    .strand-section {
      padding: clamp(16px, 1.6vw, 28px);
      gap: 12px;
      min-height: clamp(300px, 24vw, 380px);
    }

    .strand-section :global(.eyebrow) {
      font-size: 0.64rem;
      letter-spacing: 0.18em;
    }

    .strand-title {
      font-size: clamp(0.95rem, 1.6vw, 1.45rem);
      min-height: calc(1.15em * 4.2);
    }

    .lead-label {
      font-size: 0.6rem;
      letter-spacing: 0.16em;
    }

    .lead-name {
      font-size: clamp(0.95rem, 1.5vw, 1.2rem);
      min-height: calc(1.15em * 2);
    }

    .description {
      font-size: clamp(0.84rem, 1.3vw, 0.98rem);
      min-height: calc(1.55em * 5.6);
    }
  }

  @media (max-width: 700px) {
    .strand-section {
      padding: clamp(16px, 3.2vw, 28px);
      gap: 12px;
    }

    .strand-section :global(.eyebrow) {
      font-size: 0.68rem;
      letter-spacing: 0.18em;
    }

    .strand-title {
      font-size: clamp(1.05rem, 3.6vw, 1.4rem);
      min-height: calc(1.15em * 3);
    }

    .pad-title {
      margin-bottom: 14px;
    }

    .lead-label {
      font-size: 0.64rem;
      letter-spacing: 0.16em;
    }

    .lead-name {
      font-size: clamp(0.95rem, 2.8vw, 1.1rem);
      min-height: calc(1.15em * 2);
    }

    .description {
      font-size: clamp(0.88rem, 2.6vw, 0.98rem);
      min-height: calc(1.55em * 4);
    }
  }
</style>
