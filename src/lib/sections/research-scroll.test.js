import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import { storyFrame, progressForStory, stageStops } from '../framework/story.js';

// Exercise the component's actual controller with deterministic DOM geometry.
// Svelte rendering, browser viewport units and physical touch/momentum behavior
// are not simulated; these tests verify resize/scroll decisions, not device QA.
const source = await readFile(new URL('./ResearchStrandsSection.svelte', import.meta.url), 'utf8');
const script = source.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/^\s*import .*;\s*$/gm, '');
const strands = ['01', '02', '03', '04'].map(id => ({ id, slug: 'strand-' + id }));
function target() {
  const listeners = new Map();
  return {
    addEventListener(name, callback) { if (!listeners.has(name)) listeners.set(name, new Set()); listeners.get(name).add(callback); },
    removeEventListener(name, callback) { listeners.get(name)?.delete(callback); },
    emit(name) { for (const callback of [...listeners.get(name) ?? []]) callback(); },
    count() { return [...listeners.values()].reduce((sum, callbacks) => sum + callbacks.size, 0); },
  };
}

async function harness(config = {}) {
  const settings = { width: 1200, viewportWidth: config.viewportWidth ?? config.width ?? 1200, height: 900, visualHeight: 900, copyHeight: 380, headingHeight: 116, readingHeight: 2200, cueHeight: 32, stableHeight: config.height ?? 900, reduced: false, ...config };
  const raf = new Map();
  let nextRAF = 0;
  let mount;
  let observer;
  let api;
  const motion = { ...target(), get matches() { return settings.reduced; } };
  const mobile = { ...target(), get matches() { return settings.viewportWidth <= 900; } };
  const smallScreen = { ...target(), get matches() { return settings.viewportWidth <= 700; } };
  const visualViewport = { ...target(), get height() { return settings.visualHeight; } };
  const scrollCalls = [];
  const hashScrolls = [];
  const window = {
    ...target(),
    scrollY: 0,
    get innerHeight() { return settings.height; },
    visualViewport,
    location: { hash: '', href: 'https://posthumanmusic.eu/?person=example' },
    matchMedia(query) { if (query.includes('reduced-motion')) return motion; if (query.includes('700px')) return smallScreen; if (query.includes('900px')) return mobile; throw new Error('Unexpected media query: ' + query); },
    scrollTo({ top }) { this.scrollY = top; scrollCalls.push(top); this.emit('scroll'); },
  };
  const articleTop = id => id === 'research-overview' ? 1000 : 1000 + settings.headingHeight + settings.width / (1320 / 810) + 28 + Math.max(0, strands.findIndex(strand => strand.slug === id)) * (settings.copyHeight + 60);
  const document = { fonts: { ready: Promise.resolve() }, getElementById(id) { return {
    getBoundingClientRect() { const top = articleTop(id) - window.scrollY; return { top, bottom: top + settings.copyHeight + 60, height: settings.copyHeight + 60 }; },
    scrollIntoView() { hashScrolls.push(id); window.scrollTo({top:articleTop(id) - 84}); }
  }; } };
  class ResizeObserver {
    constructor(callback) { this.callback = callback; observer = this; }
    observe(node) { (this.nodes ??= []).push(node); }
    disconnect() { this.disconnected = true; }
  }
  const track = {
    get clientWidth() { return settings.width; },
    get offsetHeight() { const state = api.state(); return state.guided ? state.stageHeight * 5.5 : settings.readingHeight; },
    getBoundingClientRect() { return { top: 1000 - window.scrollY, bottom: 1000 - window.scrollY + this.offsetHeight, height: this.offsetHeight }; },
  };
  const scene = {
    get clientWidth() { return settings.width; },
    get clientHeight() { return api.state().stageHeight - settings.headingHeight; },
  };
  const copy = { children: Array.from({ length: 4 }, () => ({ get offsetHeight() { return settings.copyHeight; } })) };
  const viewportMetric = { get clientHeight() { return settings.stableHeight; }, get clientWidth() { return settings.viewportWidth; } };
  const storyHeading = { get clientHeight() { return settings.headingHeight; } };
  const scrollCue = { get offsetHeight() { return settings.cueHeight; } };
  const props = () => ({}); props.id = () => 'test-story';
  const factory = new Function('page', 'replaceState', 'onMount', 'tick', '$state', '$derived', '$props', 'strands', 'strandDetails', 'storyFrame', 'progressForStory', 'stageStops', 'window', 'document', 'ResizeObserver', 'requestAnimationFrame', 'cancelAnimationFrame', `${script}\nreturn {
    bind(nodes) { ({ track, scene, copy, scrollCue, storyHeading, viewportMetric } = nodes); },
    state() { return { guided, narrow, stickyTop, stageHeight, progress, frame, activeStrand, layout, readingStage }; },
    setActive(value) { activeStrand = value; },
    closeStrand, selectStage, navigationStops,
    refresh: () => refresh(),
  };`);
  api = factory({ state: { preserved: true } }, (url, state) => { assert.equal(state.preserved, true); window.location.href = url.href; window.location.hash = url.hash; }, callback => { mount = callback; }, async () => {}, value => value, value => value, props, strands, {}, storyFrame, progressForStory, stageStops, window, document, ResizeObserver,
    callback => { const id = ++nextRAF; raf.set(id, callback); return id; },
    id => raf.delete(id));
  api.bind({ track, scene, copy, scrollCue, storyHeading, viewportMetric });
  const dispose = mount();
  async function drain() {
    for (let pass = 0; pass < 12; pass++) {
      await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
      if (raf.size) {
        const callbacks = [...raf.values()]; raf.clear();
        for (const callback of callbacks) callback();
      }
    }
    assert.equal(raf.size, 0, 'controller settles without an animation loop');
  }
  function scrollToProgress(progress) {
    const state = api.state();
    window.scrollY = 1000 - state.stickyTop + progress * (track.offsetHeight - state.stageHeight);
    window.emit('scroll');
  }
  await drain();
  return { api, settings, window, document, track, storyHeading, viewportMetric, motion, mobile, smallScreen, visualViewport, observer, raf, scrollCalls, hashScrolls, scrollToProgress, drain, dispose };
}



