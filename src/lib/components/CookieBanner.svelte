<script>
  import { onMount } from "svelte";

  const COOKIE_NAME = "pm_cookie_consent";
  const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

  let isVisible = $state(false);

  const readCookie = (name) => {
    if (typeof document === "undefined") return "";
    const match = document.cookie
      .split("; ")
      .find((row) => row.startsWith(`${name}=`));
    return match ? decodeURIComponent(match.split("=")[1]) : "";
  };

  const setConsent = (value) => {
    if (typeof document === "undefined") return;
    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(
      value
    )}; Max-Age=${COOKIE_MAX_AGE}; Path=/; SameSite=Lax`;
    isVisible = false;
  };

  onMount(() => {
    const existing = readCookie(COOKIE_NAME);
    isVisible = !existing;
  });
</script>

{#if isVisible}
  <div class="cookie-banner anim-surface anim-static" role="dialog" aria-label="Cookie consent">
    <p>
      We use a single cookie to remember your preference. No tracking, no ads.
    </p>
    <div class="cookie-actions">
      <button class="button cookie-button" type="button" onclick={() => setConsent("accepted")}>
        Accept
      </button>
      <button class="button cookie-button ghost" type="button" onclick={() => setConsent("declined")}>
        Decline
      </button>
    </div>
  </div>
{/if}

<style>
  .cookie-banner {
    position: fixed;
    right: var(--gutter);
    bottom: calc(var(--gutter) + 6px);
    z-index: 60;
    max-width: min(520px, calc(100vw - var(--gutter) * 2));
    padding: 14px 16px;
    border: none;
    color: var(--panel-text);
    background: var(--surface-bg);
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    font-size: 0.92rem;
  }

  .cookie-banner p {
    margin: 0;
    color: var(--panel-text);
    font-size: 0.92rem;
  }

  .cookie-actions {
    display: flex;
    gap: 8px;
    flex-shrink: 0;
  }

  .cookie-button {
    padding: 8px 12px;
    font-size: 0.85rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .cookie-button.ghost {
    background: transparent;
    color: var(--panel-text);
  }

  @media (max-width: 720px) {
    .cookie-banner {
      left: var(--gutter);
      right: var(--gutter);
      flex-direction: column;
      align-items: flex-start;
    }

    .cookie-actions {
      width: 100%;
      justify-content: flex-start;
    }
  }
</style>
