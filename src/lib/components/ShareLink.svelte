<script>
  import { tick } from 'svelte';
  import { page } from '$app/state';
  import { browser } from '$app/environment';

  let { href = null, label = 'Copy link' } = $props();
  let copied = $state(false);
  let showAddress = $state(false);
  let addressInput;
  const address = $derived.by(() => {
    page.state;
    page.url;
    const base = browser ? window.location.href : page.url.href;
    return href ? new URL(href, base).href : base;
  });

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(address);
      copied = true;
      showAddress = false;
    } catch {
      showAddress = true;
      await tick();
      addressInput?.focus();
      addressInput?.select();
    }
  }
</script>

<div class="share-link">
  <button type="button" onclick={copyLink}>{copied ? 'Link copied' : label}<span aria-hidden="true"> ↗</span></button>
  <span class="sr-only" role="status">{copied ? 'Link copied to clipboard.' : showAddress ? 'Select and copy the link below.' : ''}</span>
  {#if showAddress}
    <input bind:this={addressInput} aria-label="Link address" readonly value={address} />
  {/if}
</div>

<style>
  .share-link { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; min-width: 0; }
  button { min-height: 44px; padding: 6px 0; border: 0; background: none; color: var(--ink); font: inherit; font-size: var(--text-meta, 0.95rem); cursor: pointer; text-decoration: underline; text-underline-offset: 5px; text-decoration-color: transparent; }
  button:hover, button:focus-visible { text-decoration-color: currentColor; }
  input { width: min(100%, 260px); min-width: 0; padding: 8px; border: 1px solid var(--line); background: var(--paper); color: var(--ink); font: inherit; }
</style>
