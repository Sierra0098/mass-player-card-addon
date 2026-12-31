import { getHass } from './home-assistant.js';
import { warn } from './log.js';
import { onRenderRoot, whenDefined } from './patch.js';

const CARD = 'mass-player-card';
const stateFilters = [];
const hassFilters = [];
const hassListeners = [];
let hassPatched = false;

/** Runs `setUp(card)` once for every mass-player-card. */
export const onCard = (feature, setUp) =>
  onRenderRoot(CARD, (card) => {
    try {
      setUp(card);
    } catch (error) {
      warn(feature, error);
    }
  });

/** `filter(entityId, state)` returns the state the card should see instead of the real one. */
export function addStateFilter(filter) {
  stateFilters.push(filter);
  patchHass();
}

/** `filter(hass, card)` returns the hass object the card should use instead of the real one. */
export function addHassFilter(filter) {
  hassFilters.push(filter);
  patchHass();
}

/** Runs `listener(card)` whenever the card has received new states. */
export function onHassChange(listener) {
  hassListeners.push(listener);
  patchHass();
}

/** State of a speaker as the card shows it. */
export const shownState = (entityId, state = getHass().states[entityId]) =>
  stateFilters.reduce((current, filter) => filter(entityId, current), state);

/** Name of a speaker as set in the card. */
export function speakerName(card, entityId) {
  const { name } = card.config.entities.find((entity) => entity.entity_id === entityId) ?? {};
  return name ?? shownState(entityId)?.attributes.friendly_name ?? entityId;
}

/** Hands the current states to the card again, so that changed filters take effect. */
export function refreshStates(card) {
  if (card?.isConnected) card.hass = getHass();
}

function patchHass() {
  if (hassPatched) return;
  hassPatched = true;
  whenDefined(CARD, (cardPrototype) => {
    let prototype = cardPrototype;
    while (prototype && !Object.getOwnPropertyDescriptor(prototype, 'hass')?.set) {
      prototype = Object.getPrototypeOf(prototype);
    }
    if (!prototype) return;
    const descriptor = Object.getOwnPropertyDescriptor(prototype, 'hass');
    Object.defineProperty(prototype, 'hass', {
      ...descriptor,
      set(hass) {
        descriptor.set.call(this, hass && applyFilters(this, hass));
        for (const listener of hassListeners) {
          try {
            listener(this);
          } catch (error) {
            warn('hass', error);
          }
        }
      },
    });
  });
  // A card that was there before the addon already has its states. Pass them through the filters.
  onRenderRoot(CARD, (card) => queueMicrotask(() => refreshStates(card)));
}

function applyFilters(card, hass) {
  const changed = {};
  for (const { entity_id: entityId } of card.config?.entities ?? []) {
    const state = hass.states[entityId];
    const shown = shownState(entityId, state);
    if (shown !== state) changed[entityId] = shown;
  }
  const shownHass = Object.keys(changed).length
    ? { ...hass, states: { ...hass.states, ...changed } }
    : hass;
  return hassFilters.reduce((current, filter) => filter(current, card), shownHass);
}
