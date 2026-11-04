<script>
  import PageEyebrow from "$lib/components/PageEyebrow.svelte";
</script>

<section class="container accessibility-panel section-box anim-surface">
  <hgroup class="page-head">
    <PageEyebrow />
    <h1 class="display">Accessibility Statement</h1>
  </hgroup>
  <p class="subtitle">Last updated: February 5, 2026</p>
  <p>
    Posthuman Music is committed to making this platform accessible, in
    accordance with WCAG 2.1 Level AA to the greatest extent reasonably
    possible.
  </p>
  <p>
    This platform includes accessible navigation, semantic structure, keyboard
    operability, and reduced-motion support. We are actively improving
    contrast, focus indicators, and form accessibility based on ongoing review.
  </p>
  <p>
    If you experience any difficulty accessing content on this platform, please
    contact us and we will respond as soon as possible.
  </p>
</section>

<style>
  .accessibility-panel {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding-block: 110px 96px;
  }

  .accessibility-panel .page-head {
    margin-bottom: 20px;
  }

  .accessibility-panel p {
    max-width: 760px;
    margin: 0;
    color: var(--ink-muted);
    font-size: 18px;
    font-weight: 400;
    line-height: 1.7;
  }

  .accessibility-panel .subtitle {
    color: var(--ink-faint);
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  .accessibility-link {
    color: inherit;
  }

  @media (max-width: 900px) {
    .accessibility-panel {
      padding-block: 56px 72px;
    }
  }
</style>
