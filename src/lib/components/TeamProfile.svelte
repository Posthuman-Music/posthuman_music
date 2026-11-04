<script>
  import { getResponsiveImage } from "$lib/media/images.js";

  let {
    person,
    headingLevel = 2,
    onopen,
    onStrandEnter,
    onStrandLeave,
    onStrandSelect,
    activeStrand = null,
    selectedStrand = null,
    // "board": the Advisory Board's square portraits, name only.
    variant = "team",
  } = $props();

  const displayName = $derived(person.displayName ?? person.name);
  const displayRole = $derived(person.displayRole ?? person.role);
  const displayPhoto = $derived(person.displayPhoto ?? person.photo);
  const portraitImage = $derived(getResponsiveImage(displayPhoto, 400));
  const photoPosition = $derived(
    person.displayPhotoPosition ?? person.photoPosition ?? "center",
  );
  const strandIds = $derived(person.strandIds ?? []);
  const connected = $derived(
    activeStrand !== null && strandIds.includes(activeStrand),
  );

  let hoveredStrand = null;
  let focusedStrand = null;

  function enterStrand(id, event) {
    if (event.pointerType === "touch") return;
    hoveredStrand = id;
    onStrandEnter?.(id);
  }

  function leaveStrand(id) {
    hoveredStrand = null;
    if (focusedStrand === id) return;
    onStrandLeave?.(id);
    if (focusedStrand) onStrandEnter?.(focusedStrand);
  }

  function focusStrand(id, event) {
    if (!event.currentTarget.matches(":focus-visible")) return;
    focusedStrand = id;
    onStrandEnter?.(id);
  }

  function startStrandPointer(id, event) {
    if (event.pointerType !== "touch") return;
    hoveredStrand = null;
    focusedStrand = null;
    onStrandLeave?.(id);
  }

  function blurStrand(id) {
    focusedStrand = null;
    if (hoveredStrand === id) return;
    onStrandLeave?.(id);
    if (hoveredStrand) onStrandEnter?.(hoveredStrand);
  }

  function selectStrand(id) {
    if (onStrandSelect) onStrandSelect(id);
    else onStrandEnter?.(id);
  }
</script>

<article
  class="team-profile"
  class:board={variant === "board"}
  class:pending={person.profilePending}
  class:connected
  aria-labelledby={`${person.id}-profile-title`}
>
  <div class="profile-portrait" class:profile-portrait--pending={person.profilePending || !displayPhoto} aria-hidden={person.profilePending ? "true" : undefined}>
    {#if !person.profilePending && displayPhoto}
      <img
        src={portraitImage.src}
        srcset={portraitImage.srcset}
        sizes="(max-width: 500px) 90vw, (max-width: 900px) 45vw, 280px"
        width={portraitImage.width}
        height={portraitImage.height}
        alt={`Portrait of ${displayName}`}
        loading="lazy"
        decoding="async"
        style:object-position={photoPosition}
      />
    {/if}
  </div>

  <div class="profile-caption">
    {#if person.profilePending}
      <svelte:element this={`h${headingLevel}`} class="profile-name" id={`${person.id}-profile-title`}>{displayName}</svelte:element>
    {:else}
      <svelte:element this={`h${headingLevel}`} class="profile-name" id={`${person.id}-profile-title`}>
        <button
          class="profile-open"
          type="button"
          aria-haspopup="dialog"
          aria-label={`Read about ${displayName}`}
          onclick={() => onopen?.(person)}
        >{displayName}</button>
      </svelte:element>
    {/if}
    {#if variant !== "board"}
      <p class="profile-role">{displayRole}</p>
    {/if}
    {#if person.profilePending}
      <p class="profile-status">Profile forthcoming</p>
    {/if}
  </div>

  {#if strandIds.length && variant !== "board"}
    <div class="strand-rail">
      {#each strandIds as id (id)}
        <button
          class="strand-indicator"
          class:active={activeStrand === id}
          type="button"
          aria-label={`RS${Number(id)}: Show connections for Research Strand ${Number(id)}`}
          aria-pressed={selectedStrand === id}
          onpointerenter={(event) => enterStrand(id, event)}
          onpointerleave={() => leaveStrand(id)}
          onpointerdown={(event) => startStrandPointer(id, event)}
          onfocus={(event) => focusStrand(id, event)}
          onblur={() => blurStrand(id)}
          onclick={() => selectStrand(id)}
        >
          RS{Number(id)}
        </button>
      {/each}
    </div>
  {/if}
</article>

<style>
  .team-profile {
    position: relative;
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: 14px;
    color: var(--ink);
  }

  .profile-portrait {
    width: 100%;
    aspect-ratio: 4 / 5;
    overflow: hidden;
    background: var(--panel-bg);
  }

  .board .profile-portrait {
    aspect-ratio: 1 / 1;
  }

  /* Greyscale by default; one-line switch via --portrait-filter. A card
     connected to the highlighted strand regains its colour. */
  .profile-portrait img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    filter: var(--portrait-filter, grayscale(1) contrast(1.06));
    transition: filter 180ms ease;
  }

  .connected .profile-portrait img,
  .team-profile:has(.profile-open:hover, .profile-open:focus-visible) .profile-portrait img {
    filter: none;
  }

  .profile-caption {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-top: 12px;
    border-top: 1px solid var(--rule);
    transition: border-color 180ms ease;
  }

  .board .profile-caption {
    padding-top: 0;
    border-top: 0;
  }

  .connected .profile-caption {
    border-top-color: var(--accent);
  }

  .profile-name {
    margin: 0;
    color: var(--ink-strong);
    font-family: var(--body);
    font-size: 19px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: 0;
    text-transform: none;
    overflow-wrap: break-word;
  }

  .board .profile-name {
    font-size: 17px;
  }

  .profile-open {
    padding: 0;
    border: 0;
    border-radius: 0;
    background: none;
    color: inherit;
    font: inherit;
    letter-spacing: inherit;
    text-align: left;
    cursor: pointer;
  }

  /* The whole card opens the profile. */
  .profile-open::after {
    position: absolute;
    inset: 0;
    z-index: 1;
    content: "";
  }

  .profile-open:focus-visible {
    outline: none;
  }

  .profile-open:focus-visible::after {
    outline: 2px solid var(--accent);
    outline-offset: 5px;
  }

  .team-profile .profile-role,
  .team-profile .profile-status {
    margin: 0;
    color: var(--ink-faint);
    font-family: var(--body);
    font-size: 13px;
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: 0.06em;
    text-transform: none;
  }

  /* Above the card's open overlay so the tags stay clickable. */
  .strand-rail {
    position: relative;
    z-index: 2;
    display: flex;
    flex-wrap: wrap;
    gap: 0 4px;
    margin-top: -6px;
  }

  .strand-indicator {
    display: inline-flex;
    min-width: 44px;
    min-height: 44px;
    align-items: center;
    justify-content: flex-start;
    padding: 0 8px 0 0;
    border: 0;
    border-radius: 0;
    background: none;
    color: var(--ink-faint);
    font-family: var(--body);
    font-size: 13px;
    font-weight: 500;
    line-height: 1;
    letter-spacing: 0.12em;
    cursor: pointer;
    transition: color 180ms ease;
  }

  .strand-indicator.active,
  .strand-indicator:hover,
  .strand-indicator:focus-visible,
  .strand-indicator[aria-pressed="true"] {
    color: var(--accent);
  }

  .strand-indicator:focus-visible {
    outline: 2px solid var(--accent);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    .profile-portrait img,
    .profile-caption,
    .strand-indicator {
      transition: none;
    }
  }
</style>
