<section class="container about-panel section-box anim-surface">
  <h1 class="display about-title">About</h1>
  <div class="intro-text">
    <p>
      Artificial Intelligence and blockchain technologies are becoming
      increasingly intertwined with human creativity, leading to novel forms of
      ‘posthuman’ musical expression that decentralise traditional notions of
      creative agency, authorship, ownership, and the ontology of the artwork.
      This poses unprecedented challenges and opportunities for new creative
      practices that need to be investigated, both scholarly and artistically.
    </p>
    <p>
      This project, operating at the intersection of music philosophy and
      emerging technologies, incorporates perspectives from posthumanism and
      assemblage theory to bridge the gap between theoretical discourse and
      emerging creative practices, develop new taxonomies for musical works that
      reflect human-AI collaboration, explore the creative potential of
      blockchain through the creative investigation of smart contracts, and
      contribute to the ethical and aesthetic discourse surrounding posthuman
      creativity.
    </p>
    <p>
      Posthuman Music is an ERC Advanced Grant led by Paulo de Assis and funded
      by the European Research Council under the EU Horizon Europe research and
      innovation programme (Grant Agreement No. 101200558).
    </p>
  </div>
</section>

<style>
  .about-panel {
    display: flex;
    flex-direction: column;
    gap: clamp(20px, 4vw, 36px);
    max-width: var(--max-width);
    min-height: 100vh;
    justify-content: center;
    background: var(--page-bg);
    background-image: none;
  }

  .about-panel::before,
  .about-panel::after {
    display: none;
  }

  .about-title {
    margin: 0;
  }

  .intro-text {
    display: grid;
    gap: 18px;
    max-width: min(100%, var(--max-width));
  }

  .intro-text p {
    font-size: 1.3rem;
    color: var(--panel-muted);
  }
</style>
