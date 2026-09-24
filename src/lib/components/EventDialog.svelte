<script>
  import { onMount } from "svelte";
  import EventCard from "$lib/components/EventCard.svelte";
  import ShareLink from "$lib/components/ShareLink.svelte";

  let { entries, onclose } = $props();
  let dialog = $state();
  let closing = false;

  const dialogLabel = $derived(
    entries.length === 1 ? entries[0].event.title : `${entries.length} events`,
  );

  const requestClose = () => {
    if (closing) return;
    closing = true;
    onclose();
  };

  onMount(() => {
    const previousFocus = document.activeElement;
    const scrollSurfaces = [document.documentElement, document.body].map((element) => ({
      element,
      overflow: ["overflow-x", "overflow-y"].map((property) => ({
        property,
        value: element.style.getPropertyValue(property),
        priority: element.style.getPropertyPriority(property),
      })),
    }));

    for (const { element } of scrollSurfaces) {
      element.style.setProperty("overflow", "hidden");
    }

    const isBackdrop = (event) => {
      if (event.target !== dialog) return false;
      const bounds = dialog.getBoundingClientRect();
      return (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      );
    };

    let pointerStartedOutside = false;
    const handlePointerDown = (event) => {
      pointerStartedOutside = isBackdrop(event);
    };
    const handleClick = (event) => {
      if (pointerStartedOutside && isBackdrop(event)) requestClose();
      pointerStartedOutside = false;
    };
    const handleCancel = (event) => {
      event.preventDefault();
      requestClose();
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("click", handleClick);
    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("close", requestClose);
    dialog.showModal();

    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("click", handleClick);
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("close", requestClose);
      if (dialog.open) dialog.close();

      for (const { element, overflow } of scrollSurfaces) {
        element.style.removeProperty("overflow");
        for (const { property, value, priority } of overflow) {
          if (value) element.style.setProperty(property, value, priority);
        }
      }

      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  });
</script>

<dialog bind:this={dialog} class="event-dialog" aria-label={dialogLabel}>
  <header class="reading-toolbar">
    <button class="back-link" type="button" onclick={requestClose}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M16 10H4m5-5-5 5 5 5" />
      </svg>
      <span>Back to Events</span>
    </button>
    <ShareLink />
  </header>

  <!-- The reading region remains keyboard-scrollable even without an external event link. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="reading-scroll" role="region" aria-label="Event details" tabindex="0">
    <div class="reading-content">
      {#if entries.length > 1}
        <h2 class="group-heading">{entries.length} events</h2>
      {/if}
      {#each entries as entry (entry.key)}
        <div class="event-entry">
          <p class="event-date">
            {#if entry.datetime}
              <time datetime={entry.datetime}>{entry.event.date || entry.datetime}</time>
            {:else}
              {entry.event.date || "Date to be confirmed"}
            {/if}
          </p>
          {#if entries.length > 1}
            <ShareLink href={`/events?event=${encodeURIComponent(entry.event.id ?? entry.key)}`} label="Copy event link" />
          {/if}
          <EventCard event={entry.event} />
        </div>
      {/each}
    </div>
  </div>
</dialog>

<style>
  .event-dialog {
    --reading-rule: rgba(17, 17, 17, 0.17);
    position: fixed;
    inset: 0;
    width: min(900px, calc(100% - 48px));
    max-width: none;
    max-height: calc(100vh - 48px);
    max-height: calc(100dvh - 48px);
    margin: auto;
    padding: 0;
    overflow: hidden;
    border: 1px solid var(--reading-rule);
    border-radius: 0;
    background: var(--paper, #fdfdfd);
    color: var(--ink, #111);
    font-family: var(--body, "Satoshi", sans-serif);
    box-shadow: none;
  }

  .event-dialog[open] {
    display: flex;
    flex-direction: column;
  }

  .event-dialog::backdrop { background: rgba(253, 253, 253, 0.92); }

  .reading-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px 24px;
    flex: 0 0 auto;
    padding: 14px clamp(22px, 4vw, 44px);
    border-bottom: 1px solid var(--reading-rule);
    background: var(--paper, #fdfdfd);
  }

  .back-link {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding: 4px 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: var(--text-meta);
    text-align: left;
    cursor: pointer;
  }

  .back-link span {
    text-decoration: underline;
    text-decoration-color: transparent;
    text-underline-offset: 5px;
    transition: text-decoration-color 160ms ease;
  }

  .back-link:hover span,
  .back-link:focus-visible span { text-decoration-color: currentColor; }

  .back-link svg {
    flex: 0 0 auto;
    width: 19px;
    height: 19px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.15;
  }

  .back-link:focus-visible { outline: 2px solid var(--ink); outline-offset: 5px; }

  .reading-scroll {
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-gutter: stable;
    -webkit-overflow-scrolling: touch;
  }

  .reading-scroll:focus-visible { outline: 2px solid var(--ink); outline-offset: -3px; }

  .reading-content {
    max-width: 780px;
    margin-inline: auto;
    padding: clamp(28px, 5vw, 44px) clamp(24px, 6vw, 60px) clamp(36px, 6vw, 60px);
  }

  .group-heading {
    margin: 0 0 32px;
    font-family: var(--display);
    font-size: 1.8rem;
    font-weight: 500;
    letter-spacing: -0.025em;
  }

  .event-entry + .event-entry {
    margin-top: 40px;
    padding-top: 36px;
    border-top: 1px solid var(--reading-rule);
  }

  .event-date {
    margin: 0 0 20px;
    font-family: var(--mono);
    font-size: var(--text-meta);
    line-height: 1.7;
    color: color-mix(in srgb, var(--ink) 68%, var(--paper));
  }

  @media (max-width: 600px) {
    .event-dialog {
      width: calc(100% - 20px);
      max-height: calc(100vh - 20px);
      max-height: calc(100dvh - 20px);
    }

    .reading-toolbar { padding: 10px 20px; }
    .reading-content { padding: 26px 22px 36px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .back-link span { transition: none; }
  }
</style>
