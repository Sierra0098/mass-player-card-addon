import { closestAcrossShadow } from '../lib/dom.js';
import { onCard } from '../lib/card.js';
import { getHass } from '../lib/home-assistant.js';

const POPUP_HASH = '#media-popup';
const LAST_SPEAKER_KEY = 'mass-player-card-addon-speaker';
const OPEN_TAB_KEY = 'mass-player-card-addon-tab';

let currentCard;

export function installActiveSpeaker() {
  onCard('active speaker', (card) => {
    currentCard = card;
    rememberSelectedSpeaker(card);
    selectSpeaker(card);
    rememberOpenTab(card);
  });

  // The card survives closing the popup for a while: choose again when it reopens.
  window.addEventListener('location-changed', () => {
    if (location.hash === POPUP_HASH && currentCard?.isConnected) selectSpeaker(currentCard);
  });
  for (const event of ['location-changed', 'popstate', 'hashchange']) {
    window.addEventListener(event, () => setTimeout(forgetTabWhenClosed, 0));
  }
  forgetTabWhenClosed();
}

/**
 * Chooses the speaker to show: the one a dashboard button asked for, else the last used one if it
 * plays, else any speaker that plays, else the last used one.
 */
function selectSpeaker(card) {
  const { states } = getHass();
  const speakers = card.config.entities.map((entity) => entity.entity_id);
  const isPlaying = (id) => speakers.includes(id) && states[id]?.state === 'playing';

  const requested = window.massPlayerCardAddon.nextSpeaker;
  window.massPlayerCardAddon.nextSpeaker = undefined;
  const last = localStorage.getItem(LAST_SPEAKER_KEY);

  let speaker = speakers.find(isPlaying) ?? last;
  if (isPlaying(last)) speaker = last;
  if (speakers.includes(requested)) speaker = requested;

  const controller = card._controller;
  if (speakers.includes(speaker) && controller.activeEntityId !== speaker) {
    controller.activeEntityId = speaker;
  }
}

function rememberSelectedSpeaker(card) {
  const { setActivePlayer } = card;
  card.setActivePlayer = (entityId, ...rest) => {
    if (entityId) localStorage.setItem(LAST_SPEAKER_KEY, entityId);
    return setActivePlayer(entityId, ...rest);
  };
}

/** Coming back to the app keeps the music tab open, reopening the popup starts with the first tab. */
function rememberOpenTab(card) {
  const tabs = closestAcrossShadow(card, 'simple-tabs');
  if (!tabs?._getStorageKey) return;
  localStorage.setItem(OPEN_TAB_KEY, tabs._getStorageKey());
  tabs._saveTabToMemory(tabs._selectedTabIndex);
}

function forgetTabWhenClosed() {
  const storageKey = localStorage.getItem(OPEN_TAB_KEY);
  if (!storageKey || location.hash === POPUP_HASH) return;
  localStorage.removeItem(storageKey);
  localStorage.removeItem(OPEN_TAB_KEY);
}
