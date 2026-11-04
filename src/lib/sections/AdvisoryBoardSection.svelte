<script>
  import PageEyebrow from "$lib/components/PageEyebrow.svelte";
  import TeamProfile from "$lib/components/TeamProfile.svelte";
  import TeamProfileDialog from "$lib/components/TeamProfileDialog.svelte";
  import { people } from "$lib/data/people.js";
  import { createDetailSelection } from "$lib/navigation/detail-selection.svelte.js";

  // embedded: folded into the Team page under its own h2, as on the canvas.
  let { headingLevel = 1, embedded = false } = $props();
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

<section class="container advisory-panel section-box" class:embedded id={embedded ? "advisory-board" : undefined} aria-labelledby={headingId}>
  <div class="advisory-content">
    <header class="advisory-heading">
      <hgroup class="page-head">
        {#if embedded}
          <!-- The visible label repeats the heading, so it is hidden from assistive tech. -->
          <p class="board-eyebrow" aria-hidden="true">Advisory Board</p>
        {:else}
          <PageEyebrow />
        {/if}
        <svelte:element this={`h${headingLevel}`} class={embedded ? "board-title" : "display advisory-title"} id={headingId}>Advisory Board</svelte:element>
      </hgroup>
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

    <div class="advisory-grid">
      {#each advisoryBoard as person (person.id)}
        <TeamProfile {person} variant="board" headingLevel={headingLevel + 1} onopen={(profile) => selection.open(profile.id)} />
      {/each}
    </div>
  </div>
</section>

{#if selection.value}
  {#key selection.value.id}
  <TeamProfileDialog
    person={selection.value}
    backLabel={embedded ? "Back to Team" : "Back to Advisory Board"}
    onclose={selection.close}
  />
  {/key}
{/if}

<style>
  .advisory-panel {
    position: relative;
    display: flex;
    flex-direction: column;
    padding-block: 110px 96px;
    background: var(--page-bg);
    color: var(--ink);
    border-radius: 0;
    touch-action: pan-y pinch-zoom;
  }

  .advisory-panel.embedded {
    margin-top: 48px;
    padding-block: 0;
  }

  .advisory-content {
    display: flex;
    flex-direction: column;
    gap: 40px;
    width: 100%;
    min-width: 0;
  }

  .advisory-heading {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .advisory-title {
    margin: 0;
    color: var(--ink);
  }

  .board-eyebrow {
    margin: 0;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--accent);
  }

  .board-title {
    margin: 0;
    font-family: var(--display);
    font-size: clamp(40px, 7vw, 56px);
    font-weight: 300;
    line-height: 1;
    letter-spacing: -0.015em;
    color: var(--ink-strong);
  }

  .advisory-text {
    max-width: 760px;
    margin: 0;
    color: var(--ink-muted);
    font-family: var(--body);
    font-size: 17px;
    font-weight: 400;
    line-height: 1.7;
  }

  .advisory-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: 40px 24px;
  }

  @media (max-width: 900px) {
    .advisory-panel {
      padding-block: 56px 72px;
    }

    .advisory-grid {
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 32px 16px;
    }
  }
</style>
