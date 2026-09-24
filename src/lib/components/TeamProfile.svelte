<script>
  import TeamStrandScore from "$lib/components/TeamStrandScore.svelte";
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
  class:pending={person.profilePending}
  class:connected
  aria-labelledby={`${person.id}-profile-title`}
>
  {#if person.profilePending}
    <div class="profile-entry">
      <div class="profile-portrait profile-portrait--pending" aria-hidden="true"></div>
      <svelte:element this={`h${headingLevel}`} class="profile-name" id={`${person.id}-profile-title`}>{displayName}</svelte:element>
    </div>
    <div class="profile-caption">
      <p class="profile-role">{displayRole}</p>
      <p class="profile-status">Profile forthcoming</p>
    </div>
  {:else}
    <div class="profile-entry">
      <div class="profile-portrait">
        {#if displayPhoto}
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

      <svelte:element this={`h${headingLevel}`} class="profile-name" id={`${person.id}-profile-title`}>
        <button
          class="profile-open"
          type="button"
          aria-haspopup="dialog"
          aria-label={`Read about ${displayName}`}
          onclick={() => onopen?.(person)}
        >
          <span>{displayName}</span>
          <svg class="profile-arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 18 18 6M6 6h12v12" />
          </svg>
        </button>
      </svelte:element>
    </div>

    <div class="profile-caption">
      <p class="profile-role">{displayRole}</p>
      {#if person.researchSummary}
        <p class="profile-research">{person.researchSummary}</p>
      {/if}
    </div>
  {/if}

  {#if strandIds.length}
    <div class="strand-rail">
      <TeamStrandScore seed={person.id} active={connected} />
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
    display: flex;
    min-width: 0;
    flex-direction: column;
    color: var(--ink);
  }

  .profile-entry {
    position: relative;
  }

  .profile-portrait {
    width: 100%;
    aspect-ratio: 4 / 5;
    overflow: hidden;
  }

  .profile-portrait img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: filter 180ms ease;
  }

  .profile-entry:has(.profile-open:hover, .profile-open:focus-visible) .profile-portrait img {
    filter: brightness(1.1);
  }

  .profile-name {
    margin: 17px 0 0;
    color: inherit;
    font-family: var(--display);
    font-size: clamp(1.12rem, 2.1cqi, 1.4rem);
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.025em;
    text-transform: none;
    overflow-wrap: break-word;
    text-wrap: balance;
  }

  .profile-open {
    display: flex;
    width: 100%;
    gap: 10px;
    align-items: flex-start;
    justify-content: space-between;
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
    outline: 2px solid var(--ink);
    outline-offset: 5px;
  }

  .profile-arrow {
    width: 17px;
    height: 17px;
    margin-top: 5px;
    flex: 0 0 auto;
    stroke: currentColor;
    stroke-width: 1.25;
    transition: transform 180ms ease;
  }

  .profile-entry:has(.profile-open:hover, .profile-open:focus-visible) .profile-arrow {
    transform: translate(2px, -2px);
  }

  .profile-caption {
    padding-bottom: 9px;
    flex: 1;
  }

  .team-profile .profile-role {
    margin: 7px 0 0;
    color: color-mix(in srgb, var(--ink) 70%, var(--paper));
    font-family: var(--body);
    font-size: var(--text-meta);
    font-weight: 400;
    line-height: 1.5;
    letter-spacing: 0;
    text-transform: none;
  }

  .team-profile .profile-research,
  .team-profile .profile-status {
    margin: 11px 0 0;
    max-width: 32ch;
    color: color-mix(in srgb, var(--ink) 78%, var(--paper));
    font-family: var(--body);
    font-size: 1rem;
    font-weight: 350;
    line-height: 1.6;
    letter-spacing: 0;
  }

  .strand-rail {
    position: relative;
    display: flex;
    min-height: 64px;
    padding-top: 20px;
    gap: 0 10px;
    color: color-mix(in srgb, var(--ink) 62%, var(--paper));
  }

  .strand-indicator {
    position: relative;
    display: inline-flex;
    min-width: 44px;
    min-height: 44px;
    align-items: center;
    justify-content: center;
    padding: 0 8px;
    border: 0;
    border-radius: 0;
    background: none;
    color: inherit;
    font-family: var(--mono);
    font-size: var(--text-small);
    font-weight: 400;
    line-height: 1;
    letter-spacing: 0.06em;
    cursor: pointer;
  }

  .strand-indicator::before {
    position: absolute;
    top: -12.5px;
    left: calc(50% - 1px);
    width: 2px;
    height: 9px;
    background: var(--ink);
    opacity: 0.65;
    content: "";
    transform-origin: center;
    transition: transform 180ms ease, opacity 180ms ease;
  }

  .strand-indicator.active,
  .strand-indicator:hover,
  .strand-indicator:focus-visible {
    color: var(--ink);
  }

  .strand-indicator.active::before,
  .strand-indicator:hover::before,
  .strand-indicator:focus-visible::before {
    opacity: 1;
    transform: scaleY(1.4);
  }

  .strand-indicator:focus-visible {
    outline: 2px solid var(--ink);
    outline-offset: 2px;
  }

  .profile-portrait--pending {
    background: color-mix(in srgb, var(--ink) 4%, var(--paper));
  }

  @media (prefers-reduced-motion: reduce) {
    .profile-portrait img,
    .profile-arrow,
    .strand-indicator::before {
      transition: none;
    }
  }
</style>
