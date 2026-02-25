<script>
  import { fade } from "svelte/transition";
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
  let activeStrand = $state(null);

  const strandPopupContent = {
    "01": {
      title: "Research Strand 1. Posthumanism and Assemblage Theory",
      paragraphs: [
        "This research strand explores the intersection of posthumanism and assemblage theory in relation to emerging digital musical practices, particularly AI and blockchain based. As music undergoes a significant transition into the algorithmic and posthuman-agential realm, there is a critical need for new philosophical frameworks to understand, situate and guide these changes.",
        "This line of research will investigate how posthuman perspectives and assemblage theory can offer insights into the evolving relationships between human and nonhuman agents in musical creation, challenging traditional notions of authorship, agency, and the work-concept.",
        "By examining the implications of AI, blockchain, and other digital technologies on musical practices, this strand aims to develop new theoretical models that can address the complex assemblages of human and nonhuman elements in contemporary music-making.",
      ],
      questionsTitle: "RS1 - Research Questions",
      questions: [
        "How can posthumanist perspectives inform our understanding of agency and creativity in AI-enhanced musical practices?",
        "In what ways does assemblage theory offer new models for conceptualizing musical works in the digital age?",
        "How do emerging technologies like AI and blockchain challenge and reshape traditional notions of the artwork and its constitutive parts?",
        "How do emerging technologies like AI and blockchain challenge and reshape traditional notions of the artwork and its constitutive parts?",
      ],
    },
    "02": {
      title: "Research Strand 2. Decentralized Creativity: algorithmic Agency",
      paragraphs: [
        "This research strand will examine how artificial intelligence and blockchain technologies are reshaping artistic practices, cultural production, and notions of creativity from the perspective of digital media studies.",
        "Building on recent scholarship exploring the critical and disruptive potential of AI art (Catlow et al 2017; O'Dair 2021; O'Dwyer 2017; Whitaker 2019; Zeilinger 2022b), this strand will investigate how these technologies enable new forms of distributed authorship and challenge traditional intellectual property regimes.",
        "Of particular interest is how AI and blockchain afford tactical interventions (Zeilinger 2022b) that can destabilize conventional ideas of human creative agency and ownership of cultural works.",
        "This strand will develop new theoretical frameworks and methodologies for analyzing AI/blockchain art projects as 'posthumanist agential assemblages' (Zeilinger 2022b) that redistribute creative agency across human and nonhuman actors.",
        "By studying emerging practices at the intersection of AI, blockchain, and the arts, this research aims to shed light on broader societal implications of these technologies and contribute to debates around the future governance of artificial intelligence and digital assets in cultural domains.",
      ],
      questionsTitle: "RS2 - Research Questions",
      questions: [
        "How do AI and blockchain technologies enable new forms of distributed authorship and creative agency in artistic practices?",
        "In what ways do AI/blockchain art projects challenge existing intellectual property regimes and notions of cultural ownership?",
        "What new theoretical frameworks and methodologies are needed to analyze AI and blockchain-based artworks as posthuman agential assemblages?",
        "How might the context-specific (tactical) use of AI and blockchain in art point towards alternative models for governing these technologies in wider cultural and economic spheres?",
      ],
    },
    "03": {
      title: "Research Strand 3: New Creative Practices with AI and Blockchain",
      paragraphs: [
        "Research Strand 3 addresses creative challenges and opportunities posed by AI and blockchain for music. As traditional notions of composition and performance become increasingly inadequate in the face of these emerging technologies, this RS explores novel forms of collaboration between human composers and AI agents, aiming to enhance creative processes and redefine artistic agency.",
        "In close collaboration with RS4, this strand will conduct practice-based research on four main topics: (1) Generative AI, exploring human-AI collaborative composition; (2) Generative NFTs, examining dynamic digital assets; (3) Algorithmic Workflows, integrating AI and blockchain into traditional practices; (4) Particalisation of Music, investigating the deconstruction and reassembly of musical works.",
      ],
      questionsTitle: "RS3 - Research Questions",
      questions: [
        "How could musical works be deconstructed and reassembled to accommodate the fluid and dynamic potential of new technologies?",
        "What frameworks and workflows could be developed to integrate AI-generated and blockchain content into traditional music practices?",
        "How can the creation of dynamic digital assets on the blockchain influence creative music practices?",
      ],
    },
    "04": {
      title: "Research Strand 4 - Creative Lab",
      paragraphs: [
        "This experimental research strand will focus on generative art, including AI tools and blockchain's smart contracts as part of the generative process. Beyond investigations on the role of AI in tasks such as classification, recommendation, or plagiarism detection, we will focus on the creative potentials of AI as a proactive and generative agent in music composition.",
        "The researchers involved in this RS will be composers and sound artists with excellent knowledge of coding and AI tools. The inclusion of Generative AI made by composers as central part of the research enables a critical and creative examination of the notions of creativity and authorship in the digital age, challenging existing paradigms and considering whether AI can exhibit true creativity, or if it simply reconfigures human creative outputs through sophisticated algorithmic processes.",
        "This exploration is essential for articulating the future roles of composers and musicians in an increasingly technologically fully-integrated landscape.",
        "While the project will remain stylistically agnostic and open to diverse musical languages, the core research team is particularly trained in Western notated art music, which will be critically examined as a starting point for the investigations.",
      ],
      questionsTitle: "RS4 Starting Research Questions",
      questions: [
        "How can AI and blockchain technologies be integrated to create new forms of generative music that exhibit posthuman agency?",
        'In what ways do smart contracts on the blockchain enable the creation of evolving, "living" musical works that challenge traditional notions of authorship and ownership?',
        "What new creative methodologies emerge when composers become designers of AI and blockchain-based generative systems?",
        'How might the concept of "blockchain vitalism" be applied to create musical works that autonomously evolve and interact with human audiences?',
        "What are the ethical and aesthetic implications of distributing creative agency between human composers, AI systems, and blockchain networks in music creation?",
      ],
    },
  };

  const toneClassFor = (strand) =>
    strand.id === "01"
      ? "tone-rs1"
      : strand.id === "02"
        ? "tone-rs2"
        : strand.id === "03"
          ? "tone-rs3"
          : "tone-rs4";

  const openStrandModal = (strand) => {
    activeStrand = strand;
  };

  const closeStrandModal = () => {
    activeStrand = null;
  };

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

  $effect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.style.overflow = activeStrand ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  });
