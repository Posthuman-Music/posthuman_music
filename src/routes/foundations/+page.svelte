<script>
  import PageEyebrow from "$lib/components/PageEyebrow.svelte";
  import FoundationDialog from '$lib/components/FoundationDialog.svelte';
  import { foundations } from '$lib/data/foundations.js';
  import { getResponsiveImage } from '$lib/media/images.js';
  import { createDetailSelection } from '$lib/navigation/detail-selection.svelte.js';

  // columns mirrors the canvas tweak: 2, 3 or 4 covers per row at 1280px.
  let { columns = 3 } = $props();
  const coverMin = { 2: 420, 3: 300, 4: 230 };

  const selection = createDetailSelection({
    parameter: 'publication',
    resolve: (id) => foundations.find((item) => item.id === id) ?? null,
  });
</script>

<section class="container foundations-panel section-box" aria-labelledby="foundations-title">
  <header class="foundations-heading">
    <hgroup class="page-head">
      <PageEyebrow />
      <h1 class="display" id="foundations-title">Foundations</h1>
    </hgroup>
    <p>Core past publications by the team members that inform the project.</p>
  </header>

  <div class="foundations-grid" style:--cover-min={`${coverMin[columns] ?? 300}px`}>
    {#each foundations as item, index (item.id)}
      {@const cover = getResponsiveImage(item.cover)}
      {@const meta = [item.year, item.type].filter(Boolean).join(" · ")}
      <article class="publication">
        <div class="publication-cover">
          {#if item.cover}
            <img
              src={cover.src}
              srcset={cover.srcset}
              width={cover.width}
              height={cover.height}
              sizes="(max-width: 600px) 90vw, (max-width: 1150px) 45vw, 380px"
              alt=""
              loading={index < 3 ? 'eager' : 'lazy'}
              decoding="async"
            />
          {:else}
            <span class="cover-placeholder">Cover forthcoming</span>
          {/if}
        </div>
        {#if meta}<p class="publication-meta">{meta}</p>{/if}
        <h2 class="publication-title">
          <button
            class="publication-open"
            type="button"
            aria-haspopup="dialog"
            onclick={() => selection.open(item.id)}
          >{item.title}</button>
        </h2>
        <p class="publication-author">{item.authors}</p>
        {#if item.coverLine}<p class="publication-line">{item.coverLine}</p>{/if}
      </article>
    {/each}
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
    gap: 56px;
    padding-block: 110px 96px;
    background: var(--page-bg);
    color: var(--ink);
  }

  .foundations-heading {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .foundations-heading .display { margin: 0; }

  .foundations-heading > p {
    max-width: 640px;
    margin: 0;
    font-size: 18px;
    font-weight: 400;
    line-height: 1.65;
    color: var(--ink-muted);
  }

  .foundations-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(var(--cover-min, 300px), 1fr));
    gap: 56px 32px;
  }

  .publication {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
  }

  .publication-cover {
    display: grid;
    place-items: center;
    aspect-ratio: 2 / 3;
    overflow: hidden;
    background: var(--panel-bg);
    box-shadow: 0 0 0 1px var(--rule-footer);
  }

  .publication-cover img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: filter 180ms ease;
  }

  .publication:has(.publication-open:hover, .publication-open:focus-visible) .publication-cover img {
    filter: brightness(1.08);
  }

  .cover-placeholder {
    color: var(--ink-faint);
    font-size: 13px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }

  .publication-meta {
    margin: 6px 0 0;
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--accent);
  }

  .publication-title {
    margin: 0;
    font-family: var(--body);
    font-size: 21px;
    font-weight: 400;
    line-height: 1.3;
    color: var(--ink-strong);
  }

  .publication-open {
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
    text-underline-offset: 5px;
    transition: text-decoration-color 0.2s ease;
  }

  .publication-open:hover,
  .publication-open:focus-visible {
    text-decoration-color: var(--accent);
  }

  /* The whole card opens the publication. */
  .publication-open::after {
    position: absolute;
    inset: 0;
    content: "";
  }

  .publication-open:focus-visible {
    outline: none;
  }

  .publication-open:focus-visible::after {
    outline: 2px solid var(--accent);
    outline-offset: 5px;
  }

  .publication-author {
    margin: 0;
    font-size: 14px;
    color: var(--ink-faint);
  }

  .publication-line {
    margin: 0;
    font-size: 15px;
    font-weight: 400;
    line-height: 1.6;
    color: var(--ink-muted);
  }

  @media (max-width: 900px) {
    .foundations-panel {
      gap: 40px;
      padding-block: 56px 72px;
    }

    .foundations-grid {
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
      gap: 44px 20px;
    }
  }
</style>
