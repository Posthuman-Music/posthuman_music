<script>
  import { onMount } from "svelte";
  import StrandSection from "$lib/components/StrandSection.svelte";
  import { strands } from "$lib/data/strands.js";

  const rsImages = [
    {
      id: "all",
      label: "All RS",
      src: "/images/angel.jpeg",
      alt: "Project visual",
    },
    {
      id: "rs1",
      label: "RS 1",
      src: "/images/RS1.jpeg",
      alt: "Research Strand 1 visual",
    },
    {
      id: "rs2",
      label: "RS 2",
      src: "/images/RS2.jpeg",
      alt: "Research Strand 2 visual",
    },
    {
      id: "rs3",
      label: "RS 3",
      src: "/images/RS3.jpeg",
      alt: "Research Strand 3 visual",
    },
    {
      id: "rs4",
      label: "RS 4",
      src: "/images/RS4.jpeg",
      alt: "Research Strand 4 visual",
    },
  ];

  let activeId = $state("all");

  const preloadImages = () => {
    if (typeof window === "undefined") return;
    rsImages.forEach((item) => {
      const img = new Image();
      img.decoding = "async";
      img.src = item.src;
      if (img.decode) img.decode().catch(() => {});
    });
  };

  onMount(preloadImages);
</script>

<section class="container strands-panel section-box anim-surface">
  <h1 class="display strands-title">Research Strands</h1>

  <div class="strand-list" aria-label="Research strands">
    {#each strands as strand (strand.slug)}
      <div
        class={`strand-tone ${strand.id === "01" ? "tone-rs1" : ""}${strand.id === "02" ? " tone-rs2" : ""}${strand.id === "03" ? " tone-rs3" : ""}${strand.id === "04" ? " tone-rs4" : ""}`}
      >
        <StrandSection {strand} />
      </div>
    {/each}
  </div>

  <div class="rs-media" aria-label="Research strand images">
    <div
      class="rs-buttons"
      role="group"
      aria-label="Select a research strand image"
    >
      {#each rsImages as item (item.id)}
        <button
          class="button"
          class:rs1={item.id === "rs1"}
          class:rs2={item.id === "rs2"}
          class:rs3={item.id === "rs3"}
          class:rs4={item.id === "rs4"}
          class:active={activeId === item.id}
          type="button"
          aria-pressed={activeId === item.id}
          onclick={() => (activeId = item.id)}
        >
          {item.label}
        </button>
      {/each}
    </div>
    <div class="about-image-figure" aria-live="polite">
      {#each rsImages as item (item.id)}
        <img
          class:active={activeId === item.id}
          src={item.src}
          alt={item.alt}
          loading="eager"
          decoding="async"
        />
      {/each}
    </div>
    <div class="rs-download">
      <a
        class="button anim-surface anim-static rs-download-button"
        href="/documents/Posthuman_Music.pdf"
        target="_blank"
        rel="noopener"
      >
        More details on the project and research strands (PDF)
      </a>
    </div>
  </div>
</section>

<style>
  .strands-panel {
    display: flex;
    flex-direction: column;
    gap: clamp(20px, 4vw, 36px);
    max-width: var(--max-width);
  }

  .strands-title {
    margin: 0;
  }

  .strand-list {
    display: grid;
    gap: clamp(24px, 4vw, 40px);
  }

  .strand-tone {
    background: transparent;
    display: flex;
  }

  .strand-tone :global(.strand-section) {
    background-color: inherit;
    background-image: none;
    flex: 1;
  }

  .strand-tone :global(.strand-section)::before,
  .strand-tone :global(.strand-section)::after {
    display: none;
  }

  .tone-rs1 {
    background: rgb(206 212 218);
  }

  .tone-rs2 {
    background: rgb(247 232 232);
  }

  .tone-rs3 {
    background: rgb(226 236 230);
  }

  .tone-rs4 {
    background: rgb(246 232 201);
  }



  .strand-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: clamp(12px, 3vw, 18px);
  }

  @media (min-width: 1200px) {
    .strand-list {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: clamp(12px, 2vw, 20px);
    }
  }

  .rs-media {
    display: grid;
    gap: clamp(18px, 3vw, 28px);
    width: min(100%, var(--max-width));
  }

  .rs-buttons {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 0;
    width: 100%;
  }

  .rs-buttons .button {
    box-shadow: none;
    justify-content: center;
    width: 100%;
    border: none;
    border-radius: 0;
    font-size: 0.65rem;
    letter-spacing: 0.16em;
    padding: 10px 8px;
    text-transform: uppercase;
    background: var(--panel-fill);
    color: var(--panel-muted-2);
    cursor: pointer;
    transition:
      background 0.15s ease,
      color 0.15s ease;
  }

  .rs-buttons .button.rs1 {
    background: rgb(206 212 218);
  }

  .rs-buttons .button.rs2 {
    background: rgb(247 232 232);
  }

  .rs-buttons .button.rs3 {
    background: rgb(226 236 230);
  }

  .rs-buttons .button.rs4 {
    background: rgb(246 232 201);
  }

  .rs-buttons .button:hover,
  .rs-buttons .button.active {
    box-shadow: none;
    background: var(--panel-text);
    color: var(--paper);
    transform: none;
  }

  .rs-buttons .button.active {
    background: var(--panel-text);
    color: var(--paper);
  }

  .rs-buttons .button:hover {
    color: var(--paper);
  }

  .about-image-figure {
    position: relative;
    width: 100%;
    border: none;
    border-radius: 0;
    display: block;
    background: var(--page-bg);
    isolation: isolate;
    aspect-ratio: 16 / 9;
    min-height: clamp(220px, 34vw, 440px);
    overflow: hidden;
  }

  .about-image-figure img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition: none;
    background-color: var(--page-bg);
    mix-blend-mode: multiply;
  }

  .about-image-figure img.active {
    opacity: 1;
  }

  .rs-download {
    display: flex;
    justify-content: flex-end;
  }

  .rs-download-button {
    font-size: 0.75rem;
    padding: 8px 12px;
    letter-spacing: 0.08em;
    text-transform: none;
    text-align: left;
  }

  .rs-download-button:hover,
  .rs-download-button:focus-visible {
    background: var(--panel-text);
    color: var(--paper);
  }

  @media (max-width: 700px) {
    .rs-buttons {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .rs-buttons .button:first-child {
      grid-column: 1 / -1;
    }

    .rs-download {
      justify-content: flex-start;
    }

    .rs-download-button {
      font-size: 0.7rem;
      padding: 8px 10px;
    }

    .about-image-figure img {
      transform: scale(1.5);
      transform-origin: center;
    }
  }
</style>