</script>

<section class="container strands-panel section-box anim-surface">
  <h1 class="display strands-title">Research Strands</h1>

  <div class="strand-list" aria-label="Research strands">
    {#each strands as strand (strand.slug)}
      <div
        class={`strand-tone ${toneClassFor(strand)}`}
      >
        <StrandSection {strand} />
        <button
          class="strand-open"
          type="button"
          aria-label={`Open details for Research Strand ${strand.id}: ${strand.title}`}
          onclick={() => openStrandModal(strand)}
        ></button>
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
        Printable leaflet of the project (PDF)
      </a>
    </div>
  </div>
</section>

{#if activeStrand}
  {@const modalContent = strandPopupContent[activeStrand.id]}
  <div
    class="rs-modal-backdrop"
    role="presentation"
    onclick={closeStrandModal}
    transition:fade={{ duration: 160 }}
  >
    <div
      class="rs-modal-panel"
      role="dialog"
      aria-modal="true"
      aria-label={`${modalContent?.title ?? activeStrand.title} details`}
      tabindex="-1"
      onclick={(event) => event.stopPropagation()}
      onkeydown={(event) => event.key === "Escape" && closeStrandModal()}
      transition:fade={{ duration: 160 }}
    >
      <div class="rs-modal-header">
        <button class="button rs-modal-close" type="button" onclick={closeStrandModal}>
          Back to Research Strands
        </button>
      </div>

      <article class={`rs-modal-card ${toneClassFor(activeStrand)}`}>
        <p class="rs-modal-eyebrow">Research Strand {activeStrand.id}</p>
        <h2 class="rs-modal-title">{modalContent?.title ?? activeStrand.title}</h2>
        <div class="rs-modal-meta">
          <p class="rs-modal-lead-label">{activeStrand.leadLabel ?? "Lead researcher"}</p>
          <p class="rs-modal-lead">{activeStrand.lead}</p>
        </div>

        {#if modalContent}
          <div class="rs-modal-content">
            {#each modalContent.paragraphs as paragraph}
              <p>{paragraph}</p>
            {/each}

            <h3>{modalContent.questionsTitle}</h3>
            <ul>
              {#each modalContent.questions as question}
                <li>{question}</li>
              {/each}
            </ul>
          </div>
        {/if}
      </article>
    </div>
  </div>
{/if}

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
    position: relative;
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

  .strand-open {
    position: absolute;
    inset: 0;
    border: none;
    background: transparent;
    cursor: pointer;
    z-index: 2;
  }

  .strand-open:focus-visible {
    outline: 2px solid #000000;
    outline-offset: 4px;
  }

  .strand-tone:hover :global(.strand-section) {
    filter: brightness(1.02);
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

  .rs-modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1400;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: clamp(18px, 4vw, 48px);
    background: rgba(0, 0, 0, 0.45);
    backdrop-filter: blur(2px);
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
  }

  .rs-modal-panel {
    width: min(980px, 92vw);
    background: #fdfdfd;
    box-shadow: var(--shadow-soft);
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: clamp(18px, 3vw, 28px);
    overflow-x: hidden;
  }

  .rs-modal-header {
    display: flex;
    justify-content: flex-end;
    background: #fdfdfd;
  }

  .rs-modal-close {
    align-self: flex-start;
  }

  .rs-modal-card {
    padding: clamp(18px, 3vw, 28px);
    display: flex;
    flex-direction: column;
    gap: 14px;
    color: #000000;
    box-shadow: var(--shadow-soft);
  }

  .rs-modal-eyebrow {
    margin: 0;
    font-family: var(--mono);
    font-size: 0.8rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: #000000;
  }

  .rs-modal-title {
    margin: 0;
    font-family: var(--display);
    font-size: clamp(1.2rem, 2vw, 2rem);
    line-height: 1.15;
  }

  .rs-modal-meta {
    display: grid;
    gap: 4px;
    margin-bottom: 4px;
  }

  .rs-modal-lead-label {
    margin: 0;
    font-family: var(--mono);
    font-size: 0.72rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: #000000;
  }

  .rs-modal-lead {
    margin: 0;
    font-family: var(--display);
    font-size: clamp(0.95rem, 1.4vw, 1.2rem);
    letter-spacing: 0.03em;
    text-transform: uppercase;
  }

  .rs-modal-content {
    display: flex;
    flex-direction: column;
    gap: 14px;
    overflow-wrap: anywhere;
  }

  .rs-modal-content p,
  .rs-modal-content h3,
  .rs-modal-content ul {
    margin: 0;
  }

  .rs-modal-content p {
    font-size: clamp(0.95rem, 1.25vw, 1.08rem);
    line-height: 1.55;
  }

  .rs-modal-content h3 {
    margin-top: 4px;
    font-family: var(--display);
    font-size: clamp(0.95rem, 1.3vw, 1.15rem);
    letter-spacing: 0.04em;
  }

  .rs-modal-content ul {
    list-style: disc;
    list-style-position: outside;
    padding-left: 1.2rem;
    display: grid;
    gap: 8px;
  }

  .rs-modal-content li {
    display: list-item;
    font-size: clamp(0.94rem, 1.2vw, 1.04rem);
    line-height: 1.45;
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
      transform: scale(1.2);
      transform-origin: center;
    }

    .rs-modal-backdrop {
      align-items: flex-start;
      padding: 16px;
    }

    .rs-modal-panel {
      width: 100%;
      max-height: calc(100vh - 32px);
      overflow-y: auto;
      overflow-x: hidden;
      padding: 14px;
      gap: 12px;
    }

    .rs-modal-card {
      padding: 14px;
      gap: 10px;
    }

    .rs-modal-title {
      font-size: clamp(1rem, 4.4vw, 1.25rem);
    }

    .rs-modal-lead {
      font-size: 0.92rem;
      letter-spacing: 0.02em;
    }

    .rs-modal-content {
      gap: 10px;
    }

    .rs-modal-content p,
    .rs-modal-content li {
      font-size: 0.92rem;
      line-height: 1.45;
    }

    .rs-modal-content h3 {
      font-size: 0.95rem;
      line-height: 1.25;
    }
  }
</style>
