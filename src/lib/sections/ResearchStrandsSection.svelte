<script>
  import { onMount, tick } from "svelte";
  import { page } from "$app/state";
  import { replaceState } from "$app/navigation";
  import ResearchFramework from "$lib/components/ResearchFramework.svelte";
  import StrandDialog from "$lib/components/StrandDialog.svelte";
  import { strands } from "$lib/data/strands.js";
  import { strandDetails } from "$lib/data/strand-details.js";
  import { storyFrame, progressForStory, stageStops } from "$lib/framework/story.js";

  let { headingLevel = 1 } = $props();
  const instanceId = $props.id();
  const headingId = `${instanceId}-strands-heading`;
  let track, scene, copy, storyHeading, viewportMetric;
  let scrollCue = $state();
  let guided = $state(false);
  let narrow = $state(false);
  let stickyTop = $state(16);
  let stageHeight = $state(760);
  let progress = $state(0);
  let frame = $state(storyFrame(0));
  let activeStrand = $state(null);
  let readingStage = $state("overview");
  let layout = $state({ width: 0, height: 0, overview: 0, overviewTop: 0, cueTop: 0, compact: 0, copyTop: 0, diagramTop: 0 });
  let refresh = async () => {};
  let navigateStage = async () => {};
  const navigationStops = [
    { id: "overview", slug: "research-overview", label: "Overview", title: "Overview of research strands" },
    ...strands.map((strand) => ({ ...strand, label: `RS${Number(strand.id)}` })),
  ];
  const currentStage = $derived(guided ? frame.strandId ?? "overview" : readingStage);
  const mix = (from, to, amount) => from + (to - from) * amount;
  const diagramWidth = $derived(mix(layout.overview, layout.compact, frame.compact));
  const diagramLeft = $derived(mix((layout.width - layout.overview) / 2, narrow ? (layout.width - layout.compact) / 2 : 0, frame.compact));
  const diagramTop = $derived(mix(layout.overviewTop, layout.diagramTop, frame.compact));

  async function closeStrand() {
    activeStrand = null;
    await tick();
    await refresh();
  }

  function selectStage(event, stop) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const destination = new URL(window.location.href);
    destination.hash = stop.slug;
    replaceState(destination, page.state);
    void navigateStage(stop.id);
  }

  onMount(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileHeader = window.matchMedia("(max-width: 900px)");
    const smallScreen = window.matchMedia("(max-width: 700px)");
    let disposed = false;
    let scrollFrame = 0;
    let measureFrame = 0;
    let measuring = false;
    let measureAgain = false;
    const observedSizes = new WeakMap();

    function updateProgress() {
      scrollFrame = 0;
      if (disposed || activeStrand) return;
      if (!guided) {
        let next = "overview";
        for (const strand of strands) {
          if (document.getElementById(strand.slug)?.getBoundingClientRect().top <= stickyTop + 120) next = strand.id;
        }
        readingStage = next;
        return;
      }
      const bounds = track.getBoundingClientRect();
      const next = progressForStory({
        top: bounds.top,
        height: track.offsetHeight,
        viewportHeight: stageHeight + stickyTop,
        stickyTop,
      });
      if (next !== progress) {
        progress = next;
        frame = storyFrame(progress);
      }
    }

    function scheduleProgress() {
      if (!scrollFrame && !activeStrand) {
        scrollFrame = requestAnimationFrame(updateProgress);
      }
    }

    async function measure() {
      if (disposed || activeStrand) return;
      if (measuring) {
        measureAgain = true;
        return;
      }
      measuring = true;
      try {
        const wasGuided = guided;
        const before = track.getBoundingClientRect();
        const beforeHeight = track.offsetHeight;
        const beforeScroll = window.scrollY;
        const beforeTop = before.top + beforeScroll;
        const oldStageHeight = stageHeight;
        const oldStickyTop = stickyTop;
        const oldProgress = wasGuided ? progressForStory({
          top: before.top,
          height: beforeHeight,
          viewportHeight: stageHeight + stickyTop,
          stickyTop,
        }) : 0;
        const wasInside = wasGuided && before.top <= stickyTop && before.bottom > stickyTop;
        const wasReadingInside = !wasGuided && before.top <= stickyTop && before.bottom > stickyTop;
        let previousStage = wasGuided ? storyFrame(oldProgress).strandId ?? "overview" : "overview";
        if (wasReadingInside) {
          for (const strand of strands) {
            if (document.getElementById(strand.slug)?.getBoundingClientRect().top <= stickyTop + 120) previousStage = strand.id;
          }
        }
        const wasBelow = before.bottom <= stickyTop;
        stickyTop = mobileHeader.matches ? 72 : 16;
        // Safari's toolbars resize the visual viewport during scrolling. The small
        // CSS viewport stays stable, so the story never resizes under the finger.
        const viewportHeight = viewportMetric.clientHeight;
        stageHeight = Math.max(0, Math.floor(viewportHeight - stickyTop - 16));
        guided = !motion.matches && stageHeight >= 480 && track.clientWidth >= 250;
        narrow = track.clientWidth < 760;
        await tick();
        if (disposed) return;

        if (guided) {
          const width = scene.clientWidth;
          const height = scene.clientHeight;
          const copyHeight = Math.max(...Array.from(copy.children, (element) => element.offsetHeight));
          const ratio = 1320 / 810;
          // Keep the phone overview and cue together; retain the raised desktop diagram.
          const cueGap = 18;
          const cueSpace = (scrollCue?.offsetHeight ?? 0) + cueGap;
          const overviewLimit = Math.min(width, Math.max(0, height - cueSpace - 16) * ratio);
          const overviewCenter = (height - cueSpace) / 2;
          const compact = Math.min(overviewLimit, narrow
            ? Math.min(width * 0.94, Math.max(0, height - copyHeight - 30) * ratio)
            : Math.min(width * 0.56, Math.max(0, height - 16) * ratio));
          // Reduce only the introduction; the individual strands retain their size.
          const overview = Math.min(overviewLimit, Math.max(240, compact, overviewLimit * 0.84));
          const compactHeight = compact / ratio;
          const fits = narrow
            ? compactHeight >= 125 && compactHeight + copyHeight + 24 <= height
            : copyHeight + 16 <= height && compactHeight <= height;
          if (!fits || overview < 240) {
            guided = false;
          } else {
            const groupTop = narrow ? (height - compactHeight - 24 - copyHeight) / 2 : 0;
            layout = {
              width,
              height,
              overview,
              overviewTop: smallScreen.matches
                ? overviewCenter
                : Math.min(overviewCenter, overview / ratio / 2 + 12),
              cueTop: overviewCenter + overview / ratio / 2 + cueGap,
              compact,
              diagramTop: narrow ? groupTop + compactHeight / 2 : height / 2,
              copyTop: narrow ? groupTop + compactHeight + 24 : (height - copyHeight) / 2,
            };
          }
        }
        if (!guided) {
          progress = 0;
          frame = storyFrame(0);
        }
        await tick();
        if (disposed) return;

        // Preserve the current strand on genuine layout changes. Never issue a
        // no-op scrollTo: it can interrupt native touch/momentum scrolling.
        const afterHeight = track.offsetHeight;
        const afterTop = track.getBoundingClientRect().top + window.scrollY;
        const geometryChanged = wasGuided !== guided || beforeHeight !== afterHeight
          || oldStageHeight !== stageHeight || oldStickyTop !== stickyTop || Math.abs(afterTop - beforeTop) > 1;
        let targetScroll;
        if (wasInside && geometryChanged) {
          if (guided) {
            targetScroll = afterTop - stickyTop + oldProgress * (afterHeight - stageHeight);
          } else {
            const strand = strands.find((item) => item.id === previousStage);
            const anchor = strand ? document.getElementById(strand.slug) : track;
            targetScroll = anchor.getBoundingClientRect().top + window.scrollY - stickyTop;
            readingStage = previousStage;
          }
        } else if (wasReadingInside && guided) {
          targetScroll = afterTop - stickyTop + stageStops[previousStage] * (afterHeight - stageHeight);
        } else if (wasBelow && geometryChanged) {
          targetScroll = beforeScroll + afterTop - beforeTop + afterHeight - beforeHeight;
        }
        if (targetScroll !== undefined && Math.abs(Math.max(0, targetScroll) - window.scrollY) > 1) {
          window.scrollTo({ top: Math.max(0, targetScroll), behavior: "auto" });
        }
        updateProgress();
      } finally {
        measuring = false;
        if (measureAgain && !disposed) {
          measureAgain = false;
          scheduleMeasure();
        }
      }
    }

    function scheduleMeasure() {
      if (disposed || measureFrame) return;
      measureFrame = requestAnimationFrame(() => {
        measureFrame = 0;
        void measure();
      });
    }

    async function goToStage(id) {
      const stop = navigationStops.find((item) => item.id === id);
      if (!stop || disposed) return;
      await measure();
      if (disposed) return;
      if (guided) {
        const start = track.getBoundingClientRect().top + window.scrollY - stickyTop;
        const travel = track.offsetHeight - stageHeight;
        window.scrollTo({ top: Math.max(0, start + stageStops[stop.id] * travel), behavior: "auto" });
        updateProgress();
      } else {
        document.getElementById(stop.slug)?.scrollIntoView({ block: "start" });
        readingStage = stop.id;
      }
    }

    function followHash() {
      const stop = navigationStops.find((item) => "#" + item.slug === window.location.hash);
      if (stop) void goToStage(stop.id);
    }

    const observer = new ResizeObserver((entries) => {
      let changed = false;
      for (const entry of entries) {
        // Track height is controlled here; only its width is an input. The
        // header and stable viewport also contribute their measured heights.
        const size = `${entry.contentRect.width}:${entry.target === track ? "" : entry.contentRect.height}`;
        if (observedSizes.get(entry.target) !== size) {
          observedSizes.set(entry.target, size);
          changed = true;
        }
      }
      if (changed) scheduleMeasure();
    });
    observer.observe(track);
    observer.observe(storyHeading);
    observer.observe(viewportMetric);
    refresh = measure;
    navigateStage = goToStage;
    window.addEventListener("scroll", scheduleProgress, { passive: true });
    window.addEventListener("hashchange", followHash);
    motion.addEventListener("change", scheduleMeasure);
    void measure().then(followHash);
    document.fonts?.ready.then(() => { if (!disposed) scheduleMeasure(); });

    return () => {
      disposed = true;
      cancelAnimationFrame(scrollFrame);
      cancelAnimationFrame(measureFrame);
      observer.disconnect();
      window.removeEventListener("scroll", scheduleProgress);
      window.removeEventListener("hashchange", followHash);
      motion.removeEventListener("change", scheduleMeasure);
      refresh = async () => {};
      navigateStage = async () => {};
    };
  });
