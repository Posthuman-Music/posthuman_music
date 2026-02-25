<script>
  import { browser } from '$app/environment';
  import { foundations } from '$lib/data/foundations';

  let flipped = {};
  let activeFoundation = null;

  const toggle = (id, event) => {
    if (event?.target?.closest('.more-button')) return;
    flipped = { ...flipped, [id]: !flipped[id] };
  };

  const onKey = (id, event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggle(id, event);
    }
  };

  const openModal = (item, event) => {
    event?.stopPropagation();
    activeFoundation = item;
  };

  const closeModal = () => {
    activeFoundation = null;
  };

  $: if (browser) {
    document.documentElement.style.overflow = activeFoundation ? 'hidden' : '';
  }
</script>

<section class="container foundations-panel">
  <div class="section-box anim-surface foundations-header">
    <h1 class="display">Foundations</h1>
    <p class="subtitle">Core past publications by the team members that inform the project.</p>
  </div>

  <div class="foundations-grid">
    {#each foundations as item (item.id)}
      <div class={`foundation-card anim-surface ${flipped[item.id] ? 'is-flipped' : ''}`}>
        <div class="card-inner">
          <div class="card-face card-front">
            <div class="cover-frame">
              {#if item.cover}
                <img class="cover-image" src={item.cover} alt={`Cover of ${item.title}`} />
              {:else}
                <div class="cover-placeholder">Cover coming soon</div>
              {/if}
            </div>
          </div>

          <div class={`card-face card-back ${item.id === 'performative-transactions' ? 'tight-text' : ''}`}>
            <div class="card-title">{item.title}</div>
            <div class="card-authors">{item.authors}</div>
            {#if item.coverLine}
              <p class="card-coverline">{item.coverLine}</p>
            {/if}
            <button
              class="button more-button"
              type="button"
              on:click={(event) => openModal(item, event)}
            >
              More
            </button>
          </div>
        </div>
        <button
          class="card-toggle front"
          type="button"
          aria-pressed={!!flipped[item.id]}
          aria-label={`Toggle details for ${item.title}`}
          on:click={(event) => toggle(item.id, event)}
          on:keydown={(event) => onKey(item.id, event)}
        ></button>
        <button
          class="card-toggle back"
          type="button"
          aria-pressed={!!flipped[item.id]}
          aria-label={`Toggle details for ${item.title}`}
          on:click={(event) => toggle(item.id, event)}
          on:keydown={(event) => onKey(item.id, event)}
        ></button>
      </div>
    {/each}
  </div>
</section>

{#if activeFoundation}
  <div class="modal-backdrop" role="presentation" on:click={closeModal}>
    <div
      class="modal-panel anim-surface"
      role="dialog"
      aria-modal="true"
      tabindex="-1"
      on:click|stopPropagation
      on:keydown={(event) => event.key === 'Escape' && closeModal()}
    >
      <button class="modal-close button" type="button" on:click={closeModal}>
        Back to all Foundations
      </button>
      <div class="modal-content">
        <div class="modal-cover">
          {#if activeFoundation.cover}
            <img
              src={activeFoundation.cover}
              alt={`Cover of ${activeFoundation.title}`}
            />
          {:else}
            <div class="cover-placeholder">Cover coming soon</div>
          {/if}
        </div>
        <div class="modal-text">
          <h2 class="card-title">{activeFoundation.title}</h2>
          <p class="card-authors">{activeFoundation.authors}</p>
          <p class="card-summary">{activeFoundation.summary}</p>
          {#if activeFoundation.links?.length}
            <div class="card-links">
              {#each activeFoundation.links as link}
                <a
                  class="button card-read"
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {link.label}
                </a>
              {/each}
            </div>
          {/if}
        </div>
      </div>
    </div>
  </div>
{/if}

<style>
  .foundations-panel {
    display: flex;
    flex-direction: column;
    gap: clamp(22px, 3vw, 32px);
  }

  .foundations-header {
    max-width: var(--max-width);
  }

  .foundations-grid {
    display: grid;
    gap: clamp(12px, 2.2vw, 20px);
    grid-template-columns: repeat(3, minmax(220px, 1fr));
  }

  .foundation-card {
    border-radius: 6px;
    padding: 0;
    aspect-ratio: 3 / 4.35;
    perspective: 1400px;
    outline: none;
    position: relative;
  }

  .card-toggle {
    position: absolute;
    border: none;
    background: transparent;
    cursor: pointer;
    z-index: 2;
  }

  .card-toggle.front {
    inset: 0;
  }

  .card-toggle.back {
    top: 0;
    left: 0;
    right: 0;
    bottom: clamp(52px, 8vw, 80px);
  }

  .card-toggle.back {
    opacity: 0;
    pointer-events: none;
  }

  .foundation-card.is-flipped .card-toggle.front {
    opacity: 0;
    pointer-events: none;
  }

  .foundation-card.is-flipped .card-toggle.back {
    opacity: 1;
    pointer-events: auto;
  }

  .card-toggle:focus-visible {
    outline: 2px solid var(--panel-text);
    outline-offset: 3px;
  }

  .card-inner {
    position: relative;
    width: 100%;
    height: 100%;
    transform-style: preserve-3d;
    transition: transform 0.6s ease;
    will-change: transform;
    z-index: 1;
  }

  .foundation-card.is-flipped .card-inner {
    transform: rotateY(180deg);
  }

  .card-face {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: clamp(16px, 2.5vw, 22px);
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
  }

  .card-back {
    transform: rotateY(180deg) translateZ(0.5px);
    gap: 14px;
  }

  .card-front {
    transform: translateZ(0.5px);
    padding: clamp(10px, 2vw, 16px);
  }

  .cover-frame {
    border-radius: 4px;
    background: rgba(253, 253, 253, 0.12);
    padding: 8px;
    display: grid;
    place-items: center;
    aspect-ratio: 3 / 4;
    transition: background 0.2s ease;
  }

  .foundation-card:hover .cover-frame {
    background: rgba(253, 253, 253, 0.22);
  }

  .cover-image {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 2px;
    transition: filter 0.2s ease;
  }

  .foundation-card:hover .cover-image {
    filter: brightness(1.08);
    opacity: 0.92;
  }

  .card-front .cover-frame {
    flex: 1;
    aspect-ratio: auto;
    min-height: 0;
  }

  .card-front .cover-image {
    object-fit: contain;
  }

  .cover-placeholder {
    width: 100%;
    height: 100%;
    border: 1px dashed rgba(253, 253, 253, 0.4);
    display: grid;
    place-items: center;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.18em;
    color: var(--panel-muted-2);
  }

  .card-meta {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .more-button {
    align-self: flex-start;
    font-size: 0.65rem;
    padding: 8px 14px;
    margin-top: auto;
  }

  .card-title {
    font-size: clamp(0.95rem, 2.1vw, 1.3rem);
    font-family: var(--display);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .card-authors {
    font-size: 0.85rem;
    color: var(--panel-muted);
    text-transform: uppercase;
    letter-spacing: 0.12em;
  }

  .card-coverline {
    font-size: 0.92rem;
    color: var(--panel-text);
    line-height: 1.5;
    margin: 0;
  }

  .card-summary {
    font-size: 0.92rem;
    line-height: 1.55;
    color: var(--panel-text);
    white-space: pre-line;
  }

  .card-links {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-top: 8px;
  }

  .card-read {
    align-self: flex-start;
    font-size: 0.7rem;
    padding: 8px 14px;
  }



  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    display: grid;
    place-items: center;
    z-index: 1000;
    padding: clamp(16px, 4vw, 32px);
    overscroll-behavior: contain;
  }

  .modal-panel {
    width: min(880px, 100%);
    border-radius: 8px;
    padding: clamp(18px, 3vw, 32px);
    max-height: 90vh;
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
  }

  .modal-close {
    margin-left: auto;
    font-size: 0.6rem;
  }

  .modal-content {
    display: grid;
    gap: 18px;
    margin-top: 18px;
    grid-template-columns: minmax(180px, 1fr) minmax(220px, 2fr);
    align-items: start;
  }

  .modal-cover img {
    width: 100%;
    height: auto;
    display: block;
    border-radius: 4px;
  }

  .modal-text {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  @media (max-width: 700px) {
    .foundations-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .foundations-panel {
      padding-top: clamp(70px, 14vw, 120px);
    }

    .modal-content {
      grid-template-columns: 1fr;
    }

    .modal-close {
      width: 100%;
      justify-content: center;
    }

    .card-front {
      padding: 8px;
    }

    .cover-frame {
      padding: 6px;
    }

    .cover-image {
      object-fit: contain;
    }

    .card-back .card-title {
      font-size: clamp(0.9rem, 3.4vw, 1.08rem);
    }

    .card-back .card-authors {
      font-size: clamp(0.78rem, 2.8vw, 0.9rem);
    }

    .card-back .card-coverline {
      display: none;
    }

    .card-back.tight-text .card-title {
      font-size: clamp(0.82rem, 3.05vw, 0.98rem);
    }

    .card-back.tight-text .card-authors {
      font-size: clamp(0.72rem, 2.55vw, 0.86rem);
    }

    .card-back.tight-text .card-coverline {
      display: none;
    }

    .card-back .more-button {
      font-size: 0.65rem;
      padding: 7px 12px;
    }

    .foundations-header.anim-surface,
    .foundation-card.anim-surface {
      background-image: none;
    }

    .foundations-header.anim-surface::before,
    .foundations-header.anim-surface::after,
    .foundation-card.anim-surface::before,
    .foundation-card.anim-surface::after {
      display: none;
    }
  }

  @media (min-width: 701px) and (max-width: 900px) {
    .foundations-panel {
      padding-top: clamp(70px, 14vw, 120px);
    }

    .foundations-grid {
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .card-inner {
      transition: none;
    }
  }
</style>
