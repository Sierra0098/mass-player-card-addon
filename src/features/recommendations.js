import { callServiceWithResponse, getHass } from '../lib/home-assistant.js';
import { warn } from '../lib/log.js';
import { askAsUser, imageOf, loadSources } from '../lib/mass-user.js';
import { filterRecommendations } from './source-filter.js';

const FEATURE = 'recommendations';
const storageKey = (username) => `mass-player-card-addon-recommendations-${username}`;

/**
 * Loading the recommendations of a user can take 20 seconds. Answer with the ones from last time
 * and replace them in the library as soon as the new ones are there.
 */
export async function getRecommendations(username, entityId, card) {
  const loading = loadRecommendations(username, entityId).then((rows) => {
    store(username, rows);
    return rows;
  });
  const stored = readStored(username);
  if (!stored) return loading;

  loading
    .then((rows) => replaceRecommendations(card._controller.Browser, filterRecommendations(rows)))
    .catch((error) => warn(FEATURE, error));
  return stored;
}

function readStored(username) {
  try {
    return JSON.parse(localStorage.getItem(storageKey(username)));
  } catch {
    return undefined;
  }
}

function store(username, rows) {
  if (!rows.some(({ items }) => items.length)) return;
  try {
    localStorage.setItem(storageKey(username), JSON.stringify(rows));
  } catch {
    // No space left: load them again next time.
  }
}

/** Page and rows that are open at the moment stay as they are until the user moves on. */
async function replaceRecommendations(library, rows) {
  // The card adds one row after the other to `items`. Let it do so on a copy.
  const copy = Object.create(library, {
    items: { value: { recommendations: { main: [] } }, writable: true },
  });
  await Promise.all(rows.map((row) => library.generateRecommendationSection.call(copy, row)));
  const { items } = library;
  library.items = {
    ...items,
    recommendations: { ...items.recommendations, ...copy.items.recommendations },
  };
}

/**
 * The integration only knows the recommendations for its own user. Its rows are right for sources
 * the user may see too. Load everything else, such as "Recently played", as the user.
 */
async function loadRecommendations(username, entityId) {
  const sources = await loadSources(username, entityId);
  const loadShared = (filter) =>
    callServiceWithResponse('mass_queue', 'get_recommendations', { entity: entityId, ...filter });
  if (!sources.length) return (await loadShared()).response;

  const { entries } = await getHass().callWS({ type: 'mass_queue/get_info', entity_id: entityId });
  const ask = (command, data) => askAsUser(username, entries.mass_queue, command, data);
  const [rows, shared] = await Promise.all([
    ask('music/recommendations'),
    loadShared({ providers: sources }),
  ]);
  const keyOf = (row) => JSON.stringify([row.provider, row.item_id]);
  const sharedRows = new Map(shared.response.map((row) => [keyOf(row), row]));

  return Promise.all(
    rows.map(async (row) => {
      const sharedRow = sharedRows.get(keyOf(row));
      if (sharedRow) return sharedRow;
      const items = await ask('music/recommendations/items', {
        provider: row.provider,
        item_id: row.item_id,
      }).catch((error) => {
        warn('recommendations', error);
        return [];
      });
      const shownItems = items.filter(({ uri }) => uri);
      return {
        ...row,
        items: await Promise.all(
          shownItems.map(async (item) => toRecommendedItem(item, await loadSourcesOf(item, ask))),
        ),
      };
    }),
  );
}

const itemSources = new Map();

/**
 * Ids of the sources an item comes from. Rows such as "Recently played" leave them out for items of
 * the own library, so ask for each of those once.
 */
async function loadSourcesOf(item, ask) {
  const idsOf = ({ provider_mappings: mappings = [] }) =>
    mappings.map(({ provider_instance: id }) => id);
  if (item.provider_mappings?.length) return idsOf(item);
  const { uri } = item;
  if (!uri.startsWith('library://')) return [uri.split('://')[0]];
  if (!itemSources.has(uri)) {
    const request = ask('music/item_by_uri', { uri }).then(idsOf);
    request.catch(() => itemSources.delete(uri));
    itemSources.set(uri, request);
  }
  return itemSources.get(uri).catch(() => []);
}

/** Same shape as the items of the integration. */
const toRecommendedItem = (item, sources) => ({
  item_id: item.item_id,
  name: item.name,
  sort_name: item.sort_name,
  uri: item.uri,
  media_type: item.media_type,
  image: imageOf(item),
  sources,
});
