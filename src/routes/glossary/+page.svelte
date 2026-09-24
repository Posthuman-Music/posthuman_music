<script>
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { glossaryTerms } from "$lib/data/glossary.js";
  import { searchGlossary, glossaryAlphabet } from "$lib/glossary/search.js";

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
      <h1 class="display glossary-title" id="glossary-heading" tabindex="-1">Glossary</h1>
      <p class="subtitle">A dynamic, expanding wiki of concepts that anchor the project.</p>
    </header>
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
    <div class="glossary-index">
      <p class="result-count" role="status" aria-atomic="true">
        {filteredTerms.length} {filteredTerms.length === 1 ? "concept" : "concepts"}{searching ? ` matching “${query.trim()}”` : " available"}
      </p>
      {#if !searching && alphabet.length > 1}
        <nav class="glossary-alphabet" aria-label="Browse glossary by letter">
          {#each alphabet as item (item.letter)}
            <a href={`#${item.id}`} aria-label={`Concepts beginning with ${item.letter}`}>{item.letter}</a>
          {/each}
        </nav>
      {/if}
    </div>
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
  .glossary-stack { display: flex; flex-direction: column; gap: 24px; }
  .glossary-panel {
    display: flex;
    flex-direction: column;
    gap: var(--section-gap, clamp(28px, 4vw, 48px));
    max-width: var(--max-width);
    padding-block: clamp(36px, 5vw, 64px);
    background: var(--page-bg);
    color: var(--ink);
    border-radius: 0;
  }
  .glossary-heading { display: grid; gap: 18px; }
  .glossary-panel .glossary-title { margin: 0; color: var(--ink); }
  .glossary-panel .subtitle { max-width: var(--reading-measure, 68ch); color: var(--ink); font-size: 1.08rem; line-height: 1.65; }
  .glossary-filter { display: flex; flex-direction: column; gap: 10px; max-width: 520px; }
  .search-label { color: var(--ink); font-size: var(--text-meta, 0.95rem); line-height: 1.5; }
  .glossary-input { min-width: 0; min-height: 48px; width: 100%; border: 1px solid var(--line); border-radius: 0; background: transparent; color: var(--ink); padding: 10px 12px; font: inherit; font-size: 1rem; }
  .glossary-input::placeholder { color: color-mix(in srgb, var(--ink) 58%, var(--paper)); }
  .glossary-input:focus-visible, .glossary-term:focus-visible, .text-action:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
  .glossary-index { display: grid; gap: 12px; }
  .glossary-panel .result-count { margin: 0; color: color-mix(in srgb, var(--ink) 65%, var(--paper)); font-size: var(--text-meta, 0.95rem); line-height: 1.5; overflow-wrap: anywhere; }
  .glossary-alphabet { display: flex; flex-wrap: wrap; gap: 4px; }
  .glossary-alphabet a { display: grid; place-items: center; min-width: 44px; min-height: 44px; border: 0; color: var(--ink); font-size: var(--text-meta, 0.95rem); }
  .glossary-alphabet a:hover { background: color-mix(in srgb, var(--ink) 5%, transparent); opacity: 1; }
  .glossary-list ul { display: grid; max-width: 900px; margin: 0; padding: 0; list-style: none; }
  .glossary-item { position: relative; padding-block: 18px; border-bottom: 1px solid var(--line); scroll-margin-top: 90px; }
  .alphabet-target { position: absolute; top: 0; scroll-margin-top: 90px; }
  .glossary-panel .alphabet-letter { margin: 8px 0 14px; color: color-mix(in srgb, var(--ink) 58%, var(--paper)); font-size: var(--text-meta, 0.95rem); font-weight: 500; }
  .glossary-entry-title { margin: 0; }
  .glossary-term {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    min-height: 44px;
    width: 100%;
    padding: 4px 0;
    border: 0;
    background: transparent;
    color: var(--ink);
    font-family: var(--display);
    font-size: clamp(1.12rem, 2vw, 1.5rem);
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.015em;
    text-transform: none;
    text-align: left;
    cursor: pointer;
  }
  .entry-chevron { flex: 0 0 20px; width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.3; transition: transform 180ms ease; }
  .expanded .entry-chevron { transform: rotate(180deg); }
  .glossary-definition { max-width: var(--reading-measure, 68ch); margin-top: 16px; padding-bottom: 8px; }
  .glossary-panel .glossary-definition p { margin: 0; color: var(--ink); font-size: 1.05rem; line-height: 1.75; white-space: pre-line; }
  .entry-link, .back-to-top, .text-action { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 8px 0; border: 0; background: transparent; color: var(--ink); font: inherit; font-size: var(--text-meta, 0.95rem); text-decoration: underline; text-underline-offset: 4px; cursor: pointer; }
  .entry-link { margin-top: 12px; }
  .glossary-actions { display: flex; justify-content: flex-end; padding-inline: clamp(24px, 4vw, 54px); }
  .glossary-panel .glossary-empty p { max-width: var(--reading-measure, 68ch); color: var(--ink); font-size: 1.05rem; line-height: 1.7; }
  .glossary-empty .text-action { margin-top: 8px; }
  @media (max-width: 900px) {
    .glossary-panel { padding-top: clamp(70px, 14vw, 120px); }
  }
  @media (prefers-reduced-motion: reduce) {
    .entry-chevron { transition: none; }
  }
</style>
