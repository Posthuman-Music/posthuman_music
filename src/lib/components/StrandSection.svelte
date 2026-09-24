<script>
  let {
    strand,
    selected = false,
    highlighted = false,
    onselect,
    onopen,
    onactivate,
    ondeactivate,
  } = $props();

  let pointerInside = false;
  let keyboardFocused = false;

  function pointerEnter(event) {
    if (event.pointerType === "touch") return;
    pointerInside = true;
    onactivate?.(strand.id);
  }

  function pointerLeave() {
    pointerInside = false;
    if (!keyboardFocused) ondeactivate?.(strand.id);
  }

  function focus(event) {
    keyboardFocused = event.currentTarget.matches(":focus-visible");
    if (keyboardFocused) onactivate?.(strand.id);
  }

  function blur() {
    keyboardFocused = false;
    if (!pointerInside) ondeactivate?.(strand.id);
  }

  function clearPreview() {
    pointerInside = false;
    keyboardFocused = false;
    ondeactivate?.(strand.id);
  }

  function select() {
    clearPreview();
    onselect?.(strand.id);
  }

  function open() {
    clearPreview();
    onopen?.(strand);
  }
</script>

<article
  class="strand-section"
  class:selected
  class:highlighted
  id={strand.slug}
  data-strand-id={strand.id}
  aria-labelledby={`${strand.slug}-title`}
