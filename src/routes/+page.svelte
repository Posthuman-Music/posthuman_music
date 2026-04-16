<script>
  import AboutSection from "$lib/sections/AboutSection.svelte";
  import ResearchStrandsSection from "$lib/sections/ResearchStrandsSection.svelte";
  import TeamSection from "$lib/sections/TeamSection.svelte";
  import AdvisoryBoardSection from "$lib/sections/AdvisoryBoardSection.svelte";
  import EventsSection from "$lib/sections/EventsSection.svelte";
  import EthicsSection from "$lib/sections/EthicsSection.svelte";
  import { SHOW_RESONANCE_BOARD } from "$lib/config/site-flags.js";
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
  const prefersReducedMotion = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MOBILE_BREAKPOINT = 700;
  const isMobile = () =>
    window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches;

  const getMobileOffset = () => {
    if (typeof window === "undefined") return 0;
    return isMobile() ? 56 : 0;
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
    if (typeof window === "undefined") return;
    if (isMobile()) return;
    const about = document.getElementById("about");
    if (!about) return;

    const scrollToAbout = () => {
      if (autoScrolled) return;
      autoScrolled = true;
      const offset = getMobileOffset();
      const targetTop = Math.max(0, about.offsetTop - offset);
      window.scrollTo({
        top: targetTop,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    };

    const handleWheel = (event) => {
      if (autoScrolled) return;
      const offset = getMobileOffset();
      const aboutTop = Math.max(0, about.offsetTop - offset);
      if (window.scrollY >= aboutTop - 2) {
        autoScrolled = true;
        return;
      }
      if (Date.now() < navScrollUntil && navScrollTarget) return;
      if (window.scrollY > 2) {
        scrollToAbout();
        return;
      }
      if (event.deltaY > 0) {
        event.preventDefault();
        scrollToAbout();
      }
    };

    const handleScroll = () => {
      if (autoScrolled) return;
      const offset = getMobileOffset();
      const aboutTop = Math.max(0, about.offsetTop - offset);
      if (window.scrollY >= aboutTop - 2) {
        autoScrolled = true;
        return;
      }
      if (Date.now() < navScrollUntil && navScrollTarget) return;
      if (window.scrollY > 4) {
        scrollToAbout();
      }
    };

    if (prefersReducedMotion()) return;

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("scroll", handleScroll);
    };
  });

  onMount(() => {
    if (typeof window === "undefined") return;
    const sections = Array.from(
      document.querySelectorAll("section[data-section]"),
    );
    if (!sections.length) return;

    let snapTimeout;
    let snapping = false;

    const snapToNearest = () => {
      const current = window.scrollY;
      const research = document.getElementById("research-strands");
      const researchTop = research
        ? research.offsetTop
        : Number.POSITIVE_INFINITY;
      if (current >= researchTop + 8) return;

      const snapTargets = sections.filter(
        (section) => section.offsetTop < researchTop + 1,
      );
      if (!snapTargets.length) return;

      let closest = snapTargets[0];
      let closestDist = Math.abs(snapTargets[0].offsetTop - current);
      snapTargets.forEach((section) => {
        const dist = Math.abs(section.offsetTop - current);
        if (dist < closestDist) {
          closestDist = dist;
          closest = section;
        }
      });
      snapping = true;
      const offset = getMobileOffset();
      const targetTop = Math.max(0, closest.offsetTop - offset);
      window.scrollTo({
        top: targetTop,
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
      window.setTimeout(() => {
        snapping = false;
      }, 450);
    };

    const handleSnapScroll = () => {
      if (isMobile()) return;
      if (snapping) return;
      if (Date.now() < navScrollUntil && navScrollTarget) return;
      window.clearTimeout(snapTimeout);
      snapTimeout = window.setTimeout(snapToNearest, 120);
    };

    if (prefersReducedMotion()) return;

    window.addEventListener("scroll", handleSnapScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleSnapScroll);
      window.clearTimeout(snapTimeout);
    };
  });

  onMount(() => {
    if (typeof window === "undefined") return;
    if (prefersReducedMotion()) return;
    if (isMobile()) return;

    const heroText = document.querySelector("#home .hero-text");
    if (!heroText) return;

    let ticking = false;

    const updateScale = () => {
      const max = window.innerHeight || 1;
      const y = Math.min(Math.max(window.scrollY, 0), max);
      const t = y / max;
      const scale = 1 - 0.16 * t;
      heroText.style.transform = `scale(${scale})`;
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateScale);
    };

    updateScale();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  });

  onMount(() => {
    if (typeof window === "undefined") return;
    if (prefersReducedMotion()) return;
    if (isMobile()) return;

    const aboutSection = document.getElementById("about");
    if (!aboutSection) return;
    const aboutPanel = aboutSection.querySelector(".section-box");
    if (!aboutPanel) return;

    let ticking = false;

    const updateScale = () => {
      const start = aboutSection.offsetTop;
      const max = window.innerHeight || 1;
      const y = Math.min(Math.max(window.scrollY - start, 0), max);
      const t = y / max;
      const scale = 1 - 0.12 * t;
      aboutPanel.style.transform = `scale(${scale})`;
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateScale);
    };

    updateScale();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  });
</script>

<section
  id="home"
  data-section="home"
  class="hero container section-box anim-surface"
>
  <div class="hero-text">
    <h1 class="display hero-title">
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
    <div class="hero-logos" aria-label="Project partners">
      <img class="logo-erc" src="/images/LOGO_ERC-FLAG_EU.png" alt="ERC logo" />
      <img
        class="logo-orpheus"
        src="/images/logo_full_dark.png"
        alt="Orpheus Institute logo"
      />
    </div>
  </div>
</section>

<section id="about" data-section="about">
  <AboutSection />
</section>

<section id="research-strands" data-section="research-strands">
  <ResearchStrandsSection />
</section>

<section id="team" data-section="team">
  <TeamSection />
</section>

{#if SHOW_RESONANCE_BOARD}
  <section id="advisory-board" data-section="advisory-board">
    <AdvisoryBoardSection />
  </section>
{/if}

<section id="events" data-section="events">
  <EventsSection />
</section>

<section id="ethics" data-section="ethics">
  <EthicsSection />
</section>

<div class="post-ethics-actions container">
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
    display: flex;
    align-items: flex-end;
    gap: clamp(10px, 2.5vw, 24px);
    flex-wrap: nowrap;
    margin-top: 270px;
    justify-content: center;
  }

  .hero-logos img {
    height: clamp(80px, 10vw, 134px);
    width: auto;
    max-width: 46vw;
    filter: none;
    background-color: #fdfdfd;
    padding: clamp(6px, 1.5vw, 10px) clamp(8px, 2.2vw, 14px);
    display: block;
    box-sizing: border-box;
  }

  .hero-logos .logo-erc {
    padding-bottom: clamp(8px, 2.4vw, 15px);
  }

  .hero-logos .logo-orpheus {
    height: clamp(92px, 11vw, 150px);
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
    }

    .hero-title .title-word {
      display: block;
      margin-left: 0;
    }

    .hero-title .title-word + .title-word {
      margin-left: 0;
    }

    .hero-logos img {
      height: clamp(90px, 14vw, 150px);
    }

    .hero-logos .logo-orpheus {
      height: clamp(102px, 15vw, 170px);
    }
  }

  .post-ethics-actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 4px;
    margin-bottom: clamp(18px, 4.5vw, 44px);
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
      justify-content: center;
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
