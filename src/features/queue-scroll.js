import { afterUpdate } from '../lib/patch.js';

const RETURN_DELAY = 30_000;
const lists = new WeakSet();

/**
 * The card scrolls to the playing track on every change of the queue, even while someone is
 * further down removing or moving tracks. Leave the list alone once it has been scrolled, and
 * return only when the next track starts and nobody has touched the list for a while.
 */
export function installQueueScroll() {
  afterUpdate('mpc-queue-card', 'queue scroll', (queueCard) => {
    const list = queueCard.shadowRoot.querySelector('lit-virtualizer');
    if (!list || lists.has(list)) return;
    lists.add(list);
    keepPosition(list, () => queueCard.queue?.find((track) => track.playing)?.queue_item_id);
  });
}

function keepPosition(list, getPlayingId) {
  let playingId = getPlayingId();
  let scrolledAt;
  const onScroll = () => (scrolledAt = Date.now());
  for (const type of ['wheel', 'touchmove']) {
    list.addEventListener(type, onScroll, { passive: true });
  }

  // The card names the track to scroll to in the layout, and the list reads it on every update.
  const prototype = Object.getPrototypeOf(list);
  Object.defineProperty(list, 'layout', {
    configurable: true,
    get: () => (scrolledAt === undefined ? Reflect.get(prototype, 'layout', list) : {}),
    set(layout) {
      const trackChanged = playingId !== getPlayingId();
      playingId = getPlayingId();
      if (trackChanged && Date.now() - scrolledAt > RETURN_DELAY) scrolledAt = undefined;
      Reflect.set(prototype, 'layout', layout, list);
    },
  });
}
