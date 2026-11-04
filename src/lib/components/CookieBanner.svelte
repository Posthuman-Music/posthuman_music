<script>
  import { onMount, tick } from "svelte";
  import { readConsent, consentCookie, syncAnalytics } from "$lib/privacy/analytics.js";

  let isVisible = $state(false);
  let returnFocus;
  let firstChoice;

  const setConsent = (value) => {
    if (typeof document === "undefined") return;
    document.cookie = consentCookie(value, window.location.protocol === "https:");
    syncAnalytics(value);
    isVisible = false;
    returnFocus?.focus({ preventScroll: true });
  };

  onMount(() => {
    const existing = readConsent(document.cookie);
    isVisible = !existing;
    syncAnalytics(existing);
    const reopen = async () => {
      returnFocus = document.activeElement;
      isVisible = true;
      await tick();
      firstChoice?.focus({ preventScroll: true });
    };
    window.addEventListener("pm-cookie-preferences", reopen);
    return () => window.removeEventListener("pm-cookie-preferences", reopen);
  });
</script>

{#if isVisible}
  <div class="cookie-banner anim-surface anim-static" role="region" aria-label="Cookie consent">
    <p>
      With your permission, we use Google Analytics to understand how this
      platform is used. Your choice is stored for one year and can be changed
      using Cookie preferences in the footer.
    </p>
    <div class="cookie-actions">
      <button bind:this={firstChoice} class="cookie-button" type="button" onclick={() => setConsent("accepted")}>
        Accept analytics
      </button>
      <button class="cookie-button" type="button" onclick={() => setConsent("declined")}>
        Decline analytics
      </button>
    </div>
  </div>
{/if}

<style>
  .cookie-banner {
    position: fixed;
    right: var(--side-gutter, var(--gutter));
    bottom: var(--side-gutter, calc(var(--gutter) + 6px));
    z-index: 60;
    max-width: min(620px, calc(100vw - var(--side-gutter, var(--gutter)) * 2));
    padding: 20px 24px;
    border: 1px solid var(--rule);
    color: var(--panel-text);
    background: var(--panel-bg);
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    font-size: 0.92rem;
  }

  .cookie-banner p {
    margin: 0;
    color: var(--ink-muted);
    font-size: 14px;
    line-height: 1.6;
  }

  .cookie-actions {
    display: flex;
    gap: 8px;
    flex-shrink: 0;
    flex-wrap: wrap;
  }

  .cookie-button {
    min-height: 44px;
    padding: 8px 14px;
    border: 1px solid var(--rule);
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    background: transparent;
    color: var(--ink);
    cursor: pointer;
  }
  /* Accept and decline stay equally prominent. */
  .cookie-button:hover { border-color: var(--accent); color: var(--ink-bright); }
  .cookie-button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

  @media (max-width: 720px) {
    .cookie-banner {
      left: var(--side-gutter, var(--gutter));
      right: var(--side-gutter, var(--gutter));
      flex-direction: column;
      align-items: flex-start;
    }

    .cookie-actions {
      width: 100%;
      justify-content: flex-start;
    }
  }
</style>
