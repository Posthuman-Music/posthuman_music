<script>
  import { tick } from "svelte";
  import EventDialog from "$lib/components/EventDialog.svelte";
  import EventFutureScore from "$lib/components/EventFutureScore.svelte";
  import { events } from "$lib/data/events.js";
  import { prepareTimeline } from "$lib/events/timeline.js";
  import { layoutTimeline } from "$lib/events/overview.js";
  import { resolveEventImage } from "$lib/events/images.js";
  import { createDetailSelection } from "$lib/navigation/detail-selection.svelte.js";
  import { getResponsiveImage } from "$lib/media/images.js";

  let { headingLevel = 1 } = $props();
  const timeline = prepareTimeline(events);
  const instanceId = $props.id();
  const headingId = `${instanceId}-events-heading`;
  let surface;
  let width = $state(1000);
  const selection = createDetailSelection({
    parameter: "event",
    sectionId: "events",
    resolve: (ids) => {
      if (!ids) return null;
      const requested = new Set(ids.split(","));
      const entries = timeline.filter((entry) => requested.has(entry.event.id ?? entry.key));
      return entries.length ? entries : null;
    },
  });
  let hadSelection = false;
  const layoutWidth = $derived(Math.max(250, width || 1000));
  const overview = $derived(layoutTimeline(timeline, layoutWidth));

  const displayDate = (entry) => entry.event.date || entry.datetime || "Date to be confirmed";
  function dateLabel(entries) {
    const first = displayDate(entries[0]);
    const last = displayDate(entries[entries.length - 1]);
    return first === last ? first : `${first} – ${last}`;
  }

  $effect(() => {
    const hasSelection = !!selection.value;
    if (hadSelection && !hasSelection) {
      // A resize can replace the marker that originally opened the dialog.
      void tick().then(() => {
        if (document.activeElement === document.body) surface?.focus({ preventScroll: true });
      });
    }
    hadSelection = hasSelection;
  });
</script>

