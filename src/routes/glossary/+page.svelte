<script>
  import PageEyebrow from "$lib/components/PageEyebrow.svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { glossaryTerms } from "$lib/data/glossary.js";
  import { searchGlossary, glossaryAlphabet, firstSentence } from "$lib/glossary/search.js";

  let query = $state("");
  let activeSlug = $state("");
  const alphabet = glossaryAlphabet(glossaryTerms);
  const letterStarts = new Map(alphabet.map((item) => [item.slug, item]));
  const filteredTerms = $derived(searchGlossary(glossaryTerms, query));
  const searching = $derived(Boolean(query.trim()));

  const setHash = (slug) => {
    if (typeof window === "undefined") return;
    const nextURL = new URL(window.location.href);
    nextURL.hash = slug;
    return goto(nextURL, { replaceState: true, noScroll: true, keepFocus: true, state: page.state });
  };

  const toggleEntry = (slug) => {
    activeSlug = activeSlug === slug ? "" : slug;
    setHash(activeSlug);
  };

  const isMusicalWorkDeAssis = (entry) =>
    entry.term.toLowerCase() === "musical work (de assis)";
  const definitionId = (entry) => `definition-${entry.slug}`;

  $effect(() => {
    const hash = page.url.hash.slice(1);
    if (!hash) activeSlug = "";
    else if (glossaryTerms.some((entry) => entry.slug === hash)) activeSlug = hash;
  });
</script>

