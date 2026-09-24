import assert from 'node:assert/strict';
import test from 'node:test';
import { modalAccessibility } from './modal.js';

// A small DOM model checks lifecycle and keyboard behavior. Browser rendering,
// focus visibility, and actual assistive-technology output need manual review.
function fixture({ explicitReturnFocus = false } = {}) {
  const listeners = new Map();
  const values = new Map([
    ['overflow-x', ['clip', 'important']],
    ['overflow-y', ['scroll', '']],
  ]);
  const style = {
    getPropertyValue: (key) => values.get(key)?.[0] || '',
    getPropertyPriority: (key) => values.get(key)?.[1] || '',
    setProperty(key, value, priority = '') {
      if (key === 'overflow') {
        values.set('overflow-x', [value, priority]);
        values.set('overflow-y', [value, priority]);
      }
      values.set(key, [value, priority]);
    },
    removeProperty(key) {
      if (key === 'overflow') {
        values.delete('overflow-x');
        values.delete('overflow-y');
      }
      values.delete(key);
    },
  };
  const doc = {
    defaultView: { getComputedStyle: (element) => ({ visibility: element.visibility }) },
    addEventListener: (type, callback) => listeners.set(type, callback),
    removeEventListener: (type, callback) => {
      if (listeners.get(type) === callback) listeners.delete(type);
    },
  };
  function element(name, parent = null) {
    const node = {
      name, parentElement: parent, children: [], ownerDocument: doc,
      inert: false, hidden: false, ariaHidden: false, visibility: 'visible',
      isConnected: true, tabIndex: -1, style,
      getClientRects: () => node.hidden ? [] : [{}],
      closest(selector) {
        for (let ancestor = node; ancestor; ancestor = ancestor.parentElement) {
          if (ancestor.inert || (selector !== '[inert]' && (ancestor.hidden || ancestor.ariaHidden))) return ancestor;
        }
        return null;
      },
      contains(other) {
        for (let ancestor = other; ancestor; ancestor = ancestor.parentElement) {
          if (ancestor === node) return true;
        }
        return false;
      },
      querySelectorAll() {
        return node.children.flatMap((child) => [child, ...child.querySelectorAll()])
          .filter((child) => child.tabIndex >= 0);
      },
      focus() {
        doc.activeElement = node;
        listeners.get('focusin')?.({ target: node });
      },
    };
    parent?.children.push(node);
    return node;
  }
  const root = element('html');
  const body = element('body', root);
  const header = element('header', body);
  const main = element('main', body);
  const content = element('content', main);
  const opener = element('opener', content);
  const backdrop = element('backdrop', main);
  const modal = element('modal', backdrop);
  const first = element('close button', modal);
  const middle = element('first link', modal);
  const last = element('last link', modal);
  for (const control of [opener, first, middle, last]) control.tabIndex = 0;
  header.inert = true; // Preserve pre-existing background state on teardown.
  doc.documentElement = root;
  doc.body = body;
  doc.activeElement = explicitReturnFocus ? body : opener;
  let closes = 0;
  const action = modalAccessibility(modal, {
    onClose: () => closes++,
    returnFocus: explicitReturnFocus ? opener : undefined,
  });
  const key = (key, shiftKey = false) => {
    const event = {
      key, shiftKey, prevented: false, stopped: false,
      preventDefault() { this.prevented = true; },
      stopPropagation() { this.stopped = true; },
    };
    listeners.get('keydown')?.(event);
    return event;
  };
  return { doc, action, key, header, content, opener, modal, first, middle, last, listeners, values, closes: () => closes };
}

test('opening focuses the first control and makes all background branches inert', async () => {
  const f = fixture();
  await Promise.resolve();
  assert.equal(f.doc.activeElement, f.first);
  assert.equal(f.header.inert, true);
  assert.equal(f.content.inert, true);
  assert.equal(f.modal.closest('[inert]'), null);
  assert.deepEqual(f.values.get('overflow-y'), ['hidden', '']);
  f.action.destroy();
});

test('Tab and Shift+Tab wrap at the boundaries but preserve native traversal inside', async () => {
  const f = fixture();
  await Promise.resolve();
  assert.equal(f.key('Tab', true).prevented, true);
  assert.equal(f.doc.activeElement, f.last);
  assert.equal(f.key('Tab').prevented, true);
  assert.equal(f.doc.activeElement, f.first);
  f.middle.focus();
  assert.equal(f.key('Tab').prevented, false);
  f.action.destroy();
});

test('hidden and inert descendants are skipped when finding the focus boundary', async () => {
  const f = fixture();
  f.first.hidden = true;
  f.middle.inert = true;
  await Promise.resolve();
  assert.equal(f.doc.activeElement, f.last);
  assert.equal(f.key('Tab').prevented, true);
  assert.equal(f.doc.activeElement, f.last);
  f.action.destroy();
});

test('unexpected focus outside the modal returns to its first control', async () => {
  const f = fixture();
  await Promise.resolve();
  f.opener.focus();
  assert.equal(f.doc.activeElement, f.first);
  f.action.destroy();
});

test('Escape closes once without bubbling to background shortcuts', async () => {
  const f = fixture();
  await Promise.resolve();
  const event = f.key('Escape');
  assert.equal(f.closes(), 1);
  assert.equal(event.prevented, true);
  assert.equal(event.stopped, true);
  f.action.destroy();
});

test('cleanup restores opener focus, prior inert state and exact overflow priorities', async () => {
  const f = fixture();
  await Promise.resolve();
  f.action.destroy();
  await Promise.resolve();
  assert.equal(f.doc.activeElement, f.opener);
  assert.equal(f.content.inert, false);
  assert.equal(f.header.inert, true);
  assert.deepEqual(f.values.get('overflow-x'), ['clip', 'important']);
  assert.deepEqual(f.values.get('overflow-y'), ['scroll', '']);
  assert.equal(f.listeners.size, 0);
});

test('an empty modal retains focus and consumes Tab safely', async () => {
  const f = fixture();
  f.first.hidden = f.middle.hidden = f.last.hidden = true;
  await Promise.resolve();
  assert.equal(f.doc.activeElement, f.modal);
  assert.equal(f.key('Tab').prevented, true);
  assert.equal(f.doc.activeElement, f.modal);
  f.action.destroy();
});

test('rapid teardown cancels queued autofocus and never focuses a removed opener', async () => {
  const f = fixture();
  f.opener.isConnected = false;
  f.action.destroy();
  f.doc.activeElement = f.doc.body;
  await Promise.resolve();
  assert.equal(f.doc.activeElement, f.doc.body);
  assert.equal(f.listeners.size, 0);
});

test('a pointer opener is restored even when clicking it did not focus it', async () => {
  const f = fixture({ explicitReturnFocus: true });
  await Promise.resolve();
  f.action.destroy();
  await Promise.resolve();
  assert.equal(f.doc.activeElement, f.opener);
});
