<script>
  import { onMount } from "svelte";
  import { glossaryTerms } from "$lib/data/glossary.js";

  let query = $state("");
  let activeSlug = $state("");

  const filteredTerms = $derived.by(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return glossaryTerms;
    return glossaryTerms.filter((entry) =>
      entry.term.toLowerCase().includes(normalized)
    );
  });

  const setHash = (slug) => {
    if (typeof window === "undefined") return;
    const next = slug ? `#${slug}` : "";
    history.replaceState(null, "", `/glossary${next}`);
  };

  const toggleEntry = (slug) => {
    activeSlug = activeSlug === slug ? "" : slug;
    setHash(activeSlug);
  };

  const isMusicalWorkDeAssis = (entry) =>
    entry.term.toLowerCase() === "musical work (de assis)";

  const definitionId = (entry) => `definition-${entry.slug}`;

  onMount(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash) {
      activeSlug = hash;
    }
  });
</script>

<div class="glossary-stack">
  <section class="container glossary-panel section-box anim-surface">
    <h1 class="display glossary-title">Glossary</h1>
    <p class="subtitle">
      A small wiki of concepts that anchor the project. Terms are listed
      alphabetically.
    </p>
    <div class="glossary-filter">
      <label class="search-label" for="glossary-search">Search concepts</label>
      <input
        id="glossary-search"
        class="glossary-input"
        type="search"
        placeholder="Search by term"
        bind:value={query}
      />
    </div>
    <div class="glossary-list">
      <ul>
        {#each filteredTerms as entry (entry.slug)}
          <li class="glossary-item">
            <button
              class="glossary-term"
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
            </button>
            {#if activeSlug === entry.slug}
              <p class="glossary-definition" id={definitionId(entry)}>
                {entry.definition}
              </p>
            {/if}
          </li>
        {/each}
      </ul>
    </div>
  </section>
  <div class="container glossary-actions">
    <a
      class="button glossary-button anim-surface anim-static"
      href="#top"
      onclick={(event) => {
        event.preventDefault();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
    >
      Back to top
    </a>
  </div>
</div>

<style>
  .glossary-panel {
    display: flex;
    flex-direction: column;
    gap: 18px;
    max-width: var(--max-width);
  }

  @media (max-width: 900px) {
    .glossary-panel {
      padding-top: clamp(70px, 14vw, 120px);
    }
  }

  .glossary-stack {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .glossary-title {
    margin: 0;
  }

  .glossary-filter {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 360px;
  }

  .search-label {
    font-family: var(--mono);
    font-size: 0.68rem;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: var(--panel-muted-2);
  }

  .glossary-input {
    background: var(--panel-fill);
    border: none;
    color: var(--panel-text);
    padding: 8px 12px;
    font-size: 0.9rem;
    font-family: var(--body);
  }

  .glossary-input::placeholder {
    color: var(--panel-muted-2);
  }

  .glossary-list ul {
    display: grid;
    gap: 18px;
    max-width: 720px;
  }

  .glossary-actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 0;
    width: 100%;
  }

  .glossary-actions .glossary-button {
    font-size: 1rem;
    padding: 14px 22px;
    box-shadow: 8px 8px 0 var(--panel-text);
    background: var(--panel-fill);
    color: var(--panel-text);
    border-color: var(--panel-text);
  }

  .glossary-actions .glossary-button:hover {
    box-shadow: 6px 6px 0 var(--panel-text);
  }

  .glossary-item {
    padding-bottom: 14px;
    border-bottom: 1px solid var(--panel-border);
  }

  .glossary-term {
    border: 0;
    padding: 0;
    background: transparent;
    font-family: var(--display);
    font-size: clamp(1.05rem, 2vw, 1.5rem);
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--panel-text);
    cursor: pointer;
    text-align: left;
    width: 100%;
  }

  .glossary-definition {
    margin-top: 10px;
    color: var(--panel-muted);
    font-size: 1rem;
  }

  @media (max-width: 900px) {
    .glossary-actions .glossary-button {
      font-size: 0.95rem;
      padding: 12px 16px;
      box-shadow: 6px 6px 0 var(--panel-text);
    }

    .glossary-actions .glossary-button:hover {
      box-shadow: 4px 4px 0 var(--panel-text);
    }
  }
</style>
