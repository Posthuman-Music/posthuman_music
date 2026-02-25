<script>
  let { person, layout = "standard" } = $props();
  const displayName = $derived.by(() => person.displayName ?? person.name);
  const displayRole = $derived.by(() => person.displayRole ?? person.role);
	const displayBio = $derived.by(() => person.displayBio ?? person.bio);
	const displayPhoto = $derived.by(() => person.displayPhoto ?? person.photo);
	const displayFocus = $derived.by(() => person.displayFocus ?? person.focus);
	const displayPhotoPosition = $derived.by(() => person.photoPosition ?? 'center');
  const initials = $derived.by(() =>
    (person.displayInitials ?? displayName)
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join(""),
  );
</script>

<article
  class="card person-card anim-surface anim-static"
  class:standard={layout === "standard"}
  class:advisory={layout === "advisory"}
>
  <div class="portrait-block">
    <div class="portrait">
      {#if displayPhoto}
        <img src={displayPhoto} alt={displayName} style:object-position={displayPhotoPosition} />
      {:else}
        <div class="placeholder" aria-hidden="true">{initials}</div>
      {/if}
    </div>
    {#if layout === "standard" && person.photoCredit}
      <p class="photo-credit">{person.photoCredit}</p>
    {/if}
  </div>
  <div class="info">
    <h3>{displayName}</h3>
    <p class="role">{displayRole}</p>
    {#if layout !== "advisory"}
      {#if displayBio}
        <p class="bio">{@html displayBio}</p>
        {#if person.website?.href}
          <a
            class="person-link"
            href={person.website.href}
            target="_blank"
            rel="noreferrer"
          >
            {person.website.label ?? person.website.href}
          </a>
        {/if}
      {/if}
      {#if person.cta}
        <a
          class="button person-cta"
          href={person.cta.href}
          target="_blank"
          rel="noreferrer"
        >
          {person.cta.label}
        </a>
      {/if}
      {#if displayFocus && displayFocus.length}
        <div class="tags">
          {#each displayFocus as item (item)}
            <span>{item}</span>
          {/each}
        </div>
      {/if}
    {/if}
  </div>
  {#if layout === "advisory"}
    <div class="bio advisory">
      {#if displayBio}
        <p>{@html displayBio}</p>
      {/if}
      {#if displayFocus && displayFocus.length}
        <div class="tags">
          {#each displayFocus as item (item)}
            <span>{item}</span>
          {/each}
        </div>
      {/if}
    </div>
  {/if}
</article>

<style>
  .person-card {
    display: grid;
    grid-template-columns: 160px 1fr;
    gap: 22px 24px;
    align-items: start;
    color: var(--panel-text);
  }

  .person-card.standard {
    grid-template-columns: 220px 1fr;
  }

  .portrait-block {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }

  .portrait {
    width: 160px;
    height: 160px;
    border-radius: 0;
    overflow: hidden;
    border: none;
    background: var(--panel-fill);
    display: grid;
    place-items: center;
    flex: 0 0 auto;
  }

  .portrait img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: none;
  }

  .person-card.standard .portrait {
    width: 220px;
    height: 220px;
  }

  .person-card.standard .portrait-block {
    width: 220px;
  }

  .placeholder {
    font-family: var(--display);
    font-size: 1.6rem;
    color: var(--panel-text);
  }

  .info {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .role {
    font-family: var(--mono);
    font-size: 0.7rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--panel-muted-2);
  }

  .bio {
    color: var(--panel-muted);
    font-size: 1.05rem;
  }

  .person-link {
    align-self: flex-start;
    font-family: var(--mono);
    font-size: 0.76rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--panel-text);
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .person-cta {
    align-self: flex-start;
    text-align: left;
    margin-top: 4px;
  }

  .photo-credit {
    margin: 0;
    font-family: var(--mono);
    font-size: 0.58rem;
    letter-spacing: 0.08em;
    text-transform: none;
    color: var(--panel-muted-2);
    line-height: 1.2;
  }

  .bio.advisory {
    grid-column: 1 / -1;
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin: 0;
    padding: 0;
  }

  .bio.advisory p {
    margin: 0;
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    font-family: var(--mono);
    font-size: 0.62rem;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--panel-text);
    margin: 0;
  }

  .tags span {
    border: none;
    border-radius: 0;
    padding: 4px 10px;
  }

  @media (max-width: 900px) {
    .person-card,
    .person-card.standard,
    .person-card.advisory {
      display: flex;
      flex-direction: column;
      gap: 16px;
      align-items: stretch;
    }

    .portrait,
    .person-card.standard .portrait {
      width: min(240px, 70vw);
      height: min(240px, 70vw);
      aspect-ratio: auto;
      align-self: center;
    }

    .portrait-block {
      align-self: center;
    }


    .info {
      width: 100%;
    }

    .bio.advisory {
      grid-column: 1;
    }
  }
</style>
