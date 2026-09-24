<script>
  import AboutSection from "$lib/sections/AboutSection.svelte";
  import AutonomousScore from "$lib/components/AutonomousScore.svelte";
  import ResearchStrandsSection from "$lib/sections/ResearchStrandsSection.svelte";
  import TeamSection from "$lib/sections/TeamSection.svelte";
  import AdvisoryBoardSection from "$lib/sections/AdvisoryBoardSection.svelte";
  import EventsSection from "$lib/sections/EventsSection.svelte";
  import EthicsSection from "$lib/sections/EthicsSection.svelte";
  import { SHOW_ADVISORY_BOARD } from "$lib/config/site-flags.js";
  import { onMount } from "svelte";
  import { activeSection } from "$lib/stores/scrollSections.js";

  let titleWidth = $state(0);
  let subtitleProbeWidth = $state(0);
  let subtitleShiftPx = $state(0);
  let autoScrolled = $state(false);
  let navScrollUntil = 0;
  let navScrollTarget = "";
  const HERO_SUBTITLE = "Creative Practices after AI and Blockchain";
  const SUBTITLE_OPTICAL_SHIFT_EM = 0.06;
  let subtitleEl;
  const MOBILE_BREAKPOINT = 900;
  const isMobile = () =>
    window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches;

  const getMobileOffset = () => {
    if (typeof window === "undefined") return 0;
    return isMobile() ? 56 : 0;
  };

  const heroExceedsViewport = () => {
    if (typeof window === "undefined") return false;
    const hero = document.getElementById("home");
    if (!hero) return false;
    const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
    return hero.getBoundingClientRect().height > viewportHeight + 2;
  };

  const readingOversizedAbout = () => {
    if (typeof window === "undefined") return false;
    const about = document.getElementById("about");
    if (!about) return false;
    // The outer section keeps its layout height while its inner panel scales.
    const bounds = about.getBoundingClientRect();
    const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
    const viewportTop = window.visualViewport?.offsetTop ?? 0;
    return (
      bounds.height > viewportHeight + 2 &&
      bounds.top <= viewportTop + 2 &&
      bounds.bottom > viewportTop
    );
  };

  const getSubtitleTrackingPx = () => {
    if (!titleWidth || !subtitleProbeWidth) return 0;
    if (typeof window !== "undefined" && window.innerWidth <= 900) return 0;
    const gaps = Math.max(HERO_SUBTITLE.length - 1, 1);
    const extra = titleWidth - subtitleProbeWidth - subtitleShiftPx;
    if (extra <= 0) return 0;
    return extra / gaps;
  };

  onMount(() => {
    if (typeof window === "undefined") return;
    const updateSubtitleShift = () => {
      if (!subtitleEl) return;
      const fontSizePx = Number.parseFloat(
        window.getComputedStyle(subtitleEl).fontSize || "0",
      );
      subtitleShiftPx = fontSizePx * SUBTITLE_OPTICAL_SHIFT_EM;
    };

    updateSubtitleShift();
    window.addEventListener("resize", updateSubtitleShift, { passive: true });

    return () => {
      window.removeEventListener("resize", updateSubtitleShift);
    };
  });

  onMount(() => {
    if (typeof window === "undefined") return;
    const sections = Array.from(
      document.querySelectorAll("section[data-section]"),
    );
    if (!sections.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-section");
            if (id) activeSection.set(id);
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  });

  onMount(() => {
    if (typeof window === "undefined") return;
    const handleNavScroll = (event) => {
      navScrollUntil = event.detail?.until ?? Date.now() + 2000;
      navScrollTarget = event.detail?.target ?? "";
      window.setTimeout(() => {
        if (Date.now() >= navScrollUntil) {
          navScrollTarget = "";
        }
      }, 2100);
    };
    window.addEventListener("pm-nav-scroll", handleNavScroll);
    return () => window.removeEventListener("pm-nav-scroll", handleNavScroll);
  });

  onMount(() => {
    const mobile = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const viewport = window.visualViewport;
    const sections = Array.from(document.querySelectorAll("section[data-section]"));
    const heroText = document.querySelector("#home .hero-text");
    const about = document.getElementById("about");
    const aboutPanel = about?.querySelector(".section-box");
    const research = document.getElementById("research-strands");
    let snapTimeout = 0;
    let snapRelease = 0;
    let scaleFrame = 0;
    let snapping = false;
    let zoomUntil = 0;

    const modalOpen = () => Boolean(document.querySelector('dialog[open], [aria-modal="true"]'));
    const motionEnabled = (hasModal = modalOpen()) => !hasModal && !mobile.matches && !motion.matches && (viewport?.scale ?? 1) <= 1.01;
    const navigationActive = () => Date.now() < navScrollUntil && navScrollTarget;
    const zoomActive = () => Date.now() < zoomUntil;

    function clearSnap() {
      window.clearTimeout(snapTimeout);
      window.clearTimeout(snapRelease);
      snapping = false;
    }

    function releaseSnapAfter(delay) {
      window.clearTimeout(snapRelease);
      snapRelease = window.setTimeout(() => { snapping = false; }, delay);
    }

    function applyTransforms(heroTransform, aboutTransform) {
      if (heroText && heroText.style.transform !== heroTransform) heroText.style.transform = heroTransform;
      if (aboutPanel && aboutPanel.style.transform !== aboutTransform) aboutPanel.style.transform = aboutTransform;
    }

    function updateScale() {
      scaleFrame = 0;
      // Keep the background still while a detail dialog owns scrolling and focus.
      const hasModal = modalOpen();
      if (!motionEnabled(hasModal)) {
        if (!hasModal) applyTransforms("", "");
        return;
      }
      const height = window.innerHeight || 1;
      const heroProgress = Math.min(Math.max(window.scrollY, 0), height) / height;
      const aboutProgress = Math.min(Math.max(window.scrollY - (about?.offsetTop ?? 0), 0), height) / height;
      applyTransforms(`scale(${1 - 0.16 * heroProgress})`, `scale(${1 - 0.12 * aboutProgress})`);
    }

    function scheduleScale() {
      const hasModal = modalOpen();
      if (!motionEnabled(hasModal)) {
        if (scaleFrame) {
          window.cancelAnimationFrame(scaleFrame);
          scaleFrame = 0;
        }
        if (!hasModal) applyTransforms("", "");
        return false;
      }
      if (!scaleFrame) scaleFrame = window.requestAnimationFrame(updateScale);
      return true;
    }

    function scrollToAbout() {
      if (!about || autoScrolled || !motionEnabled() || zoomActive() || heroExceedsViewport()) return;
      autoScrolled = true;
      snapping = true;
      window.clearTimeout(snapTimeout);
      window.scrollTo({ top: Math.max(0, about.offsetTop - getMobileOffset()), behavior: "smooth" });
      releaseSnapAfter(600);
    }

    function handleWheel(event) {
      if (event.defaultPrevented) return;
      // Trackpad pinch and Ctrl+wheel belong to browser zoom, never section navigation.
      if (event.ctrlKey || event.metaKey) {
        zoomUntil = Date.now() + 1200;
        clearSnap();
        return;
      }
      if (!motionEnabled() || zoomActive() || autoScrolled || !about || heroExceedsViewport()) return;
      if (window.scrollY >= about.offsetTop - getMobileOffset() - 2) {
        autoScrolled = true;
        return;
      }
      if (navigationActive() || event.deltaY <= 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      event.preventDefault();
      scrollToAbout();
    }

    function snapToNearest() {
      if (!motionEnabled() || zoomActive() || navigationActive() || heroExceedsViewport() || readingOversizedAbout()) return;
      const current = window.scrollY;
      const researchTop = research?.offsetTop ?? Number.POSITIVE_INFINITY;
      if (current >= researchTop + 8) return;
      const targets = sections.filter((section) => section.offsetTop < researchTop + 1);
      if (!targets.length) return;
      const closest = targets.reduce((best, section) =>
        Math.abs(section.offsetTop - current) < Math.abs(best.offsetTop - current) ? section : best
      );
      snapping = true;
      window.scrollTo({ top: Math.max(0, closest.offsetTop - getMobileOffset()), behavior: "smooth" });
      releaseSnapAfter(450);
    }

    function handleScroll() {
      const canAnimate = scheduleScale();
      window.clearTimeout(snapTimeout);
      if (!canAnimate || zoomActive() || navigationActive()) return;
      if (!autoScrolled && about && !heroExceedsViewport()) {
        if (window.scrollY >= about.offsetTop - getMobileOffset() - 2) autoScrolled = true;
        else if (window.scrollY > 4) scrollToAbout();
      }
      if (snapping || heroExceedsViewport() || readingOversizedAbout()) return;
      snapTimeout = window.setTimeout(snapToNearest, 120);
    }

    function syncMotion() {
      clearSnap();
      scheduleScale();
    }

    function handleViewportResize() {
      // Browser zoom may emit scroll/resize events after its wheel gesture.
      zoomUntil = Date.now() + 250;
      syncMotion();
    }

    updateScale();
    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", syncMotion, { passive: true });
    viewport?.addEventListener("resize", handleViewportResize);
    mobile.addEventListener("change", syncMotion);
    motion.addEventListener("change", syncMotion);

    return () => {
      clearSnap();
      window.cancelAnimationFrame(scaleFrame);
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", syncMotion);
      viewport?.removeEventListener("resize", handleViewportResize);
      mobile.removeEventListener("change", syncMotion);
      motion.removeEventListener("change", syncMotion);
    };
  });
</script>

<section
  id="home"
  data-section="home"
  class="hero container section-box anim-surface"
  aria-labelledby="home-heading"
>
  <div class="hero-text">
    <h1 class="display hero-title" id="home-heading">
      <span class="title-measure" bind:clientWidth={titleWidth}>
        <span class="title-word">Posthuman</span>
        <span class="title-word">Music</span>
      </span>
    </h1>
    <p
      class="subtitle"
      bind:this={subtitleEl}
      style={`--subtitle-track: ${getSubtitleTrackingPx()}px; --subtitle-width: ${
        titleWidth > 0 ? `${titleWidth}px` : "max-content"
      };`}
    >
      <span class="subtitle-text">{HERO_SUBTITLE}</span>
      <span
        class="subtitle-probe"
        aria-hidden="true"
        bind:clientWidth={subtitleProbeWidth}>{HERO_SUBTITLE}</span
      >
    </p>
    <AutonomousScore />
    <div class="hero-logos" aria-label="Project partners">
      <!-- Viewports frame the visible artwork, removing unequal transparent asset margins. -->
      <svg
        class="logo-erc"
        viewBox="41 0 2866 1227"
        width="2866"
        height="1227"
        role="img"
        aria-label="Funded by the European Union — European Research Council"
      >
        <image href="/images/LOGO_ERC-FLAG_EU.png" width="2907" height="1252" />
      </svg>
      <svg
        class="logo-orpheus"
        viewBox="1533 498 1912 2679"
        width="1912"
        height="2679"
        role="img"
        aria-label="Orpheus Institute"
      >
        <image href="/images/logo_full_dark.png" width="4961" height="3508" />
      </svg>
    </div>
  </div>
</section>

<section id="about" data-section="about">
  <AboutSection headingLevel={2} />
</section>

<section id="research-strands" data-section="research-strands">
  <ResearchStrandsSection headingLevel={2} />
</section>

<section id="team" data-section="team">
  <TeamSection headingLevel={2} />
</section>

{#if SHOW_ADVISORY_BOARD}
  <section id="advisory-board" data-section="advisory-board">
    <AdvisoryBoardSection headingLevel={2} />
  </section>
{/if}

<section id="events" data-section="events">
  <EventsSection headingLevel={2} />
</section>

<section id="ethics" data-section="ethics">
  <EthicsSection headingLevel={2} />
</section>

<div class="post-ethics-actions container">
  <p class="explore-cue">
    Click any of the buttons below to explore the platform <span aria-hidden="true">↓</span>
  </p>
  <div class="action-stack">
    <a class="button anim-surface anim-static" href="/news">News</a>
    <a class="button anim-surface anim-static" href="/foundations"
      >Foundations</a
    >
    <a class="button anim-surface anim-static" href="/glossary">Glossary</a>
  </div>
</div>

<style>
  .hero {
    display: flex;
    flex-direction: column;
    gap: 18px;
    min-height: 100vh;
    justify-content: center;
  }

  .hero-text {
    display: flex;
    flex-direction: column;
    gap: 18px;
    align-items: center;
    text-align: center;
    transform-origin: center top;
    will-change: transform;
  }

  .hero .display {
    font-size: clamp(3.1rem, 7vw, 5.8rem);
  }

  .hero .subtitle {
    margin-top: -6px;
    font-size: clamp(1.68rem, 3.12vw, 2.64rem);
    letter-spacing: var(--subtitle-track, 0px);
    white-space: nowrap;
    display: inline-block;
    width: var(--subtitle-width, max-content);
    max-width: 100%;
    margin-left: auto;
    margin-right: auto;
    position: relative;
    text-align: left;
  }

  .hero .subtitle .subtitle-probe {
    position: absolute;
    left: 0;
    top: 0;
    visibility: hidden;
    pointer-events: none;
    white-space: nowrap;
    letter-spacing: 0;
  }

  .hero .subtitle .subtitle-text {
    display: inline-block;
    transform: translateX(0.06em);
  }

  .title-measure {
    display: inline-block;
  }

  .hero-title .title-word {
    display: inline;
  }

  .hero-title .title-word + .title-word {
    margin-left: 0.25em;
  }

  .hero-logos {
    display: grid;
    /* Each column follows its artwork's aspect ratio, giving equal visible heights. */
    grid-template-columns: minmax(0, 2.335778fr) minmax(0, 0.713699fr);
    align-items: center;
    gap: clamp(20px, 4vw, 32px);
    width: min(100%, 390px);
    margin-top: 12px;
  }

  .hero-logos svg {
    display: block;
    width: 100%;
    min-width: 0;
    height: auto;
    /* Tight artwork viewports must not clip the lettering's antialiased edges. */
    overflow: visible;
  }

  @media (max-width: 900px) {
    .hero {
      padding-top: clamp(70px, 14vw, 120px);
    }

    .hero .display {
      font-size: clamp(3.2rem, 10vw, 5.8rem);
    }

    .hero .subtitle {
      font-size: clamp(1.35rem, 4.2vw, 2.1rem);
      width: 100%;
      white-space: normal;
      text-align: center;
      letter-spacing: 0;
    }

    .hero .subtitle .subtitle-text {
      transform: none;
    }

    .hero-title .title-word {
      display: block;
      margin-left: 0;
    }

    .hero-title .title-word + .title-word {
      margin-left: 0;
    }

  }

  @media (max-width: 390px) {
    .hero .display {
      font-size: 10.5vw;
    }
  }

  .post-ethics-actions {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 18px;
    margin-top: 4px;
    margin-bottom: clamp(18px, 4.5vw, 44px);
  }

  .explore-cue {
    margin: 0;
    color: var(--ink);
    text-align: right;
    font-family: var(--body);
    font-size: clamp(1rem, 1.5vw, 1.15rem);
    font-weight: 500;
    line-height: 1.5;
    text-wrap: balance;
  }

  .explore-cue span {
    display: inline-block;
    margin-left: 12px;
    font-size: 1.2em;
  }

  .action-stack {
    display: flex;
    gap: 14px;
    align-items: center;
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  .post-ethics-actions .button {
    font-size: 1.1rem;
    padding: 16px 22px;
    box-shadow: 8px 8px 0 var(--panel-text);
    background: var(--panel-fill);
    color: var(--panel-text);
    border-color: var(--panel-text);
  }

  .post-ethics-actions .button:hover {
    box-shadow: 6px 6px 0 var(--panel-text);
    transform: none;
  }

  @media (max-width: 900px) {
    .post-ethics-actions {
      align-items: center;
    }

    .explore-cue {
      text-align: center;
    }

    .action-stack {
      justify-content: center;
      align-items: center;
    }

    .post-ethics-actions .button {
      font-size: 0.9rem;
      padding: 10px 14px;
      box-shadow: 6px 6px 0 var(--panel-text);
    }
  }
</style>