>
  <h2 class="strand-title" id={`${strand.slug}-title`}>
    <button
      class="strand-select"
      type="button"
      aria-expanded={selected}
      aria-controls={`${strand.slug}-summary`}
      onclick={select}
      onpointerenter={pointerEnter}
      onpointerleave={pointerLeave}
      onpointerdown={(event) => {
        if (event.pointerType === "touch") clearPreview();
      }}
      onfocus={focus}
      onblur={blur}
    >
      <span class="strand-key">
        <svg class="layer-symbol" viewBox="0 0 24 24" aria-hidden="true">
          {#if strand.id === "01"}
            <path d="M12 2 3 22h18Z" />
          {:else if strand.id === "02"}
            <path d="M3 4 22 12 3 20Z" />
          {:else if strand.id === "03"}
            <path d="M21 4 2 12l19 8Z" />
          {:else}
            <g class="lab-petals">
              {#each [0, 90, 180, 270] as rotation}
                <path
                  d="M12 11.8C12.25 9.3 15.5 8.55 15.5 5.8C15.5 3.85 13.95 2.2 12 2.2C10.05 2.2 8.5 3.85 8.5 5.8C8.5 8.55 11.75 9.3 12 11.8Z"
                  transform={`rotate(${rotation} 12 12)`}
                />
              {/each}
            </g>
          {/if}
        </svg>
        <span>RS {Number(strand.id)}</span>
      </span>
      <span class="strand-name">{strand.title}</span>
      <svg class="strand-toggle" viewBox="0 0 20 20" aria-hidden="true">
        <path d="M4 10h12" />
        <path class="toggle-vertical" d="M10 4v12" />
      </svg>
    </button>
  </h2>

  <div
    class="strand-summary"
    id={`${strand.slug}-summary`}
    role="region"
    aria-labelledby={`${strand.slug}-title`}
    hidden={!selected}
  >
    <p class="strand-lead">
      <span class="lead-label">{strand.leadLabel ?? "Lead researcher"}</span>
      <span>{strand.lead}</span>
    </p>
    <p class="strand-description">{strand.description}</p>
    <button class="strand-open" type="button" aria-haspopup="dialog" onclick={open}>
      Read full strand <span aria-hidden="true">↗</span>
    </button>
  </div>
</article>

<style>
  .strand-section {
    --key-width: 76px;
    --row-gap: clamp(16px, 2.5vw, 28px);
    border-bottom: 1px solid color-mix(in srgb, var(--ink) 18%, transparent);
    color: var(--ink);
  }

  .strand-title {
    margin: 0;
    font-family: var(--display);
    font-size: clamp(1.2rem, 2vw, 1.55rem);
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.025em;
    text-transform: none;
  }

  .strand-select {
    display: grid;
    grid-template-columns: var(--key-width) minmax(0, 1fr) 20px;
    align-items: center;
    gap: var(--row-gap);
    width: 100%;
    min-height: 88px;
    padding: 22px 0;
    border: 0;
    border-radius: 0;
    color: inherit;
    background: transparent;
    font: inherit;
    letter-spacing: inherit;
    text-align: left;
    cursor: pointer;
  }

  .strand-select:focus-visible,
  .strand-open:focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: 4px;
  }

  .strand-key {
    display: flex;
    align-items: center;
    gap: 9px;
    color: color-mix(in srgb, var(--ink) 62%, var(--page-bg));
    font-family: var(--mono);
    font-size: 0.75rem;
    font-weight: 400;
    letter-spacing: 0;
    white-space: nowrap;
    transition: color 160ms ease;
  }

  .layer-symbol {
    flex: 0 0 22px;
    width: 22px;
    height: 22px;
    fill: color-mix(in srgb, currentColor 12%, transparent);
    stroke: currentColor;
    stroke-width: 1;
  }

  .lab-petals {
    stroke-dasharray: 2 1.8;
  }

  .strand-name {
    min-width: 0;
    overflow-wrap: break-word;
    text-wrap: balance;
  }

  .strand-toggle {
    width: 20px;
    height: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.1;
  }

  .toggle-vertical {
    transform-origin: 10px 10px;
    transition: transform 160ms ease, opacity 160ms ease;
  }

  .selected .toggle-vertical {
    transform: rotate(90deg);
    opacity: 0;
  }

  .selected .strand-key,
  .highlighted .strand-key {
    color: var(--ink);
  }

  .strand-summary {
    margin-left: calc(var(--key-width) + var(--row-gap));
    padding: 0 0 25px;
  }

  .strand-summary[hidden] {
    display: none;
  }

  .strand-lead {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 12px;
    margin: 0 0 16px;
    color: color-mix(in srgb, var(--ink) 75%, var(--page-bg));
    font-family: var(--body);
    font-size: 0.87rem;
    font-weight: 400;
    line-height: 1.6;
    letter-spacing: 0;
    text-transform: none;
  }

  .lead-label {
    color: color-mix(in srgb, var(--ink) 58%, var(--page-bg));
  }

  .strand-description {
    max-width: 74ch;
    margin: 0;
    color: var(--ink);
    font-family: var(--body);
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.75;
    letter-spacing: 0;
  }

  .strand-open {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    min-height: 44px;
    margin-top: 14px;
    padding: 8px 0;
    border: 0;
    border-radius: 0;
    color: inherit;
    background: transparent;
    font: inherit;
    font-size: 0.9rem;
    text-align: left;
    text-decoration: underline;
    text-decoration-color: color-mix(in srgb, var(--ink) 32%, transparent);
    text-underline-offset: 5px;
    cursor: pointer;
  }

  .strand-open:hover {
    text-decoration-color: currentColor;
  }

  @media (max-width: 700px) {
    .strand-section {
      --key-width: 36px;
      --row-gap: 12px;
    }

    .strand-title {
      font-size: 1.2rem;
    }

    .strand-select {
      min-height: 84px;
      padding-block: 20px;
      grid-template-columns: var(--key-width) minmax(0, 1fr) 18px;
    }

    .strand-key {
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
      font-size: 0.69rem;
    }

    .layer-symbol {
      flex-basis: 18px;
      width: 18px;
      height: 18px;
    }

    .strand-toggle {
      width: 18px;
      height: 18px;
    }

    .strand-summary {
      padding-bottom: 22px;
    }

    .strand-description {
      font-size: 0.96rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .strand-key,
    .toggle-vertical {
      transition: none;
    }
  }
</style>
