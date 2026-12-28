import { createElement } from '../lib/dom.js';
import { afterUpdate } from '../lib/patch.js';

const START_DELAY = 600;
const watchedTabs = new WeakSet();

/**
 * simple-tabs puts the card on the page when its tab is tapped for the first time. Building it at
 * that moment makes the change stutter. Build it out of sight while another tab is open instead.
 * On the tap, simple-tabs only has to move the finished card.
 */
export function installPrerender() {
  afterUpdate('simple-tabs', 'prerender', (tabs) => {
    if (watchedTabs.has(tabs) || !findUnusedCard(tabs)) return;
    watchedTabs.add(tabs);
    // The popup has no width until it is open.
    const observer = new ResizeObserver(() => {
      if (!tabs.offsetWidth) return;
      observer.disconnect();
      setTimeout(() => whenIdle(() => prerender(tabs)), START_DELAY);
    });
    observer.observe(tabs);
  });
}

const findUnusedCard = (tabs) =>
  tabs._cards?.find((card) => card?.localName === 'mass-player-card' && !card.isConnected);

// Safari has no requestIdleCallback.
const whenIdle = (callback) =>
  window.requestIdleCallback
    ? requestIdleCallback(callback, { timeout: 1000 })
    : setTimeout(callback, 0);

function prerender(tabs) {
  const card = findUnusedCard(tabs);
  const content = tabs.shadowRoot.querySelector('.content-container');
  if (!card || !content?.offsetWidth) return;
  // Laid out in full size, otherwise long lists would not draw their rows yet.
  const stage = createElement('div', { inert: true }, card);
  Object.assign(stage.style, {
    position: 'absolute',
    top: '0',
    width: `${content.offsetWidth}px`,
    visibility: 'hidden',
  });
  tabs.shadowRoot.append(stage);
}