<div class="glossary-stack">
  <section class="container glossary-panel section-box">
    <header class="glossary-heading">
      <hgroup class="page-head">
        <PageEyebrow />
        <h1 class="display glossary-title" id="glossary-heading" tabindex="-1">Glossary</h1>
      </hgroup>
      <p class="subtitle">A dynamic, expanding wiki of concepts that anchor the project.</p>
    </header>
    <div class="glossary-tools">
      <div class="glossary-filter">
        <label class="search-label" for="glossary-search">Search concepts and definitions</label>
        <input
          id="glossary-search"
          class="glossary-input"
          type="search"
          placeholder="Search by term or keyword"
          aria-controls="glossary-results"
          bind:value={query}
        />
      </div>
      {#if !searching && alphabet.length > 1}
        <nav class="glossary-alphabet" aria-label="Browse glossary by letter">
          {#each alphabet as item (item.letter)}
            <a href={`#${item.id}`} aria-label={`Concepts beginning with ${item.letter}`}>{item.letter}</a>
          {/each}
        </nav>
      {/if}
    </div>
    <p class="result-count" role="status" aria-atomic="true">
      {filteredTerms.length} {filteredTerms.length === 1 ? "concept" : "concepts"}{searching ? ` matching “${query.trim()}”` : " available"}
    </p>
    <div class="glossary-list" id="glossary-results">
      {#if filteredTerms.length === 0}
        <div class="glossary-empty">
          <p>No concepts match your search. Try another term or a word from a definition.</p>
          <button class="text-action" type="button" onclick={() => (query = "")}>Clear search</button>
        </div>
      {:else}
        <ul>
          {#each filteredTerms as entry (entry.slug)}
            {@const letterStart = !searching && letterStarts.get(entry.slug)}
            <li class="glossary-item" id={entry.slug}>
              {#if letterStart}
                <span class="alphabet-target" id={letterStart.id} aria-hidden="true"></span>
                <p class="alphabet-letter" aria-hidden="true">{letterStart.letter}</p>
              {/if}
              <h2 class="glossary-entry-title">
                <button
                  class="glossary-term"
                  class:expanded={activeSlug === entry.slug}
                  type="button"
                  aria-expanded={activeSlug === entry.slug}
                  aria-controls={definitionId(entry)}
                  onclick={() => toggleEntry(entry.slug)}
                >
                  {#if isMusicalWorkDeAssis(entry)}
                    <span>Musical <s>work</s> (de Assis)</span>
                  {:else}
                    <span>{entry.term}</span>
                  {/if}
                  <svg class="entry-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 7 5 5 5-5" /></svg>
                </button>
              </h2>
              {#if activeSlug !== entry.slug}
                <p class="glossary-preview">{firstSentence(entry.definition)}</p>
              {/if}
              <div class="glossary-definition" id={definitionId(entry)} hidden={activeSlug !== entry.slug}>
                <p>{entry.definition}</p>
                <a class="entry-link" href={`/glossary/${entry.slug}`} aria-label={`Open permanent entry: ${entry.term}`}>
                  Open permanent entry <span aria-hidden="true">↗</span>
                </a>
              </div>
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  </section>
  <div class="container glossary-actions">
    <a
      class="back-to-top"
      href="#glossary-heading"
      onclick={(event) => {
        event.preventDefault();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
        document.getElementById("glossary-heading")?.focus({ preventScroll: true });
      }}
    >Back to top <span aria-hidden="true">↑</span></a>
  </div>
</div>

<style>
  .glossary-stack { display: flex; flex-direction: column; }
  .glossary-panel {
    display: flex;
    flex-direction: column;
    gap: 48px;
    padding-block: 110px 48px;
    background: var(--page-bg);
    color: var(--ink);
    border-radius: 0;
  }
  .glossary-heading { display: flex; flex-direction: column; gap: 20px; }
  .glossary-panel .glossary-title { margin: 0; color: var(--ink); }
  .glossary-title:focus { outline: none; }
  .glossary-panel .subtitle { max-width: 640px; margin: 0; color: var(--ink-quiet); font-size: 18px; line-height: 1.6; }

  .glossary-tools { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 24px 48px; }
  .glossary-filter { display: flex; flex: 1 1 380px; flex-direction: column; gap: 8px; max-width: 560px; }
  .search-label { color: var(--ink-faint); font-size: 13px; font-weight: 500; line-height: 1.5; letter-spacing: 0.12em; text-transform: uppercase; }
  .glossary-input {
    width: 100%;
    min-width: 0;
    height: 52px;
    padding: 0 16px;
    border: 1px solid color-mix(in srgb, var(--ink) 35%, transparent);
    border-radius: 0;
    background: transparent;
    color: var(--ink-strong);
    font: inherit;
    font-size: 17px;
  }
  .glossary-input::placeholder { color: var(--ink-faint); }
  .glossary-input:focus-visible { outline: 2px solid var(--accent); outline-offset: 0; border-color: transparent; }
  .glossary-term:focus-visible, .text-action:focus-visible, .entry-link:focus-visible, .back-to-top:focus-visible, .glossary-alphabet a:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }

  .glossary-alphabet { display: flex; flex-wrap: wrap; gap: 4px; }
  .glossary-alphabet a { display: grid; place-items: center; min-width: 32px; min-height: 44px; border: 0; color: var(--ink-muted); font-size: 15px; font-weight: 500; }
  .glossary-alphabet a:hover { color: var(--accent); opacity: 1; }

  .glossary-panel .result-count { margin: -24px 0 0; color: var(--ink-faint); font-size: 13px; line-height: 1.5; overflow-wrap: anywhere; }

  .glossary-list ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr));
    gap: 0 48px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .glossary-item { position: relative; display: flex; flex-direction: column; gap: 10px; padding: 32px 0 28px; border-top: 1px solid var(--rule); scroll-margin-top: 24px; }
  .alphabet-target { position: absolute; top: 0; scroll-margin-top: 24px; }
  /* Out of the flow, so terms in the same row stay level. */
  .glossary-panel .alphabet-letter { position: absolute; top: 8px; left: 0; margin: 0; color: var(--accent); font-size: 13px; font-weight: 500; line-height: 1; letter-spacing: 0.12em; }
  .glossary-entry-title { margin: 0; }
  .glossary-term {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    width: 100%;
    min-height: 44px;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--ink-strong);
    font-family: var(--body);
    font-size: 22px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: 0;
    text-transform: none;
    text-align: left;
    cursor: pointer;
  }
  .glossary-term:hover { color: var(--ink-bright); }
  .entry-chevron { flex: 0 0 20px; width: 20px; height: 20px; fill: none; stroke: var(--accent); stroke-width: 1.3; transition: transform 180ms ease; }
  .expanded .entry-chevron { transform: rotate(180deg); }

  /* Collapsed: the opening sentence in a small size, at most three lines. */
  .glossary-panel .glossary-preview {
    display: -webkit-box;
    margin: 0;
    overflow: hidden;
    color: var(--ink-faint);
    font-size: 14px;
    line-height: 1.6;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
  }

  .glossary-definition { padding-bottom: 4px; }
  .glossary-panel .glossary-definition p { margin: 0; color: var(--ink-muted); font-size: 15px; line-height: 1.65; white-space: pre-line; }

  .entry-link, .back-to-top, .text-action {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 0;
    border: 0;
    background: transparent;
    color: var(--ink);
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    text-decoration: underline;
    text-decoration-color: var(--accent);
    text-decoration-thickness: 1px;
    text-underline-offset: 6px;
    cursor: pointer;
  }
  .entry-link:hover, .back-to-top:hover, .text-action:hover { color: var(--ink-bright); opacity: 1; }
  .entry-link { margin-top: 8px; }
  .glossary-actions { display: flex; justify-content: flex-end; padding-bottom: 72px; }
  .glossary-panel .glossary-empty p { max-width: 640px; margin: 0; color: var(--ink-quiet); font-size: 17px; line-height: 1.7; }
  .glossary-empty .text-action { margin-top: 8px; }
  @media (max-width: 900px) {
    .glossary-panel { gap: 36px; padding-block: 56px 40px; }
    .glossary-panel .result-count { margin-top: -16px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .entry-chevron { transition: none; }
  }
</style>
