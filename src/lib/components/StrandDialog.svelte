<script>
  import { onMount } from "svelte";

  let { strand, content, onclose } = $props();
  let dialog;
  let closing = false;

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
  class="strand-dialog"
  aria-labelledby={`strand-dialog-title-${strand.id}`}
>
  <header class="reading-toolbar">
    <button class="back-link" type="button" onclick={requestClose}>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M16 10H4m5-5-5 5 5 5" />
      </svg>
      <span>Back to Research Strands</span>
    </button>
  </header>

  <div
    class="reading-scroll"
    role="region"
    aria-label={`Research Strand ${strand.id} details`}
    tabindex="0"
  >
    <article class="reading-content">
      <header class="reading-heading">
        <p class="strand-number">Research Strand {strand.id}</p>
        <h2 id={`strand-dialog-title-${strand.id}`}>{strand.title}</h2>
        <p class="strand-lead">
          <span class="lead-label">{strand.leadLabel ?? "Lead researcher"}</span>
          <span>{strand.lead}</span>
        </p>
      </header>

      {#if content}
        <div class="research-prose">
          {#each content.paragraphs as paragraph}
            <p>{paragraph}</p>
          {/each}
        </div>

        <section class="research-questions" aria-labelledby={`strand-questions-title-${strand.id}`}>
          <h3 id={`strand-questions-title-${strand.id}`}>{content.questionsTitle}</h3>
          <ol>
            {#each content.questions as question, index}
              <li>
                <span class="question-number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{question}</span>
              </li>
            {/each}
          </ol>
        </section>
      {/if}
    </article>
  </div>
</dialog>

<style>
  .strand-dialog {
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

  .strand-dialog[open] {
    display: flex;
    flex-direction: column;
  }

  .strand-dialog::backdrop {
    background: var(--backdrop, rgba(13, 13, 12, 0.88));
  }

  .reading-toolbar {
    flex: 0 0 auto;
    padding: 14px clamp(22px, 4vw, 44px);
    border-bottom: 1px solid var(--reading-rule);
    background: var(--panel-bg);
  }

  .back-link {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 36px;
    padding: 4px 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: 0.88rem;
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
    padding: clamp(32px, 5vw, 60px) clamp(24px, 6vw, 68px) clamp(36px, 6vw, 72px);
    font-size: 1.08rem;
  }

  .strand-number {
    margin: 0 0 18px;
    color: var(--ink-faint);
    font-size: 0.77rem;
    font-weight: 400;
    letter-spacing: 0.06em;
  }

  .reading-heading h2 {
    max-width: 22ch;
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

  .strand-lead {
    display: grid;
    gap: 3px;
    margin-top: 25px;
    color: var(--ink-muted);
    font-size: 0.9rem;
    font-weight: 400;
    line-height: 1.6;
  }

  .lead-label {
    color: var(--ink-faint);
    font-size: 0.76rem;
  }

  .research-prose {
    margin-top: clamp(30px, 5vw, 44px);
  }

  .research-prose p {
    color: var(--ink-soft);
    font-size: inherit;
    font-weight: 400;
    line-height: 1.78;
    letter-spacing: 0;
    overflow-wrap: break-word;
  }

  .research-prose p + p {
    margin-top: 1.3em;
  }

  .research-questions {
    margin-top: clamp(36px, 6vw, 56px);
  }

  .research-questions h3 {
    margin: 0 0 20px;
    font-size: 1.15rem;
    font-weight: 500;
    line-height: 1.35;
    letter-spacing: -0.015em;
  }

  .research-questions ol {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .research-questions li {
    display: grid;
    grid-template-columns: 26px minmax(0, 1fr);
    gap: 18px;
    padding: 20px 0;
    border-top: 1px solid var(--reading-rule);
    color: var(--ink-soft);
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.7;
    letter-spacing: 0;
  }

  .question-number {
    padding-top: 3px;
    color: var(--ink-faint);
    font-size: 0.73rem;
    font-variant-numeric: tabular-nums;
  }

  @media (max-width: 600px) {
    .strand-dialog {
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

    .research-questions li {
      grid-template-columns: 22px minmax(0, 1fr);
      gap: 12px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .back-link span {
      transition: none;
    }
  }
</style>
