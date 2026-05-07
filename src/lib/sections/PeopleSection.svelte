<script>
  import PersonCard from "$lib/components/PersonCard.svelte";
  import { people } from "$lib/data/people.js";

  const pi = people.filter((person) => person.role.includes("Principal"));
  const postdocs = people.filter((person) =>
    person.role.includes("Postdoctoral")
  );
  const phds = people.filter((person) => person.role.includes("Doctoral"));
  const advisoryBoard = people.filter((person) =>
    person.role.includes("Advisory Board")
  );
</script>

<section id="core-team" class="scroll-panel">
  <div class="container people-panel section-box anim-surface">
    <h1 class="display people-title">Team</h1>
    <p class="subtitle">
      An international team spanning composition, philosophy, digital media
      studies, and computer science.
    </p>
    <div class="team-section">
      <div class="grid two">
        {#each pi as person (person.id)}
          <PersonCard {person} layout="standard" />
        {/each}
      </div>
    </div>
    <div class="team-section">
      <div class="grid two">
        {#each postdocs as person (person.id)}
          <PersonCard {person} layout="standard" />
        {/each}
      </div>
    </div>
    <div class="team-section">
      <div class="grid two">
        {#each phds as person (person.id)}
          <PersonCard {person} layout="standard" />
        {/each}
      </div>
    </div>
  </div>
</section>

<section id="advisory-board" class="scroll-panel">
  <div class="container people-panel section-box anim-surface">
    <h1 class="display people-title">Advisory Board</h1>
    <p class="advisory-text">
      The Advisory Board acts as an external oversight and steering body for the
      whole programme. It provides ongoing expert guidance and feedback as the
      work develops, helping the team make informed decisions and adjust
      direction in response to rapid technological change and emerging ethical
      issues around AI and blockchain in music. The Board also supports ethical
      governance by bringing in specialist expertise (e.g., AI ethics, music
      rights, posthuman philosophy) to guide questions of authorship and rights,
      human–AI agency, and fair compensation in blockchain-based distribution,
      and to underpin ethical audits and the drafting of ethical guidelines. In
      addition, it contributes legal and regulatory expertise to help mitigate
      compliance risks. The Advisory Board is also part of the project’s internal
      quality control: outputs are reviewed internally, including by the Board,
      before being made public. Practically, it is constituted as a group of six
      external experts (covering technical, ethical, and juridical domains) and
      meets semi-annually, primarily online, and may also participate in planned
      activities such as workshops with invited key theorists.
    </p>
    <div class="grid two">
      {#each advisoryBoard as person (person.id)}
        <PersonCard {person} layout="advisory" />
      {/each}
    </div>
  </div>
</section>

<style>
  .people-panel {
    display: flex;
    flex-direction: column;
    gap: clamp(18px, 3vw, 30px);
    max-width: var(--max-width);
    margin: 0;
  }

  .people-title {
    margin: 0;
  }

  .team-section {
    display: flex;
    flex-direction: column;
    gap: 24px;
    margin: 0;
  }

  .team-section + .team-section {
    margin-top: 24px;
  }

  .advisory-text {
    font-size: 1.12rem;
    color: var(--panel-muted);
  }
</style>
