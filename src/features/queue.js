import { onCard } from '../lib/card.js';
import { getHass } from '../lib/home-assistant.js';
import { afterUpdate } from '../lib/patch.js';

const RETRY_DELAY = 500;

export function installQueue() {
  onCard('queue', (card) => {
    const queue = card._controller.Queue;
    keepQueueWhileOffline(card, queue);
    findPlayingTrackByTitle(queue);
  });

  afterUpdate('mpc-queue-card', 'queue', (queueCard) => {
    queueCard.toggleAttribute('data-empty', !queueCard.queue?.length);
    measureList(queueCard);
  });
}

/** The card empties the queue when the connection drops and never loads it again. */
function keepQueueWhileOffline(card, queue) {
  const { getQueue } = queue;
  let retry;
  queue.getQueue = async function () {
    if (this.hass?.connected && getHass().connected) return getQueue.call(this);
    clearTimeout(retry);
    retry = setTimeout(() => card.isConnected && this.getQueue(), RETRY_DELAY);
    return this.queue;
  };

  const reloadWhenVisible = () => {
    if (!card.isConnected) {
      document.removeEventListener('visibilitychange', reloadWhenVisible);
    } else if (!document.hidden) {
      queue._fails = 0;
      setTimeout(() => queue.getQueue(), 300);
    }
  };
  document.addEventListener('visibilitychange', reloadWhenVisible);
}

/**
 * A track gets a new id once Music Assistant has added it to the library. The card then finds no
 * playing track, which costs the cover and the highlight. Fall back to title and artist.
 */
function findPlayingTrackByTitle(queue) {
  const { setActiveTrack } = queue;
  queue.setActiveTrack = function (items) {
    const tracks = setActiveTrack.call(this, items) ?? items;
    const { media_title: title, media_artist: artist } = this.activeMediaPlayer?.attributes ?? {};
    if (title && !tracks.some((track) => track.playing)) {
      const sameTitle = tracks.filter((track) => track.media_title === title);
      const match = sameTitle.find((track) => track.media_artist === artist) ?? sameTitle[0];
      if (match) match.playing = true;
    }
    return tracks;
  };
}

/** The list only draws the rows it saw when it last measured itself. Not while the sheet moves. */
function measureList(queueCard) {
  setTimeout(() => {
    if (queueCard.hasAttribute('data-sheet')) return;
    queueCard.shadowRoot.querySelector('lit-virtualizer')?.dispatchEvent(new Event('scroll'));
  }, 150);
}
