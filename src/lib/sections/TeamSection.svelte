<script>
  import PageEyebrow from "$lib/components/PageEyebrow.svelte";
  import AdvisoryBoardSection from "$lib/sections/AdvisoryBoardSection.svelte";
  import { SHOW_ADVISORY_BOARD } from "$lib/config/site-flags.js";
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
    "doctoral-ilpo-jauhiainen",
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
  <hgroup class="page-head">
    <PageEyebrow />
    <svelte:element this={`h${headingLevel}`} class="display team-title" id={headingId}>Team</svelte:element>
  </hgroup>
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
  <p class="selection-announcement" role="status">
    {selectedResearch
      ? `Highlighting researchers connected to Research Strand ${Number(selectedResearch.id)}: ${selectedResearch.title}.`
      : "All team profiles are shown."}
  </p>
  {#if SHOW_ADVISORY_BOARD}
    <AdvisoryBoardSection headingLevel={headingLevel + 1} embedded />
  {/if}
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
    gap: 64px;
    padding-block: 110px 96px;
    background: var(--page-bg);
    color: var(--ink);
    border-radius: 0;
  }

  .team-title {
    margin: 0;
    color: var(--ink);
  }

  .team-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 48px 24px;
    align-items: start;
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

  @media (max-width: 900px) {
    .team-panel {
      gap: 40px;
      padding-block: 56px 72px;
    }

    .team-grid {
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 36px 16px;
    }
  }
</style>
