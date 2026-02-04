<script>
  import PersonCard from "$lib/components/PersonCard.svelte";
  import { people } from "$lib/data/people.js";

  const advisoryBoard = people.filter((person) =>
    person.role.includes("Resonance Board")
  );
</script>

<section class="container advisory-panel section-box anim-surface">
  <h1 class="display advisory-title">Resonance Board</h1>
  <p class="advisory-text">
    The Resonance Board offers external guidance and reflection for the project.
    Members advise on ethical, legal, and conceptual questions around AI and
    blockchain in music, and participate in selected activities as the work
    develops. Their role is to provide perspective and expertise that helps the
    team navigate emerging challenges in authorship, agency, rights, and fair
    distribution.
  </p>
  <div class="grid two">
    {#each advisoryBoard as person (person.id)}
      <PersonCard {person} layout="advisory" />
    {/each}
  </div>
</section>

<style>
  .advisory-panel {
    display: flex;
    flex-direction: column;
    gap: clamp(18px, 3vw, 30px);
    max-width: var(--max-width);
    margin: 0;
  }

  .advisory-title {
    margin: 0;
  }

  .advisory-text {
    font-size: 1.12rem;
    color: var(--panel-muted);
  }
</style>
