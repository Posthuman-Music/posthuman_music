export const detailParameters = ['person', 'event', 'publication'];
const markerKey = 'posthumanDetail';

export function activeDetailParameter(url) {
  return detailParameters.find((parameter) => url.searchParams.get(parameter)) ?? null;
}

export function detailUrl(currentUrl, parameter, id) {
  const url = new URL(currentUrl);
  for (const key of detailParameters) url.searchParams.delete(key);
  if (id) url.searchParams.set(parameter, id);
  return url;
}

// Keep router state intact. Only entries opened here are closed with Back;
// a link opened directly is dismissed in place, without leaving the platform.
export function detailNavigation({ parameter, resolve, getUrl, getState, push, replace, back }) {
  return {
    open(id) {
      if (!resolve(id)) return;
      const before = new URL(getUrl());
      const next = detailUrl(before, parameter, id);
      if (next.href === before.href) return;
      push(next, {
        ...getState(),
        [markerKey]: { parameter, id, returnTo: before.href, opened: next.href },
      });
    },
    close() {
      const current = new URL(getUrl());
      const state = getState();
      const marker = state[markerKey];
      if (marker?.parameter === parameter && marker.opened === current.href) {
        back();
        return 'back';
      }
      const next = detailUrl(current, parameter, null);
      const nextState = { ...state };
      delete nextState[markerKey];
      replace(next, nextState);
      return 'replace';
    },
  };
}
