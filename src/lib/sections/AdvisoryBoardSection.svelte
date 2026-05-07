<script>
  import { fade } from "svelte/transition";
  import PersonCard from "$lib/components/PersonCard.svelte";
  import { people } from "$lib/data/people.js";

  const advisoryBoard = people.filter((person) =>
    person.role.includes("Advisory Board"),
  );

  let activePerson = null;

  const getDisplayName = (person) => person.displayName ?? person.name;
  const getDisplayPhoto = (person) => person.displayPhoto ?? person.photo;
  const getInitials = (person) => {
    const name = person.displayInitials ?? getDisplayName(person);
    return name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("");
  };

  const openModal = (person) => {
    activePerson = person;
  };

  const closeModal = () => {
    activePerson = null;
  };

  $: if (typeof document !== "undefined") {
    document.documentElement.style.overflow = activePerson ? "hidden" : "";
  }
</script>

<section class="container advisory-panel section-box anim-surface">
  <h1 class="display advisory-title">Advisory Board</h1>
  <p class="advisory-text">
    The members of the Advisory Board bring expertise in topics that are
    central and/or adjacent to the Posthuman Music project. As the project
    develops, they can provide a sounding board for the discussion of key
    artistic, conceptual, ethical, or legal issues. This can help the project
    team navigate emerging philosophical, aesthetic, socio-economic, and
    technical challenges involving music and emerging technologies. The
    Advisory Board is also invited to participate in selected activities
    throughout the project duration.
  </p>
  <div class="advisory-grid">
    {#each advisoryBoard as person (person.id)}
      <button
        class="advisory-tile"
        type="button"
        aria-label={`Open profile for ${getDisplayName(person)}`}
        on:click={() => openModal(person)}
      >
        <div class="advisory-photo">
          {#if getDisplayPhoto(person)}
            <img src={getDisplayPhoto(person)} alt={getDisplayName(person)} />
          {:else}
            <div class="advisory-placeholder" aria-hidden="true">
              {getInitials(person)}
            </div>
          {/if}
        </div>
        <div class="advisory-name">{getDisplayName(person)}</div>
      </button>
    {/each}
  </div>
</section>

{#if activePerson}
  <div
    class="modal-backdrop"
    role="presentation"
    on:click={closeModal}
    transition:fade={{ duration: 160 }}
  >
    <div
      class="modal-panel"
      role="dialog"
      aria-modal="true"
      tabindex="-1"
      on:click|stopPropagation
      on:keydown={(event) => event.key === "Escape" && closeModal()}
      transition:fade={{ duration: 160 }}
    >
      <PersonCard person={activePerson} layout="advisory" />
      <div class="modal-header">
        <button class="button modal-close" type="button" on:click={closeModal}>
          Back to Advisory Board
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .advisory-panel {
    display: flex;
    flex-direction: column;
    gap: clamp(18px, 3vw, 30px);
    max-width: var(--max-width);
    margin: 0;
    color: #000000;
  }

  .advisory-title {
    margin: 0;
  }

  .advisory-text {
    font-size: 1.12rem;
    color: #000000;
  }

  .advisory-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(200px, 1fr));
    gap: clamp(16px, 3vw, 28px);
  }

  .advisory-tile {
    border: none;
    background: transparent;
    text-align: left;
    padding: 0;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .advisory-tile:focus-visible {
    outline: 2px solid var(--panel-text);
    outline-offset: 4px;
  }

  .advisory-photo {
    width: 100%;
    aspect-ratio: 1 / 1;
    background: var(--panel-fill);
    display: grid;
    place-items: center;
    overflow: hidden;
  }

  .advisory-photo img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition:
      filter 0.2s ease,
      opacity 0.2s ease;
  }

  .advisory-tile:hover .advisory-photo img {
    filter: brightness(1.08);
    opacity: 0.92;
  }

  .advisory-tile:hover .advisory-photo {
    background: rgba(255, 255, 255, 0.08);
  }

  .advisory-placeholder {
    font-family: var(--display);
    font-size: clamp(1.6rem, 3vw, 2.4rem);
    color: var(--panel-text);
  }

  .advisory-name {
    font-size: clamp(1rem, 2vw, 1.35rem);
    font-family: var(--display);
    color: var(--panel-text);
  }

  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1400;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: clamp(18px, 4vw, 48px);
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(2px);
    overflow-y: auto;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
  }

  .modal-panel {
    width: min(920px, 90vw);
    max-height: none;
    overflow: visible;
    overflow-x: hidden;
    -webkit-overflow-scrolling: touch;
    padding: clamp(2px, 3vw, 28px);
    background: #fdfdfd;
    background-image: none;
    box-shadow: var(--shadow-soft);
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .modal-close {
    align-self: flex-start;
  }

  .modal-header {
    padding: 0;
    background: #fdfdfd;
    background-image: none;
    box-shadow: none;
    width: fit-content;
    align-self: flex-end;
  }

  @media (max-width: 900px) {
    .advisory-grid {
      grid-template-columns: repeat(2, minmax(140px, 1fr));
    }

    :global(.modal-panel .person-card),
    :global(.modal-panel .person-card.advisory) {
      display: flex;
      flex-direction: column;
      gap: 16px;
      align-items: flex-start;
    }

    :global(.modal-panel .person-card .portrait),
    :global(.modal-panel .person-card.advisory .portrait) {
      width: min(240px, 70vw);
      height: min(240px, 70vw);
      aspect-ratio: auto;
      align-self: center;
    }

    .modal-backdrop {
      align-items: flex-start;
    }

    .modal-panel {
      max-height: calc(100vh - 40px);
      overflow-y: auto;
      overflow-x: hidden;
    }
  }
</style>
