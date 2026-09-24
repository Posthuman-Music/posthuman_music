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
    right: var(--gutter);
    bottom: calc(var(--gutter) + 6px);
    z-index: 60;
    max-width: min(620px, calc(100vw - var(--gutter) * 2));
    padding: 20px 24px;
    border: 1px solid var(--line);
    color: var(--panel-text);
    background: var(--surface-bg);
    display: flex;
    flex-wrap: wrap;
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
    flex-wrap: wrap;
  }

  .cookie-button {
    min-height: 44px;
    padding: 8px 14px;
    border: 1px solid var(--ink);
    font: inherit;
    font-size: var(--text-meta);
    background: transparent;
    color: var(--panel-text);
    cursor: pointer;
  }
  .cookie-button:hover { background: var(--ink); color: var(--paper); }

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