<section class="container events-panel section-box" aria-labelledby={headingId}>
  <header class="events-heading">
    <svelte:element this={`h${headingLevel}`} class="display events-title" id={headingId}>Events</svelte:element>
    <p class="events-hint">Select an event to explore</p>
  </header>

  <div class="events-layout">
    <div
      class="events-overview"
      bind:this={surface}
      bind:clientWidth={width}
      tabindex="-1"
      role="region"
      aria-label="Complete events timeline"
      style:--history-end={overview.historyEnd + "%"}
    >
      <div class="timeline-line" aria-hidden="true"></div>
      <div class="timeline-future" aria-hidden="true"><EventFutureScore /></div>

      <ol class="timeline-nodes" aria-label="Events in chronological order" role="list">
        {#each overview.nodes as node (node.key)}
          {@const showTitles = node.entries.length <= 3}
          {@const previewImage = node.entries.find((entry) => entry.event.image)?.event.image}
          {@const preview = getResponsiveImage(resolveEventImage(previewImage), 400)}
          <li
            class="timeline-node"
            class:above={node.side === "above"}
            class:below={node.side === "below"}
            class:grouped={node.entries.length > 1}
            style:left={node.x / layoutWidth * 100 + "%"}
            style:width={node.labelWidth / layoutWidth * 100 + "%"}
            data-event-count={node.entries.length}
          >
            <span class="event-connector" aria-hidden="true"></span>
            <span class="event-mark" aria-hidden="true"></span>
            <button
              class="event-trigger"
              type="button"
              aria-haspopup="dialog"
              aria-label={node.entries.length === 1
                ? `${displayDate(node.entries[0])}: ${node.entries[0].event.title}. Open event details.`
                : `${node.entries.length} events, ${dateLabel(node.entries)}.${showTitles ? " " + node.entries.map((entry) => entry.event.title).join(". ") + "." : ""} Open event details.`}
              onclick={() => selection.open(node.entries.map((entry) => entry.event.id ?? entry.key).join(","))}
            >
              <span class="event-date">
                {#if node.entries.length === 1 && node.entries[0].datetime}
                  <time datetime={node.entries[0].datetime}>{displayDate(node.entries[0])}</time>
                {:else}
                  {dateLabel(node.entries)}
                {/if}
              </span>
              <span class="event-label">
                {#if showTitles}
                  {#each node.entries as entry (entry.key)}
                    {@const thumbnail = getResponsiveImage(resolveEventImage(entry.event.image), 400)}
                    <span class="event-title">
                      {#if entry.event.image}
                        <img class="event-thumbnail" src={thumbnail.src} srcset={thumbnail.srcset} sizes="192px" alt="" width="192" height="144" loading="lazy" decoding="async" />
                      {/if}
                      {entry.event.title}
                    </span>
                  {/each}
                {:else}
                  <span class="event-title">
                    {#if previewImage}
                      <img class="event-thumbnail" src={preview.src} srcset={preview.srcset} sizes="192px" alt="" width="192" height="144" loading="lazy" decoding="async" />
                    {/if}
                    {node.entries.length} events
                  </span>
                {/if}
              </span>
            </button>
          </li>
        {/each}
      </ol>
    </div>
  </div>
</section>

{#if selection.value}
  {#key selection.value.map((entry) => entry.key).join(",")}
    <EventDialog entries={selection.value} onclose={selection.close} />
  {/key}
{/if}

<style>
  .events-panel {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: clamp(24px, 3vw, 40px);
    padding-block: clamp(36px, 5vw, 64px);
    background: var(--page-bg);
    color: var(--ink);
    border-radius: 0;
  }

  .events-heading { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 14px 24px; }
  .events-title { margin: 0; color: var(--ink); }
  .events-panel .events-hint { margin: 0; color: color-mix(in srgb, var(--ink) 64%, var(--paper)); font-size: var(--text-meta); line-height: 1.5; }
  .events-layout { min-width: 0; container-type: inline-size; }
  .events-overview { position: relative; width: 100%; min-width: 0; min-height: 340px; }
  .events-overview:focus-visible { outline: 1px solid var(--ink); outline-offset: 5px; }
  .timeline-line { position: absolute; left: 0; top: 50%; width: var(--history-end); height: 1px; transform: translateY(-50%); background: var(--ink); opacity: 0.5; pointer-events: none; }
  .timeline-future { position: absolute; top: calc(50% - 60px); left: var(--history-end); width: calc(100% - var(--history-end)); height: 120px; pointer-events: none; }
  /* Equal content-sized rows keep the line centered while full labels grow. */
  .timeline-nodes { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: 1fr 1fr; min-height: inherit; margin: 0; padding: 8px 0; list-style: none; }
  .timeline-node { position: relative; grid-column: 1; min-width: 0; transform: translateX(-50%); }
  .timeline-node.above { grid-row: 1; align-self: end; padding-bottom: 30px; }
  .timeline-node.below { grid-row: 2; align-self: start; padding-top: 30px; }
  .event-mark { position: absolute; left: calc(50% - 1px); width: 2px; height: 12px; background: var(--ink); opacity: 0.8; pointer-events: none; transition: transform 180ms ease; }
  .above .event-mark { bottom: -6px; }
  .below .event-mark { top: -6px; }
  .event-connector { position: absolute; left: calc(50% - 0.5px); width: 1px; height: 30px; background: var(--ink); opacity: 0.25; pointer-events: none; }
  .above .event-connector { bottom: 0; }
  .below .event-connector { top: 0; }

  .event-trigger {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
    min-height: 44px;
    padding: 8px 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: var(--ink);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .event-date { color: color-mix(in srgb, var(--ink) 65%, var(--paper)); font-family: var(--mono); font-size: var(--text-small); font-weight: 400; line-height: 1.4; overflow-wrap: anywhere; }
  .event-label { display: flex; flex-direction: column; gap: 12px; width: 100%; }
  .event-title { display: flow-root; min-width: 0; font-family: var(--display); font-size: clamp(0.85rem, 1.6cqi, 1.05rem); font-weight: 500; line-height: 1.35; letter-spacing: -0.015em; overflow-wrap: anywhere; }
  .event-thumbnail { float: left; width: clamp(64px, 18cqi, 192px); height: auto; aspect-ratio: 4 / 3; margin: 2px 10px 6px 0; object-fit: cover; }
  .event-trigger:hover .event-title { text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1px; }
  .event-trigger:focus-visible { outline: 2px solid var(--ink); outline-offset: 5px; }
  .timeline-node:has(.event-trigger:hover, .event-trigger:focus-visible) .event-mark { transform: scaleY(1.5); }
  .grouped .event-mark { width: 4px; left: calc(50% - 2px); }

  @container (max-width: 760px) {
    .event-thumbnail { float: none; width: min(100%, 160px); margin: 0 0 8px; }
  }

  @media (max-width: 700px) {
    .events-panel { gap: 20px; padding-inline: 12px; }
    .events-overview { min-height: 320px; }
    .events-panel .events-hint { font-size: 0.78rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    .event-mark { transition: none; }
  }
</style>
