<script>
  import newsData from "$lib/data/news.json";

  let activeTag = $state("All");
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
</script>

<section class="container news-panel section-box anim-surface">
  <h1 class="display">News</h1>
  <p class="subtitle">
    Updates from the project. Add new items in
    <span class="inline-code">src/lib/data/news.json</span>.
  </p>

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
      {#each filteredItems as item (item.title)}
        <article class="news-card anim-surface anim-static">
          {#if item.image}
            <img
              class="news-image"
              src={item.image}
              alt={item.title}
              loading="lazy"
            />
          {/if}
          <div class="news-body">
            <p class="news-date">{formatDate(item.date)}</p>
            <h2 class="card-title">{item.title}</h2>
            <p class="news-text">{item.text}</p>
            {#if item.tags?.length}
              <div class="news-tags">
                {#each item.tags as tag}
                  <span class="news-tag">{tag}</span>
                {/each}
              </div>
            {/if}
          </div>
        </article>
      {/each}
    </div>
  {/if}
</section>

<style>
  .news-panel {
    display: flex;
    flex-direction: column;
    gap: 20px;
    max-width: var(--max-width);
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
  }

  .news-card {
    border: none;
    border-radius: 6px;
    padding: clamp(16px, 2.5vw, 26px);
    display: grid;
    gap: 16px;
  }

  .news-image {
    width: 100%;
    height: auto;
    object-fit: cover;
    border-radius: 4px;
  }

  .news-body {
    display: grid;
    gap: 12px;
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

  .news-empty {
    color: var(--panel-muted);
    font-size: 1.05rem;
  }

  .inline-code {
    font-family: var(--mono);
    font-size: 0.85em;
  }
</style>
