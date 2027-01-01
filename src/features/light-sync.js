import { speakerName } from '../lib/card.js';
import { createElement, hostOf } from '../lib/dom.js';
import { getHass } from '../lib/home-assistant.js';
import { warn } from '../lib/log.js';
import { askAsUser } from '../lib/mass-user.js';
import { afterUpdate } from '../lib/patch.js';
import { shownGroup } from './grouping.js';

const MAX_AGE = 5000;

let entryId;
let players = [];
let loadedAt = 0;
let pendingId;
/** Section -> what it shows. */
const shownRows = new WeakMap();

/**
 * Lights that follow the music (Hue Lights Sync and similar plugins) are players in Music Assistant
 * but have no entity in Home Assistant. List them below the speakers and join them to the group.
 */
export function installLightSync() {
  afterUpdate('mpc-players-card', 'light sync', (list) => {
    showLights(list);
    if (Date.now() - loadedAt > MAX_AGE && list.checkVisibility()) reload(list);
  });
}

async function reload(list) {
  const { activeEntityId } = list.controller ?? {};
  if (!activeEntityId) return;
  loadedAt = Date.now();
  try {
    entryId ??= (await getHass().callWS({ type: 'mass_queue/get_info', entity_id: activeEntityId }))
      .entries.mass_queue;
    players = await askAsUser(undefined, entryId, 'players/all');
    showLights(list);
  } catch (error) {
    warn('light sync', error);
  }
}

function showLights(list) {
  const speakers = list.shadowRoot?.querySelector('.list');
  if (!speakers || !list.controller) return;
  const lights = players.filter(({ type, available }) => type === 'light' && available);
  let section = speakers.querySelector(':scope > #light-sync');
  if (!lights.length) {
    section?.remove();
    return;
  }
  if (!section) {
    section = createElement('div', { id: 'light-sync' });
    speakers.append(section);
  }
  const leader = findLeader(list.controller.activeEntityId);
  const rows = lights.map((light) => createRow(list, light, leader));
  // The list updates often. New buttons would swallow a tap that has just begun.
  const shown = rows.map((row) => row.outerHTML).join('') + leader?.player_id;
  if (shownRows.get(section) === shown) return;
  shownRows.set(section, shown);
  section.replaceChildren(createElement('h3', { textContent: 'Licht zur Musik' }), ...rows);
}

/** Only the leader of a group takes new members. */
function findLeader(activeEntityId) {
  const entityId = shownGroup(activeEntityId)[0] ?? activeEntityId;
  return players.find(({ player_id: id }) => id === playerIdOf(entityId));
}

function playerIdOf(entityId) {
  const { devices, entities } = getHass();
  const { identifiers = [] } = devices[entities[entityId]?.device_id] ?? {};
  return identifiers.find(([domain]) => domain === 'music_assistant')?.[1];
}

function createRow(list, light, leader) {
  const isOn = !!leader && light.synced_to === leader.player_id;
  const canJoin = leader?.can_group_with?.includes(light.player_id);
  const isPending = pendingId === light.player_id;
  const name = light.name.replace(/^Hue: /, '');

  const button = createElement('button', {
    type: 'button',
    ariaLabel: `${name} ${isOn ? 'ausschalten' : 'einschalten'}`,
    ariaPressed: String(isOn),
    disabled: !!pendingId,
    onclick: () => toggle(list, light, leader, isOn),
  });
  const row = createElement(
    'div',
    { className: 'light' },
    createElement('ha-icon', { icon: isOn ? 'mdi:lightbulb-on' : 'mdi:lightbulb-outline' }),
    createElement(
      'span',
      {},
      name,
      createElement('small', { textContent: describe(list, light, isOn, canJoin) }),
    ),
    ...(isOn || canJoin ? [button] : []),
  );
  row.toggleAttribute('data-on', isOn);
  row.toggleAttribute('data-pending', isPending);
  return row;
}

function describe(list, light, isOn, canJoin) {
  if (isOn) return 'Leuchtet zur Musik';
  const card = hostOf(list);
  const other = card.config.entities.find(
    ({ entity_id: id }) => light.synced_to && playerIdOf(id) === light.synced_to,
  );
  if (other) return `Leuchtet zur Musik auf ${speakerName(card, other.entity_id)}`;
  return canJoin ? 'Aus' : 'Geht mit dieser Musik nicht';
}

async function toggle(list, light, leader, isOn) {
  if (pendingId) return;
  pendingId = light.player_id;
  showLights(list);
  try {
    await askAsUser(undefined, entryId, 'players/cmd/set_members', {
      target_player: leader.player_id,
      [isOn ? 'player_ids_to_remove' : 'player_ids_to_add']: [light.player_id],
    });
  } catch (error) {
    warn('light sync', error);
  }
  await reload(list);
  pendingId = undefined;
  showLights(list);
}
