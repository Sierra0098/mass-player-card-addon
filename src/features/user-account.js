import { addHassFilter, onCard } from '../lib/card.js';
import { callServiceWithResponse, getHass } from '../lib/home-assistant.js';
import { warn } from '../lib/log.js';
import { loadSources, massUserOf } from '../lib/mass-user.js';
import { restartLibrary } from './library-loading.js';

const PERSONAL_ACTIONS = ['get_library', 'search', 'play_media'];

/**
 * With the option `user` everyone sees and plays the music of their own Music Assistant account.
 * The card itself loads the library before it knows the user, forgets the user when the speaker
 * changes and never asks for the user's recommendations. So add the user to its requests here.
 */
export function installUserAccount() {
  addHassFilter((hass, { config }) => {
    const username = massUserOf(config);
    return username ? hassOfUser(hass, username) : hass;
  });

  // The library keeps the hass object it was created with, and that may be before the addon came.
  onCard('user account', (card) => {
    const username = massUserOf(card.config);
    const library = card._controller.Browser;
    if (!username || library.hass.massUser === username) return;
    library.hass = hassOfUser(library.hass, username);
    library.actions.hass = library.hass;
    restartLibrary(card);
  });
}

function hassOfUser(hass, username) {
  const asUser = (domain, service, data) =>
    domain === 'music_assistant' && PERSONAL_ACTIONS.includes(service)
      ? { ...data, username }
      : data;

  return {
    ...hass,
    massUser: username,
    callService: (domain, service, data, ...rest) =>
      hass.callService(domain, service, asUser(domain, service, data), ...rest),
    callWS: async (message) => {
      if (message.type !== 'call_service') return hass.callWS(message);
      const { domain, service, service_data: data } = message;
      if (domain === 'mass_queue' && service === 'get_recommendations') {
        return { response: { response: await loadRecommendations(username, data.entity) } };
      }
      const answer = hass.callWS({ ...message, service_data: asUser(domain, service, data) });
      if (domain !== 'mass_queue' || service !== 'get_playlist_tracks') return answer;
      // The integration cannot open playlists that only the user may see.
      return answer.catch(async () => ({
        response: { tracks: await loadPlaylistTracks(username, data) },
      }));
    },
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
      // The integration reports an empty row as an error.
      const items = await ask('music/recommendations/items', {
        provider: row.provider,
        item_id: row.item_id,
      }).catch((error) => {
        warn('recommendations', error);
        return [];
      });
      return { ...row, items: items.filter(({ uri }) => uri).map(toRecommendedItem) };
    }),
  );
}

async function loadPlaylistTracks(username, { uri, config_entry_id: entryId }) {
  const [provider, path] = uri.split('://');
  const tracks = await askAsUser(username, entryId, 'music/playlists/playlist_tracks', {
    item_id: path.split('/').pop(),
    provider_instance_id_or_domain: provider,
  });
  return tracks.map((track) => ({
    media_title: track.name,
    media_content_id: track.uri,
    media_artist: (track.artists ?? []).map(({ name }) => name).join(', '),
    media_album_name: track.album?.name ?? '',
    media_image: imageOf(track) ?? imageOf(track.album) ?? '',
    duration: track.duration ?? 0,
    favorite: !!track.favorite,
  }));
}

async function askAsUser(username, entryId, command, data) {
  const { result } = await callServiceWithResponse('mass_queue', 'send_command', {
    config_entry_id: entryId,
    command,
    data: { ...data, user: username },
  });
  return result;
}

/** Same shape as the items of the integration. */
const toRecommendedItem = (item) => ({
  item_id: item.item_id,
  name: item.name,
  sort_name: item.sort_name,
  uri: item.uri,
  media_type: item.media_type,
  image: imageOf(item),
});

function imageOf(item) {
  const thumbnail = item?.metadata?.images?.find(({ type }) => type === 'thumb');
  return thumbnail?.remotely_accessible ? thumbnail.path : null;
}