</script>

<section class="container strands-panel section-box" class:guided class:narrow aria-labelledby={headingId}>
  <span class="viewport-metric" bind:this={viewportMetric} aria-hidden="true"></span>
  <div
    class="story-track"
    id="research-overview"
    bind:this={track}
    style:height={guided ? stageHeight * 5.5 + "px" : "auto"}
  >
    <div
      class="story-stage"
      style:height={guided ? stageHeight + "px" : "auto"}
      style:top={stickyTop + "px"}
      data-story-stage={guided ? frame.strandId ?? "overview" : "reading"}
    >
      <header class="strands-heading" bind:this={storyHeading}>
        <svelte:element this={`h${headingLevel}`} class="display strands-title" id={headingId}>Research Strands</svelte:element>
        <a class="leaflet-link" href="/documents/Posthuman_Music.pdf" target="_blank" rel="noopener">
          Project leaflet <span class="file-type">PDF</span><span aria-hidden="true"> ↗</span>
        </a>
        <div class="story-navigation-row">
          <nav class="story-navigation" aria-label="Explore research strands">
            {#each navigationStops as stop (stop.id)}
              <a
                href={`#${stop.slug}`}
                class:current={currentStage === stop.id}
                aria-current={currentStage === stop.id ? "step" : undefined}
                aria-label={stop.id === "overview" ? stop.title : `Research Strand ${Number(stop.id)}: ${stop.title}`}
                onclick={(event) => selectStage(event, stop)}
              >{stop.label}</a>
            {/each}
          </nav>
        </div>
      </header>

      <div class="story-scene" bind:this={scene}>
        <div
          class="framework-visual"
          style:width={guided ? diagramWidth + "px" : "100%"}
          style:left={guided ? diagramLeft + "px" : null}
          style:top={guided ? diagramTop + "px" : null}
        >
          <ResearchFramework selectedId={guided ? frame.strandId : null} compact={guided && frame.compact > 0.5} />
        </div>
        {#if guided}
          <p
            class="scroll-cue"
            bind:this={scrollCue}
            style:top={layout.cueTop + "px"}
            style:opacity={1 - frame.compact}
            aria-hidden={frame.compact >= 1 ? "true" : undefined}
          >
            Scroll to explore the four research strands <span aria-hidden="true">↓</span>
          </p>
        {/if}
        <div class="story-copy" bind:this={copy} style:top={guided ? layout.copyTop + "px" : null}>
          {#each strands as strand (strand.id)}
            <article
              class="story-strand"
              class:story-hidden={guided && frame.strandId !== strand.id}
              id={strand.slug}
              data-strand-id={strand.id}
              aria-labelledby={strand.slug + "-title"}
              aria-hidden={guided && frame.strandId !== strand.id ? "true" : undefined}
              inert={guided && (frame.strandId !== strand.id || frame.textOpacity < 0.05)}
              style:opacity={guided ? frame.textOpacity : 1}
              style:transform={guided ? "translateY(" + frame.textOffset + "px)" : null}
            >
              <p class="strand-number">Research Strand {Number(strand.id)}</p>
              <svelte:element this={`h${headingLevel + 1}`} class="strand-title" id={strand.slug + "-title"}>{strand.title}</svelte:element>
              <p class="strand-lead">
                <span>{strand.leadLabel ?? "Lead researcher"}</span>
                {strand.lead}
              </p>
              <p class="strand-description">{strand.description}</p>
              <button
                class="strand-open"
                type="button"
                aria-haspopup="dialog"
                aria-label={`Read full strand: Research Strand ${Number(strand.id)}, ${strand.title}`}
                onclick={() => (activeStrand = strand)}
              >Read full strand <span aria-hidden="true">↗</span></button>
            </article>
          {/each}
        </div>
      </div>
    </div>
  </div>
</section>

{#if activeStrand}
  <StrandDialog strand={activeStrand} content={strandDetails[activeStrand.id]} onclose={closeStrand} />
{/if}

<style>
  .viewport-metric {
    position: fixed;
    inset: 0 auto auto 0;
    width: 100%;
    height: 100vh;
    height: 100svh;
    visibility: hidden;
    pointer-events: none;
  }

  .strands-panel {
    max-width: calc(var(--max-width) + 160px);
    padding-inline: clamp(12px, 2vw, 24px);
    padding-block: clamp(28px, 4vw, 48px);
    color: var(--ink);
    background: var(--page-bg);
    border-radius: 0;
  }

  .story-track { position: relative; scroll-margin-top: 84px; }
  .story-stage { display: flex; flex-direction: column; gap: clamp(18px, 2.5vw, 28px); }
  .guided .story-stage { position: sticky; }
  .strands-heading { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 8px 24px; }
  .strands-title { margin: 0; color: var(--ink); }
  .leaflet-link {
    color: var(--ink);
    font: inherit;
    font-size: 0.85rem;
    line-height: 1.5;
  }
  .file-type { color: var(--ash); font-size: 0.75rem; margin-left: 4px; }

  .story-navigation-row { flex-basis: 100%; width: 100%; }
  .story-navigation {
    position: relative;
    display: flex;
    gap: 0;
    width: min(100%, 340px);
    margin-top: 2px;
  }
  .story-navigation::before { position: absolute; top: 9px; left: 0; right: 0; height: 1px; background: var(--line); content: ""; }
  .story-navigation a {
    position: relative;
    display: flex;
    flex: 1;
    min-width: 44px;
    min-height: 44px;
    align-items: flex-end;
    justify-content: center;
    padding: 16px 4px 3px;
    border: 0;
    color: color-mix(in srgb, var(--ink) 62%, var(--paper));
    font-size: 0.78rem;
    line-height: 1.5;
    text-decoration: none;
  }
  .story-navigation a:first-child { flex: 1.6; }
  .story-navigation a::before { position: absolute; top: 5px; left: calc(50% - 0.5px); width: 1px; height: 9px; background: currentColor; content: ""; transition: transform 180ms ease; }
  .story-navigation a.current { color: var(--ink); font-weight: 600; }
  .story-navigation a.current::before { width: 2px; left: calc(50% - 1px); transform: scaleY(1.55); }
  .story-navigation a:hover { color: var(--ink); opacity: 1; }
  .story-navigation a:hover::before { transform: scaleY(1.55); }

  .story-scene { position: relative; min-width: 0; }
  .guided .story-scene { flex: 1; min-height: 0; }
  .framework-visual { margin-inline: auto; }
  .guided .framework-visual { position: absolute; margin: 0; transform: translateY(-50%); }
  .scroll-cue {
    position: absolute;
    inset: 0 0 auto;
    margin: 0;
    color: var(--ink);
    text-align: center;
    font-family: var(--body);
    font-size: clamp(1rem, 1.5vw, 1.15rem);
    font-weight: 500;
    line-height: 1.5;
    text-wrap: balance;
    pointer-events: none;
  }
  .scroll-cue span { display: inline-block; margin-left: 12px; font-size: 1.2em; }

  .story-copy { margin-top: 28px; }
  .guided .story-copy { position: absolute; right: 0; width: 41%; margin-top: 0; }
  .guided.narrow .story-copy { width: 100%; }
  .story-strand { display: flex; flex-direction: column; align-items: flex-start; padding-block: 30px; border-top: 1px solid var(--line); scroll-margin-top: 84px; }
  .guided .story-strand { position: absolute; inset: 0 0 auto; padding: 0; border: 0; }
  .story-hidden { visibility: hidden; pointer-events: none; }

  .story-strand .strand-number {
    margin: 0 0 14px;
    color: color-mix(in srgb, var(--ink) 62%, var(--paper));
    font-family: var(--mono);
    font-size: 0.88rem;
    font-weight: 400;
    letter-spacing: 0.04em;
  }
  .story-strand .strand-title {
    max-width: 26ch;
    margin: 0;
    color: var(--ink);
    font-family: var(--display);
    font-size: clamp(1.8rem, 3.2vw, 2.8rem);
    font-weight: 500;
    line-height: 1.22;
    letter-spacing: -0.025em;
    text-wrap: balance;
  }
  .story-strand .strand-lead {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 17px 0 0;
    color: color-mix(in srgb, var(--ink) 72%, var(--paper));
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.5;
  }
  .strand-lead span { font-size: 0.82rem; color: color-mix(in srgb, var(--ink) 58%, var(--paper)); }
  .story-strand .strand-description { max-width: 70ch; margin: 20px 0 0; color: var(--ink); font-size: 1.2rem; font-weight: 400; line-height: 1.7; }
  .strand-open { display: inline-flex; gap: 12px; align-items: center; min-height: 44px; margin-top: 16px; padding: 8px 0; border: 0; background: transparent; color: inherit; font: inherit; font-size: 1rem; text-decoration: underline; text-underline-offset: 5px; cursor: pointer; }

  @media (max-width: 700px) {
    .strands-panel { padding-inline: 12px; padding-block: 24px; }
    .story-stage { gap: 18px; }
    .strands-title { font-size: clamp(1.9rem, 7vw, 2.9rem); }
    .leaflet-link { font-size: 0.8rem; }
    .story-strand .strand-title { font-size: 1.65rem; }
    .story-strand .strand-number { margin-bottom: 10px; }
    .story-strand .strand-lead { margin-top: 12px; }
    .story-strand .strand-description { margin-top: 14px; font-size: 1.05rem; line-height: 1.65; }
    .strand-open { margin-top: 10px; }
  }

  @media print {
    .story-track, .story-stage { height: auto !important; }
    .guided .story-stage { position: static; }
    .guided .story-scene { display: block; }
    .guided .framework-visual { position: static; width: 100% !important; transform: none; }
    .guided .story-copy { position: static; width: 100%; }
    .guided .story-strand { position: static; visibility: visible; opacity: 1 !important; transform: none !important; padding-block: 24px; }
    .scroll-cue, .story-navigation-row { display: none; }
  }
</style>
