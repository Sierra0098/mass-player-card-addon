import { walk } from './dom.js';
import { warn } from './log.js';

/** Calls `callback` with the prototypes of the given elements as soon as all of them are defined. */
export async function whenDefined(tagNames, callback) {
  const names = [tagNames].flat();
  await Promise.all(names.map((name) => customElements.whenDefined(name)));
  callback(...names.map((name) => customElements.get(name).prototype));
}

/** Runs `callback(element)` after every update of a Lit element. An error never breaks the card. */
export function afterUpdate(tagName, feature, callback) {
  return whenDefined(tagName, (prototype) => {
    const { updated } = prototype;
    prototype.updated = function (...args) {
      updated?.apply(this, args);
      try {
        callback(this);
      } catch (error) {
        warn(feature, error);
      }
    };
    walk(document, (element) => {
      if (element.localName === tagName) refresh(element);
    });
  });
}

/** Runs `callback(element, shadowRoot)` once per element, also for elements that already exist. */
export function onRenderRoot(tagName, callback) {
  return whenDefined(tagName, (prototype) => {
    const { createRenderRoot } = prototype;
    prototype.createRenderRoot = function () {
      const root = createRenderRoot.call(this);
      callback(this, root);
      return root;
    };
    walk(document, (element) => {
      if (element.localName === tagName && element.shadowRoot) {
        callback(element, element.shadowRoot);
      }
    });
  });
}

/** The card's elements skip updates without a changed property, so name one. */
export const refresh = (element) => element.requestUpdate('addon', true);
