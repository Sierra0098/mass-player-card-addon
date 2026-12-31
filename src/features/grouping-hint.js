import { speakerName } from '../lib/card.js';
import { createElement, hostOf } from '../lib/dom.js';
import { getState } from '../lib/home-assistant.js';
import { afterUpdate } from '../lib/patch.js';
import { playsFromOtherApp } from '../lib/speakers.js';
import { isRegrouping, isRemovable, shownGroup } from './grouping.js';

/** Says why some speakers have no button while the music bypasses Music Assistant. */
export function installGroupingHint() {
  afterUpdate('mpc-players-card', 'grouping hint', updateHint);
}

function updateHint(list) {
  const speakers = list.shadowRoot?.querySelector('.list');
  const { activeEntityId } = list.controller ?? {};
  if (!speakers || isRegrouping(activeEntityId)) return;

  const text = describeLimits(hostOf(list), activeEntityId, list.controller.ActivePlayer);
  let hint = speakers.querySelector(':scope > #grouping-hint');
  if (!text) {
    hint?.remove();
    return;
  }
  if (!hint) {
    hint = createElement('div', { id: 'grouping-hint' });
    const groupVolume = speakers.querySelector(':scope > #group-volume');
    if (groupVolume) groupVolume.after(hint);
    else speakers.prepend(hint);
  }
  hint.textContent = text;
}

function describeLimits(card, activeId, player) {
  const state = getState(activeId);
  if (!playsFromOtherApp(state)) return undefined;

  const group = shownGroup(activeId);
  const joinable = player?.canGroupWith ?? [];
  const speakers = card.config.entities.map((entity) => entity.entity_id);
  const fixed = speakers.filter((id) => id === group[0] && !isRemovable(id));
  const excluded = speakers.filter(
    (id) => joinable.length && id !== activeId && !group.includes(id) && !joinable.includes(id),
  );
  const limits = [
    [fixed, 'entfernen'],
    [excluded, 'hinzufügen'],
  ]
    .filter(([ids]) => ids.length)
    .map(([ids, action]) => `${ids.map((id) => speakerName(card, id)).join(' und ')} ${action}`);
  if (!limits.length) return undefined;
  const app = state.attributes.source || 'eine andere App';
  return `Die Musik läuft direkt über ${app}. Solange geht nicht: ${limits.join(', ')}.`;
}
