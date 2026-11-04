<script>
  import PageEyebrow from "$lib/components/PageEyebrow.svelte";
  import { tick } from "svelte";
  import newsData from "$lib/data/news.json";
  import { formatNewsDate, newsDateOrder } from "$lib/content/dates.js";
  import { getResponsiveImage } from "$lib/media/images.js";

  let activeTag = $state("All");
  let pageIndex = $state(1);
  let newsList = $state();
  const perPage = 10;
  // Direction A hides the tag filters (and tag list) until there are enough
  // items for filtering to help.
  const FILTER_MIN_ITEMS = 10;

  const newsItems = $derived.by(() => newsData.items ?? newsData ?? []);

  const sortedItems = $derived.by(() => {
    return [...newsItems].sort(
      (a, b) => newsDateOrder(b.date) - newsDateOrder(a.date)
    );
  });

  const tags = $derived.by(() => {
    const set = new Set();
    for (const item of newsItems) {
      for (const tag of item.tags || []) set.add(tag);
    }
    return ["All", ...Array.from(set)];
  });

  const showFilters = $derived(newsItems.length > FILTER_MIN_ITEMS && tags.length > 1);

  const filteredItems = $derived.by(() => {
    if (activeTag === "All") return sortedItems;
    return sortedItems.filter((item) => (item.tags || []).includes(activeTag));
  });

  const totalPages = $derived.by(() =>
    Math.max(1, Math.ceil(filteredItems.length / perPage))
  );

  const pagedItems = $derived.by(() => {
    const start = (pageIndex - 1) * perPage;
    return filteredItems.slice(start, start + perPage);
  });

  async function changePage(requestedPage) {
    const nextPage = Math.max(1, Math.min(totalPages, requestedPage));
    if (nextPage === pageIndex) return;
    pageIndex = nextPage;
    await tick();
    const heading = newsList?.querySelector(".news-title");
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  const resolveImage = (image) => {
    if (!image) return "";
    const raw = typeof image === "string" ? image : image?.path || image?.url || "";
    if (!raw) return "";
    if (raw.startsWith("http")) return raw;
    let path = raw;
    if (path.startsWith("static/")) path = path.replace(/^static\//, "");
    if (path.startsWith("images/")) path = `/${path}`;
    if (!path.startsWith("/")) path = `/${path}`;
    if (path.startsWith("/images/news/")) return path;
    if (path.startsWith("/uploads/")) return path;
    return `/images/news/${path.replace(/^\/+/, "")}`;
  };


  $effect(() => {
    activeTag;
    pageIndex = 1;
  });

</script>

{#snippet newsCard(item, featured)}
  {@const imageSrc = resolveImage(item.image)}
  {@const image = getResponsiveImage(imageSrc, featured ? 1200 : 800)}
  {@const linkHref = typeof item.link === "string" ? item.link.trim() : ""}
  {@const linkLabel = typeof item.linkLabel === "string" && item.linkLabel.trim() ? item.linkLabel.trim() : "Event page"}
  {@const kind = item.tags?.[0]}
  <article class="news-card" class:featured class:without-image={!imageSrc}>
    {#if imageSrc}
      <div class="news-media">
        {#if linkHref}
          <a
            class="news-link-wrap"
            href={linkHref}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={`${linkLabel}: ${item.title} (opens in a new tab)`}
          >
            <img
              class="news-image"
              src={image.src}
              srcset={image.srcset}
              sizes={featured ? "(max-width: 900px) 100vw, 640px" : "(max-width: 900px) 100vw, 580px"}
              width={image.width}
              height={image.height}
              alt=""
              loading={featured ? "eager" : "lazy"}
              decoding="async"
            />
          </a>
        {:else}
          <img
            class="news-image"
            src={image.src}
            srcset={image.srcset}
            sizes={featured ? "(max-width: 900px) 100vw, 640px" : "(max-width: 900px) 100vw, 580px"}
            width={image.width}
            height={image.height}
            alt=""
            loading={featured ? "eager" : "lazy"}
            decoding="async"
          />
        {/if}
      </div>
    {/if}
    <div class="news-body">
      <p class="news-date">
        <time datetime={Number.isFinite(newsDateOrder(item.date)) ? item.date : undefined}>{formatNewsDate(item.date)}</time>{#if kind}<span class="news-kind">{` · ${kind}`}</span>{/if}
      </p>
      {#if linkHref}
        <h2 class="news-title" tabindex="-1">
          <a
            class="news-title-link"
            href={linkHref}
            target="_blank"
            rel="noreferrer noopener"
          >
            {item.title}
          </a>
        </h2>
      {:else}
        <h2 class="news-title" tabindex="-1">{item.title}</h2>
      {/if}
      <div class="news-text">
        {#each (item.text ?? "").split(/\n\s*\n/).filter((paragraph) => paragraph.trim()) as paragraph}
          <p>{paragraph}</p>
        {/each}
      </div>
      {#if showFilters && item.tags?.length}
        <div class="news-tags">
          {#each item.tags as tag}
            <span class="news-tag">{tag}</span>
          {/each}
        </div>
      {/if}
      {#if linkHref}
        <a
          class="news-cta"
          href={linkHref}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={`${linkLabel}: ${item.title} (opens in a new tab)`}
        >
          {linkLabel}<span aria-hidden="true"> ↗</span>
        </a>
      {/if}
    </div>
  </article>
{/snippet}

<section class="container news-panel section-box">
  <hgroup class="page-head">
    <PageEyebrow />
    <h1 class="display">News</h1>
  </hgroup>
  <p class="sr-only" role="status" aria-atomic="true">
    {filteredItems.length} news {filteredItems.length === 1 ? "item" : "items"}{activeTag === "All" ? "" : ` tagged ${activeTag}`}.
    Page {pageIndex} of {totalPages}.
  </p>

  {#if showFilters}
    <div class="news-filters" role="group" aria-label="Filter news by topic">
      {#each tags as tag}
        <button
          type="button"
          class="news-filter"
          class:active={activeTag === tag}
          aria-pressed={activeTag === tag}
          onclick={() => (activeTag = tag)}
        >
          {tag}
        </button>
      {/each}
    </div>
  {/if}

  {#if filteredItems.length === 0}
    <p class="news-empty">No news items yet.</p>
  {:else}
    <!-- The latest item is featured on the first page; the rest form a grid. -->
    {@const [lead, ...rest] = pageIndex === 1 ? pagedItems : [null, ...pagedItems]}
    <div class="news-list" bind:this={newsList}>
      {#if lead}
        {@render newsCard(lead, true)}
      {/if}
      {#if rest.length}
        <div class="news-grid">
          {#each rest as item (`${item.title}-${item.date || ''}`)}
            {@render newsCard(item, false)}
          {/each}
        </div>
      {/if}
    </div>

    {#if totalPages > 1}
      <div class="news-pagination" role="navigation" aria-label="News pagination">
        <button
          class="page-button"
          type="button"
          onclick={() => changePage(pageIndex - 1)}
          disabled={pageIndex === 1}
        >
          Previous
        </button>
        <div class="page-indicator" aria-hidden="true">
          {pageIndex} / {totalPages}
        </div>
        <button
          class="page-button"
          type="button"
          onclick={() => changePage(pageIndex + 1)}
          disabled={pageIndex === totalPages}
        >
          Next
        </button>
      </div>
    {/if}
  {/if}
</section>

<style>
  .news-panel {
    display: flex;
    flex-direction: column;
    gap: 56px;
    padding-block: 110px 96px;
    background: var(--page-bg);
    color: var(--ink);
  }

  .news-panel .display { margin: 0; color: var(--ink); }

  .news-filters { display: flex; flex-wrap: wrap; gap: 4px 20px; }
  .news-filter {
    min-height: 44px;
    padding: 0;
    border: 0;
    border-bottom: 1px solid transparent;
    background: none;
    color: var(--ink-faint);
    font: inherit;
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    cursor: pointer;
  }
  .news-filter.active { color: var(--ink-bright); border-bottom-color: var(--accent); }
  .news-filter:focus-visible, .page-button:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }

  .news-empty { margin: 0; font-size: 18px; color: var(--ink-muted); }

  .news-list { display: flex; flex-direction: column; gap: 56px; }

  .news-card {
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
    padding-top: 28px;
    border-top: 1px solid var(--rule);
  }

  .news-card.featured {
    flex-flow: row wrap;
    gap: 32px 48px;
    padding-top: 32px;
  }

  .news-media { min-width: 0; }
  .featured .news-media { flex: 1.3 1 460px; }
  .news-link-wrap { display: block; border: 0; }
  .news-link-wrap:hover { opacity: 1; }

  .news-image {
    width: 100%;
    height: auto;
    aspect-ratio: 16 / 9;
    object-fit: cover;
    background: var(--panel-bg);
  }

  .featured .news-image { aspect-ratio: 4 / 3; }

  .news-body {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
    min-width: 0;
  }

  .featured .news-body { flex: 1 1 380px; }

  .news-date {
    margin: 0;
    font-size: 13px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--accent);
  }

  .news-title {
    margin: 0;
    font-family: var(--body);
    font-size: 24px;
    font-weight: 400;
    line-height: 1.3;
    color: var(--ink-strong);
    overflow-wrap: anywhere;
  }

  .featured .news-title { font-size: 36px; line-height: 1.2; }
  .news-title:focus { outline: none; }

  .news-title-link { border: 0; text-decoration: none; }
  .news-title-link:hover {
    opacity: 1;
    text-decoration: underline;
    text-decoration-color: var(--accent);
    text-decoration-thickness: 1px;
    text-underline-offset: 6px;
  }

  .news-text { display: flex; flex-direction: column; gap: 12px; }
  .news-text p {
    margin: 0;
    font-size: 15px;
    font-weight: 400;
    line-height: 1.65;
    color: var(--ink-muted);
  }
  .featured .news-text p { font-size: 17px; line-height: 1.7; }

  .news-tags { display: flex; flex-wrap: wrap; gap: 4px 14px; }
  .news-tag { color: var(--ink-faint); font-size: 13px; line-height: 1.6; }

  .news-cta {
    margin-top: 6px;
    padding-bottom: 4px;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--ink);
    border-bottom: 1px solid var(--accent);
  }
  .news-cta:hover { color: var(--ink-bright); border-color: var(--accent); opacity: 1; }

  .news-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
    gap: 48px;
  }

  .news-pagination { display: flex; align-items: center; gap: 16px; }
  .page-button {
    min-height: 44px;
    padding: 8px 14px;
    border: 1px solid var(--rule);
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-size: 14px;
    cursor: pointer;
  }
  .page-button:disabled { opacity: 0.4; cursor: default; }
  .page-indicator { color: var(--ink-faint); font-size: 14px; }

  @media (max-width: 900px) {
    .news-panel { gap: 40px; padding-block: 56px 72px; }
    .featured .news-title { font-size: 28px; }
    .news-grid { grid-template-columns: 1fr; gap: 40px; }
  }
</style>