const phoneSettings = {
  viewportWidth: 390, width: 330, height: 780, visualHeight: 780,
  stableHeight: 780, copyHeight: 340, headingHeight: 116,
};

function geometry(h) {
  const state = h.api.state();
  return {
    guided: state.guided, stageHeight: state.stageHeight,
    trackHeight: h.track.offsetHeight, layout: state.layout,
  };
}

function metricResize(h) {
  assert.ok(h.observer.nodes.includes(h.viewportMetric), 'stable viewport is observed');
  h.observer.callback([{
    target: h.viewportMetric,
    contentRect: { width: h.settings.viewportWidth, height: h.settings.stableHeight },
  }]);
}

function layoutResize(h) {
  h.observer.callback([
    { target: h.viewportMetric, contentRect: { width: h.settings.viewportWidth, height: h.settings.stableHeight } },
    { target: h.track, contentRect: { width: h.settings.width, height: h.track.offsetHeight } },
    { target: h.storyHeading, contentRect: { width: h.settings.width, height: h.settings.headingHeight } },
  ]);
}

test('toolbar height changes leave guided Research geometry and scroll untouched', async (t) => {
  const h = await harness(phoneSettings);
  t.after(h.dispose);
  assert.equal(h.api.state().guided, true);
  h.scrollToProgress(0.7);
  await h.drain();
  const before = geometry(h), y = h.window.scrollY, calls = h.scrollCalls.length;
  for (const height of [776, 764, 740, 690, 640, 700, 780, 844]) {
    h.settings.height = height;
    h.settings.visualHeight = height;
    h.window.emit('resize');
    h.visualViewport.emit('resize');
    await h.drain();
    assert.deepEqual(geometry(h), before);
    assert.equal(h.window.scrollY, y);
    assert.equal(h.scrollCalls.length, calls);
  }
});

test('toolbar height changes leave later homepage content untouched', async (t) => {
  const h = await harness(phoneSettings);
  t.after(h.dispose);
  h.window.scrollY = 1000 + h.track.offsetHeight + 500;
  h.window.emit('scroll');
  await h.drain();
  const before = geometry(h), y = h.window.scrollY, calls = h.scrollCalls.length;
  h.settings.height = 690;
  h.settings.visualHeight = 690;
  h.window.emit('resize');
  h.visualViewport.emit('resize');
  await h.drain();
  assert.deepEqual(geometry(h), before);
  assert.equal(h.window.scrollY, y);
  assert.equal(h.scrollCalls.length, calls);
});

test('pinch or keyboard changes to only the visual viewport never force scrolling', async (t) => {
  const h = await harness(phoneSettings);
  t.after(h.dispose);
  h.scrollToProgress(0.5);
  await h.drain();
  const before = geometry(h), y = h.window.scrollY, calls = h.scrollCalls.length;
  for (const height of [390, 260, 780]) {
    h.settings.visualHeight = height;
    h.visualViewport.emit('resize');
    await h.drain();
    assert.deepEqual(geometry(h), before);
    assert.equal(h.window.scrollY, y);
    assert.equal(h.scrollCalls.length, calls);
  }
});

test('unchanged explicit measurement does not emit a no-op scrollTo', async (t) => {
  const h = await harness(phoneSettings);
  t.after(h.dispose);
  h.scrollToProgress(0.7);
  await h.drain();
  const calls = h.scrollCalls.length;
  await h.api.refresh();
  await h.drain();
  assert.equal(h.scrollCalls.length, calls);
});

test('unchanged ResizeObserver geometry does not emit scrollTo', async (t) => {
  const h = await harness(phoneSettings);
  t.after(h.dispose);
  h.scrollToProgress(0.7);
  await h.drain();
  const calls = h.scrollCalls.length;
  layoutResize(h);
  await h.drain();
  layoutResize(h);
  await h.drain();
  assert.equal(h.scrollCalls.length, calls);
});

