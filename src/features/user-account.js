import { addHassFilter, onCard } from '../lib/card.js';
import { askAsUser, imageOf, massUserOf } from '../lib/mass-user.js';
import { getRecommendations } from './recommendations.js';
import { restartLibrary } from './library-loading.js';

const PERSONAL_ACTIONS = ['get_library', 'search', 'play_media'];

/**
 * With the option `user` everyone sees and plays the music of their own Music Assistant account.
 * The card itself loads the library before it knows the user, forgets the user when the speaker
 * changes and never asks for the user's recommendations. So add the user to its requests here.
 */
export function installUserAccount() {
  addHassFilter((hass, card) => {
    const username = massUserOf(card.config);
    return username ? hassOfUser(hass, username, card) : hass;
  });

  // The library keeps the hass object it was created with, and that may be before the addon came.
  onCard('user account', (card) => {
    const username = massUserOf(card.config);
    const library = card._controller.Browser;
    if (!username || library.hass.massUser === username) return;
    library.hass = hassOfUser(library.hass, username, card);
    library.actions.hass = library.hass;
    restartLibrary(card);
  });
}

function hassOfUser(hass, username, card) {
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
        const rows = await getRecommendations(username, data.entity, card);
        return { response: { response: rows } };
      }
      const answer = hass.callWS({ ...message, service_data: asUser(domain, service, data) });
      return domain === 'mass_queue' && service === 'get_playlist_tracks'
        ? completePlaylist(answer, username, data)
        : answer;
    },
  };
}

/** The integration finds no tracks in playlists that only the user may see. */
async function completePlaylist(request, username, data) {
  const answer = await request.catch(() => undefined);
  if (answer?.response?.tracks?.length) return answer;
  try {
    return { response: { tracks: await loadPlaylistTracks(username, data) } };
  } catch (error) {
    if (answer) return answer;
    throw error;
  }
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
