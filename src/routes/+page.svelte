<script>
  import HeroField from "$lib/components/HeroField.svelte";
</script>

<section id="home" class="hero" aria-labelledby="home-heading">
  <HeroField />

  <div class="hero-foot">
    <div class="hero-text">
      <p class="hero-eyebrow">ERC Advanced Grant · 2026–2030</p>
      <h1 class="hero-title" id="home-heading">Posthuman Music</h1>
      <p class="hero-subtitle">Creative Practices after AI and Blockchain</p>
      <a class="hero-enter" href="/about">Enter the platform</a>
    </div>

    <div class="hero-logos" aria-label="Project partners">
      <!-- Viewports frame the visible artwork, removing the assets' transparent margins. -->
      <div class="logo-plate">
        <svg
          class="logo-erc"
          viewBox="41 0 2866 1227"
          role="img"
          aria-label="Funded by the European Union — European Research Council"
        >
          <image href="/images/LOGO_ERC-FLAG_EU.png" width="2907" height="1252" />
        </svg>
      </div>
      <svg
        class="logo-orpheus"
        viewBox="1533 498 1912 2679"
        role="img"
        aria-label="Orpheus Institute"
      >
        <image href="/images/logo_light.png" width="4961" height="3508" />
      </svg>
    </div>
  </div>
</section>

<style>
  /* The header overlays the hero on this page (see SiteHeader), and the hero
     breaks out of main's side padding to run full-bleed. The column lines come
     from the layout, behind every page. */
  .hero {
    position: relative;
    min-height: max(100vh, 800px);
    margin-inline: calc(-1 * var(--side-gutter, 48px));
    overflow: hidden;
  }

  .hero-foot {
    position: absolute;
    left: var(--side-gutter, 48px);
    right: var(--side-gutter, 48px);
    bottom: 56px;
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-end;
    gap: 32px;
  }

  .hero-text {
    display: flex;
    flex-direction: column;
    gap: 18px;
    max-width: 760px;
  }

  .hero-eyebrow {
    margin: 0;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--accent);
  }

  .hero-title {
    margin: 0;
    font-family: var(--display);
    font-size: 104px;
    font-weight: 300;
    line-height: 0.95;
    letter-spacing: -0.02em;
    color: var(--ink-strong);
  }

  .hero-subtitle {
    margin: 0;
    font-size: 28px;
    font-weight: 300;
    line-height: 1.3;
    color: var(--ink-quiet);
  }

  .hero-enter {
    align-self: flex-start;
    margin-top: 10px;
    padding-bottom: 4px;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink);
    border-bottom: 1px solid var(--accent);
  }

  .hero-enter:hover {
    color: var(--ink-bright);
    border-color: var(--accent);
    opacity: 1;
  }

  .hero-logos {
    display: flex;
    align-items: center;
    gap: 22px;
  }

  .logo-plate {
    display: flex;
    padding: 8px 12px;
    background: var(--logo-plate);
  }

  .hero-logos svg {
    display: block;
    /* Tight artwork viewports must not clip the lettering's antialiased edges. */
    overflow: visible;
  }

  .logo-erc {
    height: 44px;
    width: calc(44px * 2866 / 1227);
  }

  .logo-orpheus {
    height: 60px;
    width: calc(60px * 1912 / 2679);
  }

  @media (max-width: 900px) {
    .hero {
      min-height: max(100svh, 640px);
    }

    .hero-foot {
      bottom: 40px;
      gap: 40px;
    }

    .hero-title {
      font-size: clamp(56px, 13vw, 104px);
    }

    .hero-subtitle {
      font-size: clamp(20px, 4.4vw, 28px);
    }
  }
</style>
