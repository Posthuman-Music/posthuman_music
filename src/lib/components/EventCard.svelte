<script>
  import { resolveEventImage } from '$lib/events/images.js';
  import { getResponsiveImage } from '$lib/media/images.js';

  let { event } = $props();
  const image = $derived(getResponsiveImage(resolveEventImage(event.image)));
</script>

<article class="event-card">
  {#if event.image}
    <div class="event-media">
      {#if event.link}
        <a href={event.link} target="_blank" rel="noreferrer noopener" aria-label={`Event details: ${event.title}`}>
          <img src={image.src} srcset={image.srcset} sizes="(max-width: 700px) 90vw, 760px" width={image.width} height={image.height} alt="" loading="lazy" decoding="async" />
        </a>
      {:else}
        <img src={image.src} srcset={image.srcset} sizes="(max-width: 700px) 90vw, 760px" width={image.width} height={image.height} alt="" loading="lazy" decoding="async" />
      {/if}
    </div>
  {/if}

  <div class="event-copy">
    {#if event.type}<p class="event-type">{event.type}</p>{/if}
    <h2 class="event-title">
      {#if event.link}
        <a href={event.link} target="_blank" rel="noreferrer noopener">
          {event.title}<span class="title-arrow" aria-hidden="true"> ↗</span>
        </a>
      {:else}
        {event.title}
      {/if}
    </h2>
    {#if event.location}<p class="event-location">{event.location}</p>{/if}
    {#if event.summary}<p class="event-summary">{event.summary}</p>{/if}
    {#if event.link}
      <a class="event-details" href={event.link} target="_blank" rel="noreferrer noopener">
        Event details <span aria-hidden="true">↗</span>
      </a>
    {/if}
  </div>
</article>

<style>
  .event-card {
    display: flex;
    flex-direction: column;
    gap: 22px;
    color: var(--ink);
  }

  .event-copy { min-width: 0; }

  .event-card .event-type {
    margin: 0 0 12px;
    color: color-mix(in srgb, var(--ink) 58%, var(--paper));
    font-family: var(--mono);
    font-size: var(--text-meta);
    font-weight: 400;
    line-height: 1.7;
    letter-spacing: 0.025em;
  }

  .event-title {
    margin: 0;
    max-width: 35ch;
    font-family: var(--display);
    font-size: 1.4rem;
    font-weight: 500;
    line-height: 1.27;
    letter-spacing: -0.025em;
    text-wrap: balance;
    overflow-wrap: break-word;
  }

  .event-title a { color: inherit; text-decoration: none; }
  .title-arrow { white-space: nowrap; font-family: var(--body); font-size: 0.75em; }
  .event-title a:hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 5px; }

  .event-card .event-location {
    margin: 14px 0 0;
    color: color-mix(in srgb, var(--ink) 62%, var(--paper));
    font-family: var(--body);
    font-size: var(--text-meta);
    font-weight: 400;
    line-height: 1.6;
  }

  .event-card .event-summary {
    max-width: 66ch;
    margin: 14px 0 0;
    color: color-mix(in srgb, var(--ink) 82%, var(--paper));
    font-family: var(--body);
    font-size: 1.08rem;
    font-weight: 400;
    line-height: 1.75;
  }

  .event-details {
    display: inline-flex;
    align-items: center;
    gap: 12px;
    min-height: 44px;
    margin-top: 12px;
    color: inherit;
    font-size: var(--text-meta);
    text-decoration: underline;
    text-underline-offset: 5px;
  }

  .event-media { min-width: 0; width: 100%; }
  .event-media a { display: block; }
  .event-media img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 10; object-fit: cover; }
  a:focus-visible { outline: 2px solid var(--ink); outline-offset: 5px; }

</style>
