export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Resolves with the next frame, or after 60 ms when the browser draws none (hidden tab). */
export const nextFrame = () =>
  new Promise((resolve) => {
    const timer = setTimeout(resolve, 60);
    requestAnimationFrame(() => {
      clearTimeout(timer);
      resolve();
    });
  });

/** Calls `visit` for every element below `root`, including those inside shadow roots. */
export function walk(root, visit) {
  for (const element of root.querySelectorAll('*')) {
    visit(element);
    if (element.shadowRoot) walk(element.shadowRoot, visit);
  }
}

/** Nearest ancestor with this tag name, across shadow roots and slots. */
export function closestAcrossShadow(element, tagName) {
  let current = element;
  while (current && current.localName !== tagName) {
    current = current.assignedSlot ?? current.parentNode ?? current.host;
  }
  return current ?? undefined;
}

/** Element that hosts the shadow root in which `element` lives. */
export const hostOf = (element) => element.getRootNode().host;

export function createElement(tagName, properties = {}, ...children) {
  const element = Object.assign(document.createElement(tagName), properties);
  element.append(...children);
  return element;
}

/** Text as a quoted CSS string, for use in `content`. */
export const cssString = (text) =>
  // eslint-disable-next-line no-control-regex
  `"${text.replace(/[\u0000-\u001f]/g, ' ').replace(/["\\]/g, '\\$&')}"`;
