<script>
  import { fade } from "svelte/transition";
  import PersonCard from "$lib/components/PersonCard.svelte";
  import { people } from "$lib/data/people.js";

  const pi = people.filter((person) => person.role.includes("Principal"));
  const postdocs = people.filter((person) =>
    person.role.includes("Postdoctoral"),
  );
  const phds = people.filter((person) => person.role.includes("Doctoral"));

  let activePerson = null;

  const getDisplayName = (person) => person.displayName ?? person.name;
  const getDisplayPhoto = (person) => person.displayPhoto ?? person.photo;
  const getDisplayPhotoPosition = (person) =>
    person.displayPhotoPosition ?? person.photoPosition ?? "center";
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

<section class="container team-panel section-box anim-surface">
  <h1 class="display team-title">Team</h1>
  <div class="team-grid">
    {#each [...pi, ...postdocs] as person (person.id)}
      <button
        class="team-tile"
        data-person-id={person.id}
        type="button"
        aria-label={`Open profile for ${getDisplayName(person)}`}
        on:click={() => openModal(person)}
      >
        <div class="team-photo">
          {#if getDisplayPhoto(person)}
            <img
              src={getDisplayPhoto(person)}
              alt={getDisplayName(person)}
              style={`object-position: ${getDisplayPhotoPosition(person)}`}
            />
          {:else}
            <div class="team-placeholder" aria-hidden="true">
              {getInitials(person)}
            </div>
          {/if}
        </div>
        <div class="team-name">{getDisplayName(person)}</div>
      </button>
    {/each}
  </div>

  <div class="team-grid team-grid--secondary">
    {#each phds as person (person.id)}
      <button
        class="team-tile"
        data-person-id={person.id}
        type="button"
        aria-label={`Open profile for ${getDisplayName(person)}`}
        on:click={() => openModal(person)}
      >
        <div class="team-photo">
          {#if getDisplayPhoto(person)}
            <img
              src={getDisplayPhoto(person)}
              alt={getDisplayName(person)}
              style={`object-position: ${getDisplayPhotoPosition(person)}`}
            />
          {:else}
            <div class="team-placeholder" aria-hidden="true">
              {getInitials(person)}
            </div>
          {/if}
        </div>
        <div class="team-name">{getDisplayName(person)}</div>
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
      <PersonCard person={activePerson} layout="standard" />
      <div class="modal-header">
        <button class="button modal-close" type="button" on:click={closeModal}>
          Back to Team
        </button>
      </div>
    </div>
  </div>
{/if}

<style>
  .team-panel {
    display: flex;
    flex-direction: column;
    gap: clamp(18px, 3vw, 30px);
    max-width: var(--max-width);
    margin: 0;
  }

  .team-title {
    margin: 0;
  }

  .team-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(200px, 1fr));
    gap: clamp(16px, 3vw, 28px);
  }

  .team-grid--secondary {
    grid-template-columns: repeat(3, minmax(200px, 1fr));
  }

  .team-tile {
    border: none;
    background: transparent;
    text-align: left;
    padding: 0;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .team-tile:focus-visible {
    outline: 2px solid var(--panel-text);
    outline-offset: 4px;
  }

  .team-photo {
    width: 100%;
    aspect-ratio: 1 / 1;
    background: var(--panel-fill);
    display: grid;
    place-items: center;
    overflow: hidden;
  }

  .team-photo img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition:
      filter 0.2s ease,
      opacity 0.2s ease;
  }

  .team-tile[data-person-id="postdoc-1"] .team-photo img {
    object-position: 50% 10%;
  }

  .team-tile:hover .team-photo img {
    filter: brightness(1.08);
    opacity: 0.92;
  }

  .team-tile:hover .team-photo {
    background: rgba(255, 255, 255, 0.08);
  }

  .team-placeholder {
    font-family: var(--display);
    font-size: clamp(1.6rem, 3vw, 2.4rem);
    color: var(--panel-text);
  }

  .team-name {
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
    background: rgba(0, 0, 0, 0.45);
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
    padding: clamp(18px, 3vw, 28px);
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
    .team-grid,
    .team-grid--secondary {
      grid-template-columns: repeat(2, minmax(140px, 1fr));
    }

    :global(.modal-panel .person-card),
    :global(.modal-panel .person-card.standard) {
      display: flex !important;
      flex-direction: column !important;
      gap: 16px;
      align-items: flex-start;
      grid-template-columns: 1fr !important;
    }

    :global(.modal-panel .person-card .portrait),
    :global(.modal-panel .person-card.standard .portrait) {
      width: min(240px, 70vw);
      height: min(240px, 70vw);
      aspect-ratio: auto;
      align-self: center;
    }

    :global(.modal-panel .person-card .info) {
      width: 100%;
    }

    :global(.modal-panel) {
      -webkit-overflow-scrolling: touch;
    }

    .modal-panel {
      max-height: calc(100vh - 40px);
      overflow-y: auto;
      overflow-x: hidden;
    }
  }
</style>
