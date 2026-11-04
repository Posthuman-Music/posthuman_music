<script>
  import { onMount } from "svelte";
  import ShareLink from "$lib/components/ShareLink.svelte";
  import { getResponsiveImage } from "$lib/media/images.js";

  let { person, onclose, backLabel = "Back to Team" } = $props();
  let dialog = $state();
  let closing = false;

  const displayName = $derived(person.displayName ?? person.name);
  const displayRole = $derived(person.displayRole ?? person.role);
  const displayPhoto = $derived(person.displayPhoto ?? person.photo);
  const portraitImage = $derived(getResponsiveImage(displayPhoto));
  const photoPosition = $derived(
    person.displayPhotoPosition ?? person.photoPosition ?? "center",
  );
  const paragraphs = $derived(
    person.bioParagraphs ??
      (person.displayBio ?? person.bio ?? "").split(/\n\s*\n/).filter(Boolean),
  );
  const focus = $derived(person.displayFocus ?? person.focus ?? []);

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

<dialog
  bind:this={dialog}
  class="team-profile-dialog"
  aria-labelledby={`team-profile-title-${person.id}`}
>
  <header class="reading-toolbar">
    <button class="back-link" type="button" onclick={requestClose}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M16 10H4m5-5-5 5 5 5" />
      </svg>
      <span>{backLabel}</span>
    </button>
    <ShareLink />
  </header>

  <!-- Keyboard users need to focus this scroll container to read long biographies. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div
    class="reading-scroll"
    role="region"
    aria-label={`Biography of ${displayName}`}
    tabindex="0"
  >
    <article class="reading-content">
      <header class="profile-heading" class:without-photo={!displayPhoto}>
        {#if displayPhoto}
          <figure class="portrait-block">
            <img
              src={portraitImage.src}
              srcset={portraitImage.srcset}
              sizes="(max-width: 600px) 65vw, 190px"
              width={portraitImage.width}
              height={portraitImage.height}
              decoding="async"
              alt={displayName}
              style:object-position={photoPosition}
              class="portrait"
            />
            {#if person.photoCredit}
              <figcaption>{person.photoCredit}</figcaption>
            {/if}
          </figure>
        {/if}

        <div class="profile-identity">
          <h2 id={`team-profile-title-${person.id}`}>{displayName}</h2>
          <p class="profile-role">{displayRole}</p>
          {#if person.researchSummary}
            <p class="profile-research">{person.researchSummary}</p>
          {/if}
          {#if focus.length}
            <p class="profile-focus">{focus.join(" · ")}</p>
          {/if}
          {#if person.website?.href}
            <a
              class="person-link"
              href={person.website.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {person.website.label ?? "Website"}
              <span aria-hidden="true">↗</span>
            </a>
          {/if}
        </div>
      </header>

      <div class="biography">
        {#each paragraphs as paragraph}
          <p>{@html paragraph}</p>
        {/each}
      </div>
    </article>
  </div>
</dialog>

<style>
  .team-profile-dialog {
    --reading-rule: var(--rule);
    position: fixed;
    inset: 0;
    width: min(960px, calc(100% - 48px));
    max-width: none;
    max-height: calc(100vh - 48px);
    max-height: calc(100dvh - 48px);
    margin: auto;
    padding: 0;
    overflow: hidden;
    border: 1px solid var(--reading-rule);
    border-radius: 0;
    background: var(--panel-bg);
    color: var(--ink);
    font-family: var(--body, "Satoshi", sans-serif);
    box-shadow: none;
  }

  .team-profile-dialog[open] {
    display: flex;
    flex-direction: column;
  }

  .team-profile-dialog::backdrop {
    background: var(--backdrop, rgba(13, 13, 12, 0.88));
  }

  .reading-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px 24px;
    flex: 0 0 auto;
    padding: 14px clamp(22px, 4vw, 44px);
    border-bottom: 1px solid var(--reading-rule);
    background: var(--panel-bg);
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
  .back-link:focus-visible span {
    text-decoration-color: currentColor;
  }

  .back-link svg {
    flex: 0 0 auto;
    width: 19px;
    height: 19px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.15;
  }

  .reading-scroll {
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-gutter: stable;
    -webkit-overflow-scrolling: touch;
  }

  .reading-scroll:focus-visible {
    outline-offset: -3px;
  }

  .reading-content {
    max-width: calc(65ch + 2 * clamp(24px, 6vw, 68px));
    margin-inline: auto;
    padding: clamp(32px, 5vw, 52px) clamp(24px, 6vw, 68px) clamp(36px, 6vw, 72px);
    font-size: 1.08rem;
  }

  .profile-heading {
    display: grid;
    grid-template-columns: 190px minmax(0, 1fr);
    gap: clamp(24px, 4vw, 42px);
    align-items: center;
  }

  .profile-heading.without-photo {
    grid-template-columns: minmax(0, 1fr);
  }

  .portrait-block {
    margin: 0;
  }

  .portrait {
    display: block;
    width: 100%;
    height: auto;
    aspect-ratio: 4 / 5;
    object-fit: cover;
  }

  .portrait-block figcaption {
    margin-top: 8px;
    color: var(--ink-faint);
    font-size: var(--text-small);
    font-weight: 400;
    line-height: 1.4;
  }

  .profile-identity {
    min-width: 0;
  }

  .profile-identity h2 {
    margin: 0;
    font-family: var(--body, "Satoshi", sans-serif);
    font-size: clamp(1.85rem, 4.4vw, 2.7rem);
    font-weight: 500;
    line-height: 1.15;
    letter-spacing: -0.025em;
    text-transform: none;
    overflow-wrap: break-word;
    text-wrap: balance;
  }

  .profile-role {
    margin-top: 12px;
    color: var(--ink-muted);
    font-size: 0.94rem;
    font-weight: 400;
    line-height: 1.5;
  }

  .profile-research {
    margin-top: 16px;
    max-width: 40ch;
    color: var(--ink-muted);
    font-size: 0.94rem;
    font-weight: 400;
    line-height: 1.6;
  }

  .profile-focus {
    margin-top: 22px;
    color: var(--ink-faint);
    font-size: 0.86rem;
    font-weight: 400;
    line-height: 1.65;
  }

  .person-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 32px;
    margin-top: 18px;
    border: 0;
    font-size: 0.87rem;
    text-decoration: underline;
    text-underline-offset: 4px;
    text-decoration-color: var(--accent);
    transition: text-decoration-color 160ms ease;
  }

  .person-link:hover {
    opacity: 1;
    text-decoration-color: currentColor;
  }

  .biography {
    margin-top: clamp(32px, 5vw, 48px);
    padding-top: clamp(28px, 4vw, 38px);
    border-top: 1px solid var(--reading-rule);
  }

  .biography p {
    margin: 0;
    color: var(--ink-soft);
    font-size: inherit;
    font-weight: 400;
    line-height: 1.78;
    letter-spacing: 0;
    overflow-wrap: break-word;
  }

  .biography p + p {
    margin-top: 1.3em;
  }

  @media (max-width: 600px) {
    .team-profile-dialog {
      width: 100%;
      height: 100vh;
      height: 100dvh;
      max-height: 100vh;
      max-height: 100dvh;
      border: 0;
    }

    .reading-toolbar {
      padding-top: max(10px, env(safe-area-inset-top));
      padding-bottom: 10px;
    }

    .back-link {
      min-height: 44px;
    }

    .reading-content {
      padding-bottom: max(36px, env(safe-area-inset-bottom));
    }

    .profile-heading {
      grid-template-columns: minmax(0, 1fr);
      gap: 24px;
    }

    .portrait-block {
      width: min(180px, 55vw);
    }

    .profile-focus {
      margin-top: 16px;
    }

    .person-link {
      min-height: 44px;
      margin-top: 10px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .back-link span,
    .person-link {
      transition: none;
    }
  }
</style>
