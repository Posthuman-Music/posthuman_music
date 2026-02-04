<script>
  import EventCard from "$lib/components/EventCard.svelte";
  import { events } from "$lib/data/events.js";

  const upcoming = events.filter((event) => event.status === "upcoming");
  const past = events.filter((event) => event.status === "past");
</script>

<section class="container events-panel section-box anim-surface">
  <h1 class="display">Events</h1>
  <div class="events-section">
    <h2 class="title">Upcoming</h2>
    <div class="grid events-grid">
      {#each upcoming as event (event.title)}
        <EventCard {event} />
      {/each}
    </div>
  </div>

  {#if past.length}
    <div class="events-section">
      <h2 class="title">Past</h2>
      <div class="grid events-grid">
        {#each past as event (event.title)}
          <EventCard {event} />
        {/each}
      </div>
    </div>
  {/if}
</section>

<style>
  .events-panel {
    display: flex;
    flex-direction: column;
    gap: clamp(18px, 3vw, 30px);
    max-width: var(--max-width);
  }

  .events-title {
    font-size: clamp(1.55rem, 2.9vw, 2.35rem);
    letter-spacing: 0.08em;
  }

  .events-section {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  .events-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 1000px) {
    .events-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 640px) {
    .events-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
