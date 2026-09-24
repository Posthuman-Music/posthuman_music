const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

// Adds keyboard/focus behavior to the existing Foundations modal without
// changing its markup, positioning, or pointer interactions.
export function modalAccessibility(node, { onClose, returnFocus }) {
  const doc = node.ownerDocument;
  const previousFocus = returnFocus || doc.activeElement;
  const root = doc.documentElement;
  const overflow = ['overflow-x', 'overflow-y'].map((property) => ({
    property,
    value: root.style.getPropertyValue(property),
    priority: root.style.getPropertyPriority(property),
  }));
  const outside = [];
  let destroyed = false;

  for (let branch = node; branch.parentElement; branch = branch.parentElement) {
    for (const sibling of branch.parentElement.children) {
      if (sibling !== branch && 'inert' in sibling) {
        outside.push({ element: sibling, inert: sibling.inert });
        sibling.inert = true;
      }
    }
    if (branch.parentElement === doc.body) break;
  }
  root.style.setProperty('overflow', 'hidden');

  const focusableElements = () => Array.from(node.querySelectorAll(focusableSelector))
    .filter((element) => element.tabIndex >= 0
      && !element.closest('[hidden], [inert], [aria-hidden="true"]')
      && element.getClientRects().length > 0
      && doc.defaultView.getComputedStyle(element).visibility !== 'hidden');

  const focusFirst = () => (focusableElements()[0] || node).focus({ preventScroll: true });

  const keydown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const elements = focusableElements();
    const first = elements[0];
    const last = elements.at(-1);
    const active = doc.activeElement;
    if (!first) {
      event.preventDefault();
      node.focus({ preventScroll: true });
    } else if (event.shiftKey && (active === first || !elements.includes(active))) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!event.shiftKey && (active === last || !elements.includes(active))) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  };

  const containFocus = (event) => {
    if (!node.contains(event.target)) focusFirst();
  };

  doc.addEventListener('keydown', keydown, true);
  doc.addEventListener('focusin', containFocus, true);
  queueMicrotask(() => {
    if (!destroyed) focusFirst();
  });

  return {
    destroy() {
      destroyed = true;
      doc.removeEventListener('keydown', keydown, true);
      doc.removeEventListener('focusin', containFocus, true);
      for (const { element, inert } of outside) element.inert = inert;
      root.style.removeProperty('overflow');
      for (const { property, value, priority } of overflow) {
        root.style.removeProperty(property);
        if (value) root.style.setProperty(property, value, priority);
      }
      queueMicrotask(() => {
        if (previousFocus?.isConnected && !previousFocus.closest('[inert]')) {
          previousFocus.focus({ preventScroll: true });
        }
      });
    },
  };
}
