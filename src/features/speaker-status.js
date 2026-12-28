import { onHassChange, shownState } from '../lib/card.js';
import { cssString, hostOf } from '../lib/dom.js';
import { afterUpdate } from '../lib/patch.js';
import { groupOf } from '../lib/speakers.js';
import { isRegrouping } from './grouping.js';

const ACCENT = 'var(--primary-color)';
const MUTED = 'var(--secondary-text-color)';

/** Shows what plays where: one line per speaker in the list and a summary in the player. */
export function installSpeakerStatus() {
  onHassChange((card) => {
    updateSummary(card);
    const list = card.shadowRoot?.querySelector('mpc-players-card');
    if (list) updateRows(list, card);
  });
  afterUpdate('mpc-players-card', 'speaker status', (list) => updateRows(list, hostOf(list)));
}

function updateRows(list, card) {
  for (const row of list.shadowRoot?.querySelectorAll('mpc-player-row') ?? []) {
    const entityId = row.player_entity?.entity_id;
    if (!entityId) continue;
    const { text, isPlaying } = describeSpeaker(card, entityId, row.joined);
    setStatus(row, '--speaker-status', text, isPlaying);
  }
}

function describeSpeaker(card, entityId, isJoined) {
  const state = shownState(entityId);
  const isPlaying = state?.state === 'playing';
  const group = groupOf(state, entityId);

  if (isJoined && group.length) {
    return { text: group[0] === entityId ? 'Führt die Gruppe' : 'Verbunden', isPlaying };
  }
  if (isRegrouping(entityId)) return { text: 'Bereit', isPlaying: false };
  if (!state || ['unavailable', 'unknown'].includes(state.state)) {
    return { text: 'Nicht erreichbar', isPlaying: false };
  }

  const isPaused = state.state === 'paused';
  let text = group.length ? 'Verbunden' : 'Bereit';
  if (isPlaying) text = 'Läuft';
  if (isPaused) text = 'Pausiert';

  const others = group.filter((id) => id !== entityId).map((id) => nameOf(card, id));
  if (others.length) text += ` mit ${others.join(' + ')}`;
  const title = state.attributes.media_title;
  if (title && (isPlaying || isPaused)) text += ` · ${title}`;
  return { text, isPlaying };
}

function updateSummary(card) {
  const covered = new Set();
  const playing = [];
  for (const { entity_id: entityId } of card.config?.entities ?? []) {
    const state = shownState(entityId);
    if (state?.state !== 'playing' || covered.has(entityId)) continue;
    const group = groupOf(state, entityId);
    const members = group.length ? group : [entityId];
    members.forEach((id) => covered.add(id));
    playing.push(members.map((id) => nameOf(card, id)).join(' + '));
  }
  const text = playing.length ? `Läuft: ${playing.join(', ')}` : 'Gerade läuft nichts';
  setStatus(card, '--playing-text', text, playing.length > 0);
}

function nameOf(card, entityId) {
  const { name } = card.config.entities.find((entity) => entity.entity_id === entityId) ?? {};
  return name ?? shownState(entityId)?.attributes.friendly_name ?? entityId;
}

function setStatus(element, property, text, isAccented) {
  element.style.setProperty(property, cssString(text));
  element.style.setProperty(`${property}-color`, isAccented ? ACCENT : MUTED);
}
