<script>
  import { onMount } from 'svelte';
  import ShareLink from '$lib/components/ShareLink.svelte';
  import { getResponsiveImage } from '$lib/media/images.js';

  let { publication, onclose } = $props();
  let dialog = $state();
  let closing = false;
  const cover = $derived(getResponsiveImage(publication.cover));
  const paragraphs = $derived((publication.summary ?? '').split(/\n\s*\n/).filter(Boolean));

  function requestClose() {
    if (closing) return;
    closing = true;
    onclose();
  }

  onMount(() => {
    const previousFocus = document.activeElement;
    const scrollSurfaces = [document.documentElement, document.body].map((element) => ({
      element,
      overflow: ['overflow-x', 'overflow-y'].map((property) => ({
        property,
        value: element.style.getPropertyValue(property),
        priority: element.style.getPropertyPriority(property),
      })),
    }));
    for (const { element } of scrollSurfaces) element.style.setProperty('overflow', 'hidden');

    function isBackdrop(event) {
      if (event.target !== dialog) return false;
      const bounds = dialog.getBoundingClientRect();
      return event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom;
    }
    let pointerStartedOutside = false;
    const pointerDown = (event) => { pointerStartedOutside = isBackdrop(event); };
    const click = (event) => {
      if (pointerStartedOutside && isBackdrop(event)) requestClose();
      pointerStartedOutside = false;
    };
    const cancel = (event) => { event.preventDefault(); requestClose(); };
    dialog.addEventListener('pointerdown', pointerDown);
    dialog.addEventListener('click', click);
    dialog.addEventListener('cancel', cancel);
    dialog.addEventListener('close', requestClose);
    dialog.showModal();

    return () => {
      dialog.removeEventListener('pointerdown', pointerDown);
      dialog.removeEventListener('click', click);
      dialog.removeEventListener('cancel', cancel);
      dialog.removeEventListener('close', requestClose);
      if (dialog.open) dialog.close();
      for (const { element, overflow } of scrollSurfaces) {
        element.style.removeProperty('overflow');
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

<dialog bind:this={dialog} class="foundation-dialog" aria-labelledby={`publication-title-${publication.id}`}>
  <header class="reading-toolbar">
    <button class="back-link" type="button" onclick={requestClose}>
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16 10H4m5-5-5 5 5 5" /></svg>
      <span>Back to Foundations</span>
    </button>
    <ShareLink />
  </header>

  <!-- Make long publication descriptions independently keyboard-scrollable. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <div class="reading-scroll" role="region" aria-label="Publication details" tabindex="0">
    <article class="reading-content">
      <header class="publication-heading" class:without-cover={!publication.cover}>
        {#if publication.cover}
          <img
            class="publication-cover"
            src={cover.src}
            srcset={cover.srcset}
            width={cover.width}
            height={cover.height}
            sizes="200px"
            alt={`Cover of ${publication.title}`}
            decoding="async"
          />
        {/if}
        <div class="publication-identity">
          <h2 id={`publication-title-${publication.id}`}>{publication.title}</h2>
          <p class="publication-author">{publication.authors}</p>
          {#if publication.year}<p class="publication-year">{publication.year}</p>{/if}
          {#if publication.links?.length}
            <div class="publication-links">
              {#each publication.links as link}
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}<span aria-hidden="true">↗</span>
                  <span class="sr-only"> (opens in a new tab)</span>
                </a>
              {/each}
            </div>
          {/if}
        </div>
      </header>

      <div class="publication-description">
        {#if publication.coverLine}<p class="publication-intro">{publication.coverLine}</p>{/if}
        {#each paragraphs as paragraph}<p>{paragraph}</p>{/each}
      </div>
    </article>
  </div>
</dialog>

<style>
  .foundation-dialog {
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
    font-family: var(--body);
    box-shadow: none;
  }

  .foundation-dialog[open] { display: flex; flex-direction: column; }
  .foundation-dialog::backdrop { background: var(--backdrop, rgba(13, 13, 12, 0.88)); }

  .reading-toolbar {
    flex: 0 0 auto;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 20px;
    padding: 12px clamp(22px, 4vw, 44px);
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
    font-size: 0.95rem;
    text-align: left;
    cursor: pointer;
  }

  .back-link span { text-decoration: underline; text-decoration-color: transparent; text-underline-offset: 5px; }
  .back-link:hover span,
  .back-link:focus-visible span { text-decoration-color: currentColor; }
  .back-link svg { width: 19px; height: 19px; flex: 0 0 auto; fill: none; stroke: currentColor; stroke-width: 1.15; }
  .reading-scroll { min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-gutter: stable; -webkit-overflow-scrolling: touch; }
  .reading-scroll:focus-visible { outline-offset: -3px; }

  .reading-content {
    max-width: calc(66ch + 2 * clamp(24px, 6vw, 64px));
    margin-inline: auto;
    padding: clamp(30px, 5vw, 48px) clamp(24px, 6vw, 64px) clamp(36px, 6vw, 68px);
    font-size: 1.08rem;
  }

  .publication-heading { display: grid; grid-template-columns: 180px minmax(0, 1fr); gap: clamp(26px, 4vw, 42px); align-items: center; }
  .publication-heading.without-cover { grid-template-columns: minmax(0, 1fr); }
  .publication-cover { display: block; width: 100%; height: auto; }
  .publication-identity { min-width: 0; }

  .publication-identity h2 {
    margin: 0;
    font-size: clamp(1.6rem, 3vw, 2.15rem);
    font-weight: 500;
    line-height: 1.2;
    letter-spacing: -0.025em;
    overflow-wrap: break-word;
    text-wrap: balance;
  }

  .publication-author { margin-top: 18px; color: var(--ink-muted); font-size: 1rem; font-weight: 400; line-height: 1.55; }
  .publication-year { margin-top: 8px; color: var(--ink-faint); font-size: 0.9rem; font-weight: 400; }
  .publication-links { display: flex; flex-wrap: wrap; gap: 12px 24px; margin-top: 18px; }
  .publication-links a { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; border: 0; font-size: 0.95rem; text-decoration: underline; text-underline-offset: 5px; }
  .publication-description { margin-top: clamp(30px, 5vw, 44px); padding-top: clamp(26px, 4vw, 36px); border-top: 1px solid var(--reading-rule); }
  .publication-description p { margin: 0; color: var(--ink-soft); font-size: inherit; font-weight: 400; line-height: 1.78; letter-spacing: 0; overflow-wrap: break-word; }
  .publication-description p + p { margin-top: 1.3em; }
  .publication-description .publication-intro { font-size: 1.14rem; color: var(--ink); }

  @media (max-width: 600px) {
    .foundation-dialog { width: 100%; height: 100vh; height: 100dvh; max-height: 100vh; max-height: 100dvh; border: 0; }
    .reading-toolbar { padding-top: max(8px, env(safe-area-inset-top)); padding-bottom: 8px; }
    .reading-content { padding-bottom: max(36px, env(safe-area-inset-bottom)); }
    .publication-heading { grid-template-columns: minmax(0, 1fr); gap: 26px; }
    .publication-cover { width: min(180px, 55vw); }
  }
</style>
