<script>
  import PageEyebrow from "$lib/components/PageEyebrow.svelte";
  import EventDialog from "$lib/components/EventDialog.svelte";
  import { events } from "$lib/data/events.js";
  import { prepareTimeline, splitByDate } from "$lib/events/timeline.js";
  import { resolveEventImage } from "$lib/events/images.js";
  import { createDetailSelection } from "$lib/navigation/detail-selection.svelte.js";
  import { getResponsiveImage } from "$lib/media/images.js";

  // showImages / monochrome mirror the canvas tweaks for the past rows.
  let { headingLevel = 1, showImages = true, monochrome = false } = $props();
  const timeline = prepareTimeline(events);
  const { upcoming, past } = splitByDate(timeline);
  const instanceId = $props.id();
  const headingId = `${instanceId}-events-heading`;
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

  const displayDate = (entry) => entry.event.date || entry.datetime || "Date to be confirmed";
</script>

{#snippet eventRow(entry)}
  {@const image = entry.event.image && getResponsiveImage(resolveEventImage(entry.event.image), 640)}
  <article class="event-row" aria-labelledby={`${entry.key}-title`}>
    <p class="event-date">
      {#if entry.datetime}
        <time datetime={entry.datetime}>{displayDate(entry)}</time>
      {:else}
        {displayDate(entry)}
      {/if}
    </p>
    <div class="event-text">
      {#if entry.event.type}
        <p class="event-type">{entry.event.type}</p>
      {/if}
      <svelte:element this={`h${headingLevel + 2}`} class="event-title" id={`${entry.key}-title`}>
        <button
          class="event-open"
          type="button"
          aria-haspopup="dialog"
          aria-label={`${entry.event.title}. Open event details.`}
          onclick={() => selection.open(entry.event.id ?? entry.key)}
        >{entry.event.title}</button>
      </svelte:element>
      {#if entry.event.location}
        <p class="event-location">{entry.event.location}</p>
      {/if}
      {#if entry.event.summary}
        <p class="event-summary">{entry.event.summary}</p>
      {/if}
    </div>
    {#if showImages && image}
      <img
        class="event-image"
        class:monochrome
        src={image.src}
        srcset={image.srcset}
        sizes="(max-width: 900px) 100vw, 320px"
        width={image.width}
        height={image.height}
        alt=""
        loading="lazy"
        decoding="async"
      />
    {/if}
  </article>
{/snippet}

<section class="container events-panel section-box" aria-labelledby={headingId}>
  <hgroup class="page-head">
    <PageEyebrow />
    <svelte:element this={`h${headingLevel}`} class="display events-title" id={headingId}>Events</svelte:element>
  </hgroup>

  <section class="events-upcoming" aria-labelledby={`${instanceId}-upcoming`}>
    <svelte:element this={`h${headingLevel + 1}`} class="events-label" id={`${instanceId}-upcoming`}>Upcoming</svelte:element>
    {#if upcoming.length}
      <div class="event-list">
        {#each upcoming as entry (entry.key)}
          {@render eventRow(entry)}
        {/each}
      </div>
    {:else}
      <p class="events-empty">No upcoming events announced yet.</p>
    {/if}
  </section>

  {#if past.length}
    <section class="events-past" aria-labelledby={`${instanceId}-past`}>
      <svelte:element this={`h${headingLevel + 1}`} class="events-label" id={`${instanceId}-past`}>Past</svelte:element>
      <div class="event-list">
        {#each past as entry (entry.key)}
          {@render eventRow(entry)}
        {/each}
      </div>
    </section>
  {/if}
</section>

{#if selection.value}
  {#key selection.value.map((entry) => entry.key).join(",")}
    <EventDialog entries={selection.value} onclose={selection.close} />
  {/key}
{/if}

<style>
  .events-panel {
    display: flex;
    flex-direction: column;
    gap: 56px;
    padding-block: 110px 96px;
    background: var(--page-bg);
    color: var(--ink);
  }

  .events-title { margin: 0; color: var(--ink); }

  .events-upcoming {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 24px 0;
    border-top: 1px solid var(--rule);
  }

  .events-past {
    display: flex;
    flex-direction: column;
  }

  .events-label {
    margin: 0;
    font-family: var(--body);
    font-size: 13px;
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--ink-faint);
  }

  .events-past .events-label {
    margin-bottom: 8px;
  }

  .events-empty {
    margin: 0;
    font-size: 18px;
    color: var(--ink-muted);
  }

  .event-row {
    display: flex;
    flex-wrap: wrap;
    gap: 24px 40px;
    padding: 32px 0 40px;
    border-top: 1px solid var(--rule);
  }

  .events-upcoming .event-row:first-child {
    border-top: 0;
    padding-top: 8px;
  }

  .event-date {
    flex: 0 0 170px;
    margin: 0;
    font-size: 30px;
    font-weight: 300;
    line-height: 1.1;
    color: var(--ink-strong);
  }

  .event-text {
    display: flex;
    flex: 1 1 380px;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }

  .event-type {
    margin: 0;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--accent);
  }

  .event-title {
    margin: 0;
    font-family: var(--body);
    font-size: 28px;
    font-weight: 400;
    line-height: 1.25;
    color: var(--ink-strong);
  }

  .event-open {
    padding: 0;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
    text-decoration: underline;
    text-decoration-color: transparent;
    text-decoration-thickness: 1px;
    text-underline-offset: 6px;
    transition: text-decoration-color 0.2s ease;
  }

  .event-open:hover,
  .event-open:focus-visible {
    text-decoration-color: var(--accent);
  }

  .event-location {
    margin: 0;
    font-size: 14px;
    color: var(--ink-faint);
  }

  .event-summary {
    max-width: 560px;
    margin: 4px 0 0;
    font-size: 16px;
    font-weight: 400;
    line-height: 1.65;
    color: var(--ink-muted);
  }

  .event-image {
    flex: 0 1 320px;
    width: 320px;
    min-width: 0;
    height: auto;
    aspect-ratio: 16 / 10;
    object-fit: cover;
    background: var(--panel-bg);
  }

  .event-image.monochrome {
    filter: var(--portrait-filter, grayscale(1) contrast(1.06));
  }

  @media (max-width: 900px) {
    .events-panel {
      gap: 40px;
      padding-block: 56px 72px;
    }

    .event-date {
      flex-basis: 100%;
      font-size: 24px;
    }

    .event-title { font-size: 22px; }

    .event-image {
      flex-basis: 100%;
      width: 100%;
    }
  }
</style>
