<script>
  import newsData from "$lib/data/news.json";

  let activeTag = $state("All");
  let pageIndex = $state(1);
  const perPage = 10;

  const newsItems = $derived.by(() => newsData.items ?? newsData ?? []);

  const sortedItems = $derived.by(() => {
    return [...newsItems].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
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

  const formatDate = (date) => {
    if (!date) return "";
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return date;
    return new Intl.DateTimeFormat("en-GB", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(parsed);
  };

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

<section class="container news-panel section-box anim-surface">
  <h1 class="display">News</h1>

  {#if tags.length > 1}
    <div class="news-filters">
      {#each tags as tag}
        <button
          type="button"
          class="news-filter"
          class:active={activeTag === tag}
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
    <div class="news-list">
      {#each pagedItems as item (`${item.title}-${item.date || ''}`)}
        {@const imageSrc = resolveImage(item.image)}
        {@const linkHref = typeof item.link === "string" ? item.link.trim() : ""}
        <article class="news-card anim-surface anim-static">
          {#if item.image}
            <div class="news-media">
              {#if linkHref}
                <a
                  class="news-link-wrap"
                  href={linkHref}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <img
                    class="news-image"
                    src={imageSrc}
                    alt={item.title}
                    loading="lazy"
                  />
                </a>
              {:else}
                <img
                  class="news-image"
                  src={imageSrc}
                  alt={item.title}
                  loading="lazy"
                />
              {/if}
            </div>
          {/if}
          <div class="news-body">
            <p class="news-date">{formatDate(item.date)}</p>
            {#if linkHref}
              <h2 class="card-title">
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
              <h2 class="card-title">{item.title}</h2>
            {/if}
            <p class="news-text">{item.text}</p>
            {#if item.tags?.length}
              <div class="news-tags">
                {#each item.tags as tag}
                  <span class="news-tag">{tag}</span>
                {/each}
              </div>
            {/if}
            {#if linkHref}
              <a
                class="button news-cta"
                href={linkHref}
                target="_blank"
                rel="noreferrer noopener"
              >
                Event page
              </a>
            {/if}
          </div>
        </article>
      {/each}
    </div>

    {#if totalPages > 1}
      <div class="news-pagination">
        <button
          class="page-button"
          type="button"
          onclick={() => (pageIndex = Math.max(1, pageIndex - 1))}
          disabled={pageIndex === 1}
        >
          Previous
        </button>
        <div class="page-indicator">
          {pageIndex} / {totalPages}
        </div>
        <button
          class="page-button"
          type="button"
          onclick={() => (pageIndex = Math.min(totalPages, pageIndex + 1))}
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
    gap: 20px;
    max-width: var(--max-width);
  }

  @media (max-width: 900px) {
    .news-panel {
      padding-top: clamp(70px, 14vw, 120px);
    }
  }

  .news-filters {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .news-filter {
    border: 1px solid var(--panel-text);
    background: transparent;
    color: var(--panel-text);
    font-family: var(--mono);
    font-size: 0.62rem;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    padding: 6px 10px;
    cursor: pointer;
  }

  .news-filter.active,
  .news-filter:hover {
    background: var(--panel-text);
    color: var(--panel-contrast);
  }

  .news-list {
    display: grid;
    gap: 20px;
    width: 100%;
  }

  .news-card {
    border: none;
    border-radius: 6px;
    padding: clamp(16px, 2.5vw, 26px);
    display: grid;
    gap: 16px;
    width: 100%;
    grid-template-columns: minmax(200px, 1fr) minmax(260px, 1.6fr);
    align-items: start;
  }

  .news-media {
    width: 100%;
  }

  .news-link-wrap {
    display: block;
    border-bottom: none;
    opacity: 1;
  }

  .news-link-wrap:hover {
    opacity: 1;
  }

  .news-image {
    width: 100%;
    height: auto;
    max-height: 360px;
    object-fit: cover;
    border-radius: 4px;
    background: var(--panel-fill);
  }

  .news-body {
    display: grid;
    gap: 12px;
  }

  .news-title-link {
    border-bottom: none;
    text-decoration: none;
  }

  .news-title-link:hover {
    opacity: 1;
  }

  .news-date {
    font-family: var(--mono);
    font-size: 0.7rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--panel-muted-2);
  }

  .news-text {
    color: var(--panel-text);
    font-size: 1.05rem;
  }

  .news-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .news-tag {
    font-size: 0.6rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    border: 1px solid var(--panel-border);
    padding: 4px 8px;
  }

  .news-cta {
    width: fit-content;
  }

  .news-empty {
    color: var(--panel-muted);
    font-size: 1.05rem;
  }

  .news-pagination {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 12px;
    font-family: var(--mono);
    text-transform: uppercase;
    letter-spacing: 0.18em;
    font-size: 0.6rem;
  }

  .page-button {
    border: 1px solid var(--panel-text);
    background: transparent;
    color: var(--panel-text);
    padding: 6px 10px;
    text-transform: uppercase;
    letter-spacing: 0.2em;
    font-family: var(--mono);
    font-size: 0.6rem;
    cursor: pointer;
  }

  .page-button:disabled {
    opacity: 0.4;
    cursor: default;
  }

  @media (max-width: 900px) {
    .news-card {
      grid-template-columns: 1fr;
      gap: 14px;
    }

    .news-image {
      max-height: 320px;
    }
  }
</style>
