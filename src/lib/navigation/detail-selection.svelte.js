import { browser } from '$app/environment';
import { onMount, tick } from 'svelte';
import { page } from '$app/state';
import { pushState, replaceState } from '$app/navigation';
import { activeDetailParameter, detailNavigation } from './details.js';

export function createDetailSelection({ parameter, resolve, sectionId = null }) {
  let mounted = $state(false);
  onMount(() => { mounted = true; });
  const value = $derived.by(() => {
    // Shallow routing updates page.state, while the address bar holds its URL.
    // Do not read query strings during static prerendering.
    page.state;
    page.url;
    if (!browser || !mounted) return null;
    const url = new URL(window.location.href);
    return activeDetailParameter(url) === parameter ? resolve(url.searchParams.get(parameter)) : null;
  });
  const navigation = detailNavigation({
    parameter, resolve,
    getUrl: () => window.location.href,
    getState: () => page.state,
    push: pushState,
    replace: replaceState,
    back: () => window.history.back(),
  });
  return {
    get value() { return value; },
    open: navigation.open,
    close() {
      const method = navigation.close();
      if (method === 'replace' && sectionId) {
        void tick().then(() => {
          const section = document.getElementById(sectionId);
          if (!section) return;
          window.dispatchEvent(new CustomEvent('pm-nav-scroll', {
            detail: { target: sectionId, until: Date.now() + 2000 },
          }));
          section.scrollIntoView({ block: 'start', behavior: 'auto' });
          const heading = section.querySelector('h1, h2');
          if (heading) {
            heading.setAttribute('tabindex', '-1');
            heading.focus({ preventScroll: true });
          }
        });
      }
    },
  };
}
