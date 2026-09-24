<script>
  import FoundationDialog from '$lib/components/FoundationDialog.svelte';
  import { foundations } from '$lib/data/foundations.js';
  import { getResponsiveImage } from '$lib/media/images.js';
  import { createDetailSelection } from '$lib/navigation/detail-selection.svelte.js';

  const selection = createDetailSelection({
    parameter: 'publication',
    resolve: (id) => foundations.find((item) => item.id === id) ?? null,
  });
</script>

<section class="container foundations-panel section-box" aria-labelledby="foundations-title">
  <header class="foundations-heading">
    <h1 class="display" id="foundations-title">Foundations</h1>
    <p>Core past publications by the team members that inform the project.</p>
  </header>

  <div class="foundations-layout">
    <div class="foundations-grid">
      {#each foundations as item, index (item.id)}
        {@const cover = getResponsiveImage(item.cover)}
        <article class="publication">
          <div class="publication-cover">
            {#if item.cover}
              <img
                src={cover.src}
                srcset={cover.srcset}
                width={cover.width}
                height={cover.height}
                sizes="(max-width: 600px) 75vw, (max-width: 1150px) 36vw, 300px"
                alt=""
                loading={index < 2 ? 'eager' : 'lazy'}
                decoding="async"
              />
            {:else}
              <span class="cover-placeholder">Cover forthcoming</span>
            {/if}
          </div>
          <div class="publication-caption">
            <h2>
              <button
                class="publication-open"
                type="button"
                aria-haspopup="dialog"
                onclick={() => selection.open(item.id)}
              >
                {item.title}
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5" /></svg>
              </button>
            </h2>
            <p class="publication-author">{item.authors}</p>
            {#if item.year}<p class="publication-year">{item.year}</p>{/if}
          </div>
        </article>
      {/each}
    </div>
  </div>
</section>

{#if selection.value}
  {#key selection.value.id}
    <FoundationDialog publication={selection.value} onclose={() => selection.close()} />
  {/key}
{/if}

<style>
  .foundations-panel {
    display: flex;
    flex-direction: column;
    gap: clamp(32px, 4vw, 52px);
    padding-block: clamp(36px, 5vw, 64px);
    background: var(--page-bg);
    color: var(--ink);
    border-radius: 0;
  }

  .foundations-heading p {
    max-width: 54ch;
    margin-top: 18px;
    color: color-mix(in srgb, var(--ink) 72%, var(--paper));
    font-size: 1.05rem;
    font-weight: 400;
    line-height: 1.65;
  }

  .foundations-layout { container-type: inline-size; }

  .foundations-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: clamp(36px, 5cqi, 56px) clamp(24px, 4cqi, 42px);
  }

  .publication { position: relative; min-width: 0; }

  .publication-cover {
    display: flex;
    align-items: flex-end;
    justify-content: center;
    aspect-ratio: 4 / 5;
    padding: 0 0 24px;
    border-bottom: 1px solid color-mix(in srgb, var(--ink) 22%, transparent);
  }

  .publication-cover img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center bottom;
    transition: filter 180ms ease;
  }

  .publication:has(.publication-open:hover, .publication-open:focus-visible) .publication-cover img {
    filter: brightness(1.06);
  }

  .cover-placeholder {
    align-self: center;
    color: color-mix(in srgb, var(--ink) 62%, var(--paper));
    font-size: 0.9rem;
  }

  .publication-caption { padding-top: 20px; }
  .publication-caption h2 { margin: 0; font-size: inherit; }

  .publication-open {
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font-family: var(--body);
    font-size: clamp(1.1rem, 1.8cqi, 1.3rem);
    font-weight: 500;
    line-height: 1.35;
    letter-spacing: -0.015em;
    text-align: left;
    cursor: pointer;
  }

  .publication-open::after { content: ''; position: absolute; inset: 0; }
  .publication-open:focus-visible { outline: none; }
  .publication-open:focus-visible::after { outline: 2px solid var(--ink); outline-offset: 7px; }

  .publication-open svg {
    display: inline-block;
    width: 17px;
    height: 17px;
    margin-left: 4px;
    vertical-align: -2px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.1;
    transition: transform 160ms ease;
  }

  .publication-open:hover svg,
  .publication-open:focus-visible svg { transform: translateX(3px); }

  .publication-author {
    margin-top: 10px;
    color: color-mix(in srgb, var(--ink) 72%, var(--paper));
    font-size: 0.95rem;
    font-weight: 400;
    line-height: 1.55;
  }

  .publication-year {
    margin-top: 6px;
    color: color-mix(in srgb, var(--ink) 62%, var(--paper));
    font-size: 0.86rem;
    font-weight: 400;
  }

  @container (max-width: 850px) {
    .foundations-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }

  @container (max-width: 520px) {
    .foundations-grid { grid-template-columns: minmax(0, 1fr); gap: 38px; }
    .publication-cover { height: 300px; aspect-ratio: auto; padding-inline: 24px; }
    .publication-open { font-size: 1.2rem; }
  }

  @media (max-width: 900px) {
    .foundations-panel { padding-top: clamp(70px, 14vw, 120px); }
  }

  @media (prefers-reduced-motion: reduce) {
    .publication-cover img,
    .publication-open svg { transition: none; }
  }
</style>
