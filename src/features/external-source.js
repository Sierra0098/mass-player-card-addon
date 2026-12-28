import { addStateFilter, onCard } from '../lib/card.js';
import { createElement } from '../lib/dom.js';
import { afterUpdate } from '../lib/patch.js';
import { playsFromOtherApp } from '../lib/speakers.js';

const QUEUE_PREFIX = 'external:';
const QUEUE_ITEM_ID = 'external';

const APPS = [
  { pattern: /spotify/, name: 'Spotify', url: 'https://open.spotify.com/', icon: 'mdi:spotify' },
  {
    pattern: /youtube.?music/,
    name: 'YouTube Music',
    url: 'https://music.youtube.com/',
    icon: 'mdi:youtube',
  },
  { pattern: /youtube/, name: 'YouTube', url: 'https://www.youtube.com/', icon: 'mdi:youtube' },
  { pattern: /deezer/, name: 'Deezer', url: 'https://www.deezer.com/', icon: 'mdi:music' },
  { pattern: /tidal/, name: 'TIDAL', url: 'https://tidal.com/', icon: 'mdi:music' },
  { pattern: /amazon/, name: 'Amazon Music', url: 'https://music.amazon.de/', icon: 'mdi:music' },
  {
    pattern: /soundcloud/,
    name: 'SoundCloud',
    url: 'https://soundcloud.com/',
    icon: 'mdi:soundcloud',
  },
  { pattern: /audible/, name: 'Audible', url: 'https://www.audible.de/', icon: 'mdi:book-music' },
  { pattern: /podcast/, name: 'Podcasts', url: 'https://podcasts.apple.com/', icon: 'mdi:podcast' },
  // With AirPlay the speaker rarely names the app. Apple Music is the best guess.
  {
    pattern: /air.?play|apple.?music/,
    name: 'Apple Music',
    url: 'https://music.apple.com/',
    icon: 'mdi:apple',
  },
];

const presentedStates = new WeakMap();
const isPresented = (state) => !!state?.attributes.active_queue?.startsWith?.(QUEUE_PREFIX);

/**
 * Music that comes straight from another app has no queue in Music Assistant, so the card would
 * treat the speaker as silent. Present it as active, with the current track as its only queue item.
 */
export function installExternalSource() {
  addStateFilter((entityId, state) => (playsFromOtherApp(state) ? present(state) : state));
  onCard('external source', (card) => {
    readProgressFromState(card._controller.ActivePlayer);
    showCurrentTrackAsQueue(card._controller.Queue);
  });
  afterUpdate('mpc-queue-card', 'external source', updateHint);
}

/** Same result object for the same state, otherwise the card sees a change every time. */
function present(state) {
  if (!presentedStates.has(state)) {
    const { attributes } = state;
    presentedStates.set(state, {
      ...state,
      sourceApp: attributes.app_id,
      attributes: {
        ...attributes,
        app_id: 'music_assistant',
        media_content_id: attributes.media_content_id || attributes.media_title,
        active_queue: QUEUE_PREFIX + (attributes.group_members?.[0] ?? state.entity_id),
      },
    });
  }
  return presentedStates.get(state);
}

function readProgressFromState(player) {
  const { getPlayerProgress, getPlayerActiveItemDuration } = player;

  player.getPlayerProgress = async function () {
    const state = this.activeMediaPlayer;
    if (!isPresented(state)) return getPlayerProgress.call(this);
    const {
      media_position: position = 0,
      media_position_updated_at: updatedAt,
      media_duration: duration = 1,
    } = state.attributes;
    const elapsed =
      state.state === 'playing' && updatedAt ? (Date.now() - new Date(updatedAt)) / 1000 : 0;
    return Math.max(0, Math.min(duration, position + elapsed));
  };

  player.getPlayerActiveItemDuration = async function () {
    const state = this.activeMediaPlayer;
    if (!isPresented(state)) return getPlayerActiveItemDuration.call(this);
    return state.attributes.media_duration ?? 1;
  };
}

function showCurrentTrackAsQueue(queue) {
  const { getQueue } = queue;
  queue.getQueue = async function () {
    const state = this.activeMediaPlayer;
    if (!isPresented(state)) return getQueue.call(this);
    const { attributes } = state;
    this.queue = [
      {
        queue_item_id: QUEUE_ITEM_ID,
        playing: true,
        favorite: false,
        media_title: attributes.media_title,
        media_artist: attributes.media_artist ?? '',
        media_album_name: attributes.media_album_name ?? '',
        media_content_id: attributes.media_content_id,
        media_image: attributes.entity_picture ?? '',
        source: attributes.source ?? '',
        app: `${state.sourceApp ?? ''} ${attributes.app_name ?? ''}`,
      },
    ];
    this.getCurNextPrQueueItems();
    return this.queue;
  };
}

/** Says below the track where the music comes from and links to that app. */
function updateHint(queueCard) {
  const track = queueCard.queue?.[0];
  const isExternal = track?.queue_item_id === QUEUE_ITEM_ID;
  queueCard.toggleAttribute('data-external', isExternal);
  const list = queueCard.shadowRoot.querySelector('.list');
  if (!isExternal || !list) return;

  const hint = list.querySelector('#external-hint') ?? list.appendChild(createHint());
  const [text, link] = hint.children;
  const contentId = String(track.media_content_id ?? '');
  const description = [track.app, track.source, contentId].join(' ').toLowerCase();
  const app = APPS.find(({ pattern }) => pattern.test(description));

  text.textContent = `Läuft direkt über ${track.source || app?.name || 'eine andere App'}. Die weiteren Titel siehst du nur dort.`;
  link.hidden = !app;
  if (!app) return;
  const [, type, id] = /^spotify:(track|episode):(\w+)$/.exec(contentId) ?? [];
  link.href = id ? `${app.url}${type}/${id}` : app.url;
  link.firstChild.icon = app.icon;
  link.lastChild.textContent = `${app.name} öffnen`;
}

const createHint = () =>
  createElement(
    'div',
    { id: 'external-hint' },
    createElement('span'),
    createElement(
      'a',
      { target: '_blank', rel: 'noreferrer' },
      createElement('ha-icon'),
      createElement('span'),
    ),
  );
