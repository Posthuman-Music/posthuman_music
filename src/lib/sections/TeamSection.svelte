<script>
  import TeamProfile from "$lib/components/TeamProfile.svelte";
  import TeamProfileDialog from "$lib/components/TeamProfileDialog.svelte";
  import { people } from "$lib/data/people.js";
  import { strands } from "$lib/data/strands.js";
  import { createDetailSelection } from "$lib/navigation/detail-selection.svelte.js";

  let { headingLevel = 1 } = $props();
  const instanceId = $props.id();
  const headingId = `${instanceId}-team-heading`;

  const teamOrder = [
    "pi-paulo-de-assis",
    "postdoc-1",
    "postdoc-2",
    "doctoral-alicia-reyes",
    "doctoral-majella-clarke",
    "doctoral-massimiliano-cerioni",
    "doctoral-eveline-vervliet",
    "doctoral-rhiza",
  ];
  const team = teamOrder.map((id) => people.find((person) => person.id === id)).filter(Boolean);

  const selection = createDetailSelection({
    parameter: "person",
    sectionId: "team",
    resolve: (id) => team.find((person) => person.id === id && !person.profilePending) ?? null,
  });
  let hoveredStrand = $state(null);
  let selectedStrand = $state(null);
  const activeStrand = $derived(hoveredStrand ?? selectedStrand);
  const selectedResearch = $derived(strands.find((strand) => strand.id === selectedStrand));

  function enterStrand(id) {
    hoveredStrand = id;
  }

  function leaveStrand(id) {
    if (hoveredStrand === id) hoveredStrand = null;
  }

  function selectStrand(id) {
    selectedStrand = selectedStrand === id ? null : id;
  }
</script>

<section class="container team-panel section-box" aria-labelledby={headingId}>
  <svelte:element this={`h${headingLevel}`} class="display team-title" id={headingId}>Team</svelte:element>
  <div class="team-layout">
    <div class="team-grid">
      {#each team as person (person.id)}
        <TeamProfile
          {person}
          headingLevel={headingLevel + 1}
          {activeStrand}
          {selectedStrand}
          onopen={(profile) => selection.open(profile.id)}
          onStrandEnter={enterStrand}
          onStrandLeave={leaveStrand}
          onStrandSelect={selectStrand}
        />
      {/each}
    </div>
  </div>
  <p class="selection-announcement" role="status">
    {selectedResearch
      ? `Highlighting researchers connected to Research Strand ${Number(selectedResearch.id)}: ${selectedResearch.title}.`
      : "All team profiles are shown."}
  </p>
</section>

{#if selection.value}
  {#key selection.value.id}
    <TeamProfileDialog person={selection.value} onclose={selection.close} />
  {/key}
{/if}

<style>
  .team-panel {
    display: flex;
    flex-direction: column;
    gap: clamp(32px, 4vw, 52px);
    padding-block: clamp(36px, 5vw, 64px);
    background: var(--page-bg);
    color: var(--ink);
    border-radius: 0;
  }

  .team-title {
    margin: 0;
    color: var(--ink);
  }

  .team-layout {
    container-type: inline-size;
    container-name: team-layout;
  }

  .team-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: clamp(36px, 4cqi, 54px) clamp(20px, 2.8cqi, 36px);
    align-items: stretch;
  }

  .selection-announcement {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @container team-layout (max-width: 920px) {
    .team-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @container team-layout (max-width: 660px) {
    .team-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @container team-layout (max-width: 420px) {
    .team-grid {
      grid-template-columns: minmax(0, 1fr);
      gap: 34px;
    }
  }

  @media (max-width: 700px) {
    .team-panel {
      gap: 28px;
      padding-inline: 12px;
    }
  }
</style>
