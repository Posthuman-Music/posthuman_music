<script>
  import PersonCard from "$lib/components/PersonCard.svelte";
  import { people } from "$lib/data/people.js";

  const pi = people.filter((person) => person.role.includes("Principal"));
  const postdocs = people.filter((person) =>
    person.role.includes("Postdoctoral")
  );
  const phds = people.filter((person) => person.role.includes("Doctoral"));
</script>

<section class="container team-panel section-box anim-surface">
  <h1 class="display team-title">Team</h1>
  <div class="team-section">
    <div class="team-list">
      {#each pi as person (person.id)}
        <PersonCard {person} layout="standard" />
      {/each}
    </div>
  </div>
  <div class="team-section">
    <div class="team-list">
      {#each postdocs as person (person.id)}
        <PersonCard {person} layout="standard" />
      {/each}
    </div>
  </div>
  <div class="team-section">
    <div class="team-list">
      {#each phds as person (person.id)}
        <PersonCard {person} layout="standard" />
      {/each}
    </div>
  </div>
</section>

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

  .team-section {
    display: flex;
    flex-direction: column;
    gap: 24px;
    margin: 0;
  }

  .team-list {
    display: grid;
    grid-template-columns: 1fr;
    gap: clamp(18px, 3vw, 28px);
  }

  .team-section + .team-section {
    margin-top: 24px;
  }
</style>
