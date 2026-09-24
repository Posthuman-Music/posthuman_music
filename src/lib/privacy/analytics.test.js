import test from 'node:test';
import assert from 'node:assert/strict';
import { ANALYTICS_ID, readConsent, consentCookie, syncAnalytics } from './analytics.js';

function environment(hostname = 'posthumanmusic.eu', initialCookies = '') {
  const scripts = new Map();
  const writes = [];
  const win = { location: { hostname } };
  const doc = {
    get cookie() { return initialCookies; },
    set cookie(value) { writes.push(value); },
    getElementById: (id) => scripts.get(id),
    createElement: () => ({ remove() { scripts.delete(this.id); } }),
    head: { appendChild: (script) => scripts.set(script.id, script) },
  };
  return { win, doc, scripts, writes };
}

test('only the new explicit analytics choice is recognised', () => {
  assert.equal(readConsent('pm_cookie_consent=accepted'), null);
  assert.equal(readConsent('pm_analytics_consent=arbitrary'), null);
  assert.equal(readConsent('other=x; pm_analytics_consent=declined'), 'declined');
  assert.equal(readConsent('pm_analytics_consent=accepted'), 'accepted');
  assert.match(consentCookie('accepted'), /; Secure$/);
  assert.doesNotMatch(consentCookie('declined', false), /Secure/);
});

test('no script or analytics commands before acceptance or after declining', () => {
  for (const consent of [null, 'declined']) {
    const { win, doc, scripts } = environment();
    syncAnalytics(consent, win, doc);
    assert.equal(scripts.size, 0);
    assert.equal(win.dataLayer, undefined);
    assert.equal(win[`ga-disable-${ANALYTICS_ID}`], true);
  }
});

test('acceptance loads analytics once only on approved production hosts', () => {
  const { win, doc, scripts } = environment();
  syncAnalytics('accepted', win, doc);
  syncAnalytics('accepted', win, doc);
  assert.equal(scripts.size, 1);
  assert.equal(win.dataLayer.length, 3);
  assert.equal(win.dataLayer[0][2].ad_storage, 'denied');
  assert.equal(win.dataLayer[2][2].allow_google_signals, false);
  assert.equal(win[`ga-disable-${ANALYTICS_ID}`], false);
  for (const host of ['localhost', 'posthumanmusic.eu.example.org']) {
    const local = environment(host);
    syncAnalytics('accepted', local.win, local.doc);
    assert.equal(local.scripts.size, 0);
  }
});

test('withdrawing consent disables collection and removes existing analytics cookies', () => {
  const { win, doc, writes } = environment('www.posthumanmusic.eu', '_ga=123; _ga_GL=456; pm_analytics_consent=declined');
  syncAnalytics('accepted', win, doc);
  syncAnalytics('declined', win, doc);
  assert.equal(win[`ga-disable-${ANALYTICS_ID}`], true);
  assert.ok(writes.some((value) => value.startsWith('_ga=; Max-Age=0; Path=/; Domain=posthumanmusic.eu')));
  assert.ok(writes.some((value) => value.startsWith('_ga_GL=; Max-Age=0')));
  assert.ok(writes.every((value) => !value.startsWith('pm_analytics_consent=')));
});