test('real width or orientation changes preserve the active guided strand', async (t) => {
  const h = await harness(phoneSettings);
  t.after(h.dispose);
  h.scrollToProgress(0.7);
  await h.drain();
  const before = geometry(h);
  Object.assign(h.settings, { width: 850, viewportWidth: 1024, height: 820, visualHeight: 820, stableHeight: 820 });
  layoutResize(h);
  await h.drain();
  assert.equal(h.api.state().guided, true);
  assert.equal(h.api.state().frame.strandId, '03');
  assert.equal(h.api.state().stickyTop, 16);
  assert.notEqual(h.api.state().layout.width, before.layout.width);
  assert.ok(Math.abs(h.api.state().progress - 0.7) < 0.001);
});

test('desktop height resizing remains responsive and preserves reading progress', async (t) => {
  const h = await harness({ viewportWidth: 1440, width: 1200, height: 900, visualHeight: 900, stableHeight: 900 });
  t.after(h.dispose);
  h.scrollToProgress(0.5);
  await h.drain();
  const before = h.api.state().stageHeight;
  Object.assign(h.settings, { height: 1060, visualHeight: 1060, stableHeight: 1060 });
  metricResize(h);
  await h.drain();
  assert.equal(h.api.state().stageHeight, before + 160);
  assert.equal(h.api.state().frame.strandId, '02');
  assert.ok(Math.abs(h.api.state().progress - 0.5) < 0.001);
});

test('reduced-motion transitions keep the same strand in both reading modes', async (t) => {
  const h = await harness(phoneSettings);
  t.after(h.dispose);
  h.scrollToProgress(0.7);
  await h.drain();
  h.settings.reduced = true;
  h.motion.emit('change');
  await h.drain();
  assert.equal(h.api.state().guided, false);
  assert.equal(h.api.state().readingStage, '03');
  const top = h.document.getElementById('strand-03').getBoundingClientRect().top;
  assert.ok(top >= 0 && top <= h.api.state().stickyTop + 120, 'RS3 stays near the reading viewport top');
  h.settings.reduced = false;
  h.motion.emit('change');
  await h.drain();
  assert.equal(h.api.state().guided, true);
  assert.equal(h.api.state().frame.strandId, '03');
});

test('a true resize that cannot fit content retains the strand in reading fallback', async (t) => {
  const h = await harness(phoneSettings);
  t.after(h.dispose);
  h.scrollToProgress(0.7);
  await h.drain();
  Object.assign(h.settings, { height: 600, visualHeight: 600, stableHeight: 600 });
  metricResize(h);
  await h.drain();
  assert.equal(h.api.state().guided, false);
  assert.equal(h.api.state().readingStage, '03');
  assert.ok(h.document.getElementById('strand-03').getBoundingClientRect().top <= h.api.state().stickyTop + 120);
});

test('header or font layout changes still update the scene without losing progress', async (t) => {
  const h = await harness({ viewportWidth: 1440, width: 1200, height: 900, visualHeight: 900, stableHeight: 900 });
  t.after(h.dispose);
  h.scrollToProgress(0.5);
  await h.drain();
  const before = h.api.state().layout.height;
  h.settings.headingHeight += 30;
  h.observer.callback([{ target: h.storyHeading, contentRect: { width: h.settings.width, height: h.settings.headingHeight } }]);
  await h.drain();
  assert.equal(h.api.state().layout.height, before - 30);
  assert.equal(h.api.state().frame.strandId, '02');
});

test('all rail stops and direct hashes still reach their intended stages', async (t) => {
  const h = await harness(phoneSettings);
  t.after(h.dispose);
  for (const stop of h.api.navigationStops) {
    h.api.selectStage({ button: 0, detail: 0, preventDefault() {} }, stop);
    await h.drain();
    assert.ok(Math.abs(h.api.state().progress - stageStops[stop.id]) < 0.001);
    assert.equal(h.window.location.hash, '#' + stop.slug);
    assert.equal(new URL(h.window.location.href).searchParams.get('person'), 'example');
  }
  h.window.location.hash = '#strand-02';
  h.window.emit('hashchange');
  await h.drain();
  assert.equal(h.api.state().frame.strandId, '02');
});

test('reading fallback rail links remain usable with reduced motion', async (t) => {
  const h = await harness({ ...phoneSettings, reduced: true });
  t.after(h.dispose);
  assert.equal(h.api.state().guided, false);
  h.api.selectStage({ button: 0, detail: 0, preventDefault() {} }, h.api.navigationStops[3]);
  await h.drain();
  assert.equal(h.api.state().readingStage, '03');
  assert.ok(h.hashScrolls.includes('strand-03'));
});

test('cleanup releases viewport observation and queued event callbacks', async () => {
  const h = await harness(phoneSettings);
  h.dispose();
  assert.equal(h.observer.disconnected, true);
  assert.equal(h.window.count(), 0);
  assert.equal(h.visualViewport.count(), 0);
  assert.equal(h.motion.count(), 0);
  assert.equal(h.raf.size, 0);
});
