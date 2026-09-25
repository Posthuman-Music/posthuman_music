<script>
  import CornerAssemblage from "$lib/components/CornerAssemblage.svelte";
  import TeamProfile from "$lib/components/TeamProfile.svelte";
  import TeamProfileDialog from "$lib/components/TeamProfileDialog.svelte";
  import { people } from "$lib/data/people.js";
  import { createDetailSelection } from "$lib/navigation/detail-selection.svelte.js";

  let { headingLevel = 1 } = $props();
  const instanceId = $props.id();
  const headingId = `${instanceId}-advisory-heading`;

  const advisoryBoard = people.filter((person) =>
    person.role.includes("Advisory Board"),
  );

  const selection = createDetailSelection({
    parameter: "person",
    sectionId: "advisory-board",
    resolve: (id) => advisoryBoard.find((person) => person.id === id) ?? null,
  });
</script>

<section class="container advisory-panel section-box" aria-labelledby={headingId}>
  <CornerAssemblage singleCorner="bottom-left" />
  <div class="advisory-content" data-fragment-copy>
    <header class="advisory-heading">
      <svelte:element this={`h${headingLevel}`} class="display advisory-title" id={headingId}>Advisory Board</svelte:element>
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
    </header>

    <div class="advisory-layout">
      <div class="advisory-grid">
        {#each advisoryBoard as person (person.id)}
          <TeamProfile {person} headingLevel={headingLevel + 1} onopen={(profile) => selection.open(profile.id)} />
        {/each}
      </div>
    </div>
  </div>
</section>

{#if selection.value}
  {#key selection.value.id}
  <TeamProfileDialog
    person={selection.value}
    backLabel="Back to Advisory Board"
    onclose={selection.close}
  />
  {/key}
{/if}

<style>
  .advisory-panel {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: clamp(32px, 4vw, 52px);
    padding-block: clamp(36px, 5vw, 64px);
    padding-bottom: clamp(96px, 10vw, 120px);
    background: var(--page-bg);
    color: var(--ink);
    border-radius: 0;
    touch-action: pan-y pinch-zoom;
  }

  .advisory-content {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    gap: inherit;
    width: 100%;
    min-width: 0;
  }

  .advisory-heading {
    display: flex;
    flex-direction: column;
    gap: clamp(20px, 3vw, 30px);
  }

  .advisory-title {
    margin: 0;
    color: var(--ink);
  }

  .advisory-text {
    max-width: 88ch;
    margin: 0;
    color: color-mix(in srgb, var(--ink) 78%, var(--paper));
    font-family: var(--body);
    font-size: 1rem;
    font-weight: 400;
    line-height: 1.75;
  }

  .advisory-layout {
    container-type: inline-size;
    container-name: advisory-layout;
  }

  .advisory-grid {
    --profile-column-gap: clamp(20px, 2.8cqi, 36px);
    /* Three cards at the Team's four-column size, plus the two gaps between them. */
    width: calc(75% - var(--profile-column-gap) / 4);
    margin-inline: auto;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: clamp(36px, 4cqi, 54px) var(--profile-column-gap);
    align-items: stretch;
  }

  .advisory-grid > :global(.team-profile) {
    flex: 0 0 calc((100% - 2 * var(--profile-column-gap)) / 3);
  }

  @container advisory-layout (max-width: 920px) {
    .advisory-grid {
      width: 100%;
    }
  }

  @container advisory-layout (max-width: 660px) {
    .advisory-grid > :global(.team-profile) {
      flex-basis: calc((100% - var(--profile-column-gap)) / 2);
    }
  }

  @container advisory-layout (max-width: 420px) {
    .advisory-grid {
      gap: 34px;
    }

    .advisory-grid > :global(.team-profile) {
      flex-basis: 100%;
    }
  }

  @media (max-width: 700px) {
    .advisory-panel {
      gap: 28px;
      padding-inline: 12px;
    }
  }
</style>
