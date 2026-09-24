<script>
  import { tick } from "svelte";
  import newsData from "$lib/data/news.json";
  import { formatNewsDate, newsDateOrder } from "$lib/content/dates.js";
  import { getResponsiveImage } from "$lib/media/images.js";

  let activeTag = $state("All");
  let pageIndex = $state(1);
  let newsList = $state();
  const perPage = 10;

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

<section class="container news-panel section-box">
  <h1 class="display">News</h1>
  <p class="sr-only" role="status" aria-atomic="true">
    {filteredItems.length} news {filteredItems.length === 1 ? "item" : "items"}{activeTag === "All" ? "" : ` tagged ${activeTag}`}.
    Page {pageIndex} of {totalPages}.
  </p>

  {#if tags.length > 1}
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
    <div class="news-list" bind:this={newsList}>
      {#each pagedItems as item (`${item.title}-${item.date || ''}`)}
        {@const imageSrc = resolveImage(item.image)}
        {@const image = getResponsiveImage(imageSrc, 800)}
        {@const linkHref = typeof item.link === "string" ? item.link.trim() : ""}
        {@const linkLabel = typeof item.linkLabel === "string" && item.linkLabel.trim() ? item.linkLabel.trim() : "Event page"}
        <article class="news-card" class:without-image={!imageSrc}>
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
                    sizes="(max-width: 900px) min(100vw, 560px), 360px"
                    width={image.width}
                    height={image.height}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                </a>
              {:else}
                <img
                  class="news-image"
                  src={image.src}
                  srcset={image.srcset}
                  sizes="(max-width: 900px) min(100vw, 560px), 360px"
                  width={image.width}
                  height={image.height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              {/if}
            </div>
          {/if}
          <div class="news-body">
            <p class="news-date"><time datetime={Number.isFinite(newsDateOrder(item.date)) ? item.date : undefined}>{formatNewsDate(item.date)}</time></p>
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
            {#if item.tags?.length}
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
      {/each}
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
    gap: var(--section-gap, clamp(28px, 4vw, 48px));
    max-width: var(--max-width);
    padding-block: clamp(36px, 5vw, 64px);
    background: var(--page-bg);
    color: var(--ink);
    border-radius: 0;
  }

  .news-panel .display { margin: 0; color: var(--ink); }
  .news-filters { display: flex; flex-wrap: wrap; gap: 6px 10px; }
  .news-filter {
    min-height: 44px;
    border: 0;
    border-bottom: 1px solid transparent;
    padding: 8px 10px;
    background: transparent;
    color: color-mix(in srgb, var(--ink) 72%, var(--paper));
    font: inherit;
    font-size: var(--text-meta, 0.95rem);
    cursor: pointer;
  }
  .news-filter.active { color: var(--ink); border-bottom-color: var(--ink); font-weight: 550; }
  .news-filter:hover { color: var(--ink); border-bottom-color: color-mix(in srgb, var(--ink) 40%, transparent); }
  .news-filter:focus-visible, .page-button:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
  .news-list { display: grid; width: 100%; }
  .news-card {
    display: grid;
    grid-template-columns: minmax(160px, 0.75fr) minmax(0, 1.5fr);
    align-items: start;
    gap: clamp(24px, 4vw, 48px);
    width: 100%;
    padding-block: clamp(28px, 4vw, 48px);
    border-top: 1px solid color-mix(in srgb, var(--ink) 18%, transparent);
  }
  .news-card:first-child { padding-top: 0; border-top: 0; }
  .news-card:last-child { padding-bottom: 0; }
  .news-card.without-image { grid-template-columns: minmax(0, 1fr); }
  .news-media { width: 100%; }
  .news-link-wrap { display: block; border: 0; }
  .news-link-wrap:hover { opacity: 1; }
  .news-image { width: 100%; height: auto; max-height: 380px; object-fit: cover; }
  .news-body { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; min-width: 0; }
  .news-title {
    scroll-margin-top: 32px;
    max-width: 32ch;
    font-family: var(--display);
    font-size: clamp(1.35rem, 2.4vw, 2rem);
    line-height: 1.23;
    font-weight: 500;
    letter-spacing: -0.025em;
    text-transform: none;
    text-wrap: balance;
    overflow-wrap: break-word;
  }
  .news-title-link { border: 0; text-decoration: none; }
  .news-title-link:hover { opacity: 1; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 5px; }
  .news-panel .news-date {
    margin: 0;
    color: color-mix(in srgb, var(--ink) 65%, var(--paper));
    font-family: var(--body);
    font-size: var(--text-meta, 0.95rem);
    line-height: 1.5;
  }
  .news-text { display: grid; gap: 1em; max-width: var(--reading-measure, 68ch); }
  .news-panel .news-text p { margin: 0; color: var(--ink); font-size: 1.05rem; line-height: 1.7; white-space: pre-line; }
  .news-tags { display: flex; flex-wrap: wrap; gap: 6px 14px; }
  .news-tag { color: color-mix(in srgb, var(--ink) 62%, var(--paper)); font-size: var(--text-small, 0.88rem); line-height: 1.6; }
  .news-cta { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; font-size: var(--text-meta, 0.95rem); text-decoration: underline; text-underline-offset: 4px; border: 0; }
  .news-cta:hover { opacity: 0.7; }
  .news-panel .news-empty { color: var(--ink); font-size: 1.05rem; }
  .news-pagination { display: flex; align-items: center; flex-wrap: wrap; gap: 16px; font-size: var(--text-meta, 0.95rem); }
  .page-button { min-height: 44px; padding: 8px 12px; border: 1px solid var(--line); background: transparent; color: var(--ink); font: inherit; cursor: pointer; }
  .page-button:disabled { opacity: 0.4; cursor: default; }

  @media (max-width: 900px) {
    .news-panel { padding-top: clamp(70px, 14vw, 120px); }
    .news-card { grid-template-columns: minmax(0, 1fr); gap: 24px; }
    .news-media { max-width: 560px; }
    .news-image { max-height: 320px; }
    .news-title { scroll-margin-top: 100px; }
  }
</style>
