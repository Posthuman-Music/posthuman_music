import test from 'node:test';
import assert from 'node:assert/strict';
import { activeDetailParameter, detailNavigation, detailUrl } from './details.js';

function session(initial = 'https://example.org/?lang=en#team') {
  const entries = [{ url: initial, state: { unrelated: 'preserved' } }];
  let index = 0;
  const controller = detailNavigation({
    parameter: 'person', resolve: (id) => ['paulo', 'alicia'].includes(id),
    getUrl: () => entries[index].url, getState: () => entries[index].state,
    push: (url, state) => { entries.splice(index + 1); entries.push({ url: url.href, state }); index++; },
    replace: (url, state) => { entries[index] = { url: url.href, state }; },
    back: () => { index--; },
  });
  return { controller, entries, current: () => entries[index], forward: () => index++, index: () => index };
}

test('detail URLs preserve ordinary query parameters and hash, with only one open detail', () => {
  const url = detailUrl('https://example.org/?event=old&lang=en#team', 'person', 'alicia');
  assert.equal(url.href, 'https://example.org/?lang=en&person=alicia#team');
});

test('a direct address with multiple selections chooses one dialog deterministically', () => {
  assert.equal(activeDetailParameter(new URL('https://example.org/?event=kickoff&person=alicia')), 'person');
  assert.equal(activeDetailParameter(new URL('https://example.org/?person=&event=kickoff')), 'event');
  assert.equal(activeDetailParameter(new URL('https://example.org/')), null);
});

test('opening, closing, and browser Forward retain selection and router state', () => {
  const { controller, current, forward, index } = session();
  controller.open('paulo');
  assert.equal(index(), 1);
  assert.equal(current().state.unrelated, 'preserved');
  assert.equal(new URL(current().url).searchParams.get('person'), 'paulo');
  controller.close();
  assert.equal(index(), 0);
  assert.equal(current().url, 'https://example.org/?lang=en#team');
  forward();
  assert.equal(new URL(current().url).searchParams.get('person'), 'paulo');
});

test('dismissing a directly opened link stays on the platform', () => {
  const { controller, current, index } = session('https://example.org/people?person=alicia&lang=en');
  controller.close();
  assert.equal(index(), 0);
  assert.equal(current().url, 'https://example.org/people?lang=en');
  assert.deepEqual(current().state, { unrelated: 'preserved' });
});

test('closing a malformed multi-detail address clears all overlays together', () => {
  const { controller, current } = session('https://example.org/?person=alicia&event=kickoff&lang=en#team');
  controller.close();
  assert.equal(current().url, 'https://example.org/?lang=en#team');
});

test('unknown selections and repeated clicks do not add history entries', () => {
  const { controller, entries } = session();
  controller.open('missing');
  assert.equal(entries.length, 1);
  controller.open('paulo');
  controller.open('paulo');
  assert.equal(entries.length, 2);
});

test('switching between details retraces the previous selection', () => {
  const { controller, current } = session();
  controller.open('paulo');
  controller.open('alicia');
  controller.close();
  assert.equal(new URL(current().url).searchParams.get('person'), 'paulo');
});
