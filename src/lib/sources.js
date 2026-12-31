import { getHass } from './home-assistant.js';
import { warn } from './log.js';
import { askAsUser, loadSources } from './mass-user.js';

const USER_DATA_KEY = 'mass-player-card-addon';

/** Known services in the order of the filter. Others follow under their own name. */
const LABELS = {
  apple_music: 'Apple Music',
  spotify: 'Spotify',
  filesystem_smb: 'Eigene Dateien',
  filesystem_local: 'Eigene Dateien',
  audiobookshelf: 'Audiobookshelf',
  itunes_podcasts: 'iTunes Podcasts',
  builtin: 'Music Assistant',
};

/** Names of the selected services, empty for all. */
let selection = [];
let available = [];

/** An account such as `spotify--AbCd1234` belongs to the service `spotify`. */
const serviceOf = (sourceId) => sourceId.split('--')[0];

export const getAvailableServices = () => available;
export const getSelection = () => selection;

/** Ids of the selected sources, or undefined when everything should be shown. */
export function getSelectedSources() {
  const selected = available.filter(({ service }) => selection.includes(service));
  return selected.length ? selected.flatMap(({ ids }) => ids) : undefined;
}

/** Whether something from these sources should be shown. */
export function isSelected(sourceIds) {
  const selected = getSelectedSources();
  return !selected || sourceIds.some((id) => selected.includes(id));
}

/** Loads the services the user may see and what they have selected on any of their devices. */
export async function loadSourceFilter(username, entityId, entryId) {
  const [providers, allowed, stored] = await Promise.all([
    askAsUser(username, entryId, 'providers', { provider_type: 'music' }),
    username ? loadSources(username, entityId) : [],
    getHass().callWS({ type: 'frontend/get_user_data', key: USER_DATA_KEY }),
  ]);
  const names = new Map(providers.map(({ instance_id: id, name }) => [id, name]));
  const services = new Map();
  for (const id of allowed.length ? allowed : names.keys()) {
    const service = serviceOf(id);
    const label = LABELS[service] ?? names.get(id) ?? service;
    if (!services.has(label)) services.set(label, { service, label, ids: [] });
    services.get(label).ids.push(id);
  }
  const order = Object.keys(LABELS);
  const rank = ({ service }) => (order.includes(service) ? order.indexOf(service) : order.length);
  available = [...services.values()].sort((a, b) => rank(a) - rank(b));
  selection = stored.value?.sources ?? [];
}

/** Applies to all devices of the Home Assistant user. */
export function selectServices(services) {
  selection = services;
  getHass()
    .callWS({
      type: 'frontend/set_user_data',
      key: USER_DATA_KEY,
      value: { sources: services },
    })
    .catch((error) => warn('source filter', error));
}
