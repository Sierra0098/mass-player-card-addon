import { callServiceWithResponse } from '../lib/home-assistant.js';
import { warn } from '../lib/log.js';
import { whenDefined } from '../lib/patch.js';

const FEATURE = 'artist tracks';
const LIBRARY_LIMIT = 500;
const SEARCH_LIMIT = 50;

/**
 * Music Assistant often returns no tracks for an artist and the card then loads forever. Show the
 * artist's tracks from the own library (most played first), or search results if there are none.
 * The provider's top tracks can take a minute the first time and are appended when they arrive.
 */
export function installArtistTracks() {
  whenDefined('mpc-collection-artist-view', (prototype) => {
    const { getTracks } = prototype;
    const shownArtists = new WeakMap();
    const patchedActions = new WeakSet();

    prototype.getTracks = function () {
      if (this.hass && this.collectionData && this.activePlayer) {
        const uri = this.collectionData.media_content_id;
        if (shownArtists.get(this) !== uri) {
          shownArtists.set(this, uri);
          this.tracks = undefined;
        }
        if (!patchedActions.has(this.browserActions)) {
          patchedActions.add(this.browserActions);
          patchActions(this, this.browserActions);
        }
      }
      return getTracks.call(this);
    };
  });
}

function patchActions(view, actions) {
  const getArtistTracks = actions.actionGetArtistTracks.bind(actions);
  actions.actionGetArtistTracks = async (uri, player) => {
    const isShown = () => view.collectionData?.media_content_id === uri;
    const setFlag = (name, isOn) => isShown() && view.toggleAttribute(name, isOn);
    let tracks = [];
    try {
      tracks = await loadTracks({ view, uri, player, getArtistTracks, isShown, setFlag });
    } catch (error) {
      warn(FEATURE, error);
      setFlag('data-empty', true);
    }
    // Another artist is open by now: never answer, so that the card keeps that artist's tracks.
    return isShown() ? { response: { tracks } } : new Promise(() => {});
  };
}

async function loadTracks({ view, uri, player, getArtistTracks, isShown, setFlag }) {
  for (const flag of ['data-empty', 'data-popular', 'data-searching']) setFlag(flag, false);

  const answer = await getArtistTracks(uri, player).catch((error) => warn(FEATURE, error));
  if (answer?.response?.tracks?.length) return answer.response.tracks;

  const artist = {
    uri,
    name: view.collectionData.media_title,
    image: view.collectionData.media_image,
  };
  const { entries } = await view.hass.callWS({ type: 'mass_queue/get_info', entity_id: player });
  const topTracks = loadTopTracks(uri, entries);

  let tracks = await loadLibraryTracks(view.hass, artist, entries);
  if (!tracks.length) {
    setFlag('data-searching', true);
    const popular = topTracks.then((found) => {
      setFlag('data-popular', true);
      return found;
    });
    tracks = await Promise.any([searchTracks(view.hass, artist, entries), popular]).catch(() => []);
    setFlag('data-searching', false);
    setFlag('data-empty', !tracks.length);
  }
  if (tracks.length) appendWhenLoaded(view, topTracks, isShown);
  return tracks;
}

function loadTopTracks(uri, entries) {
  const topTracks = callServiceWithResponse('mass_queue', 'get_artist_top_tracks', {
    uri,
    config_entry_id: entries.mass_queue,
  }).then(({ tracks }) => requireTracks(tracks));
  topTracks.catch(() => {});
  return topTracks;
}

async function loadLibraryTracks(hass, artist, entries) {
  try {
    const query = {
      config_entry_id: entries.music_assistant,
      media_type: 'track',
      search: artist.name,
      limit: LIBRARY_LIMIT,
      order_by: 'play_count_desc',
    };
    const { items } = await callServiceWithResponse('music_assistant', 'get_library', query, hass);
    return toCardTracks(items, artist);
  } catch (error) {
    warn(FEATURE, error);
    return [];
  }
}

async function searchTracks(hass, artist, entries) {
  const query = {
    config_entry_id: entries.music_assistant,
    name: artist.name,
    media_type: ['track'],
    limit: SEARCH_LIMIT,
  };
  const { tracks } = await callServiceWithResponse('music_assistant', 'search', query, hass);
  return requireTracks(toCardTracks(tracks, artist));
}

function appendWhenLoaded(view, topTracks, isShown) {
  topTracks
    .then((popular) => {
      if (!isShown() || !view.tracks?.length) return;
      const known = new Set(view.tracks.map((track) => normalize(track.media_title)));
      const additional = popular.filter((track) => !known.has(normalize(track.media_title)));
      if (additional.length) view.tracks = [...view.tracks, ...additional];
    })
    .catch(() => {});
}

/** Converts Music Assistant tracks to the card's format: only this artist, each title once. */
function toCardTracks(tracks, artist) {
  const isRemote = (image) => image?.startsWith('https:');
  const albumCovers = {};
  for (const { album, image } of tracks) {
    if (album && isRemote(image)) albumCovers[album.name] ??= image;
  }

  const byTitle = new Map();
  for (const track of tracks) {
    const isByArtist = track.artists?.some(
      ({ uri, name }) => uri === artist.uri || normalize(name) === normalize(artist.name),
    );
    const title = normalize(track.name);
    if (!isByArtist || byTitle.has(title)) continue;
    byTitle.set(title, {
      media_title: track.name,
      media_content_id: track.uri,
      media_artist: track.artists.map(({ name }) => name).join(', '),
      media_album_name: track.album?.name ?? '',
      media_image: isRemote(track.image)
        ? track.image
        : (albumCovers[track.album?.name] ?? artist.image ?? ''),
      duration: 0,
      favorite: !!track.favorite,
    });
  }
  return [...byTitle.values()];
}

const normalize = (text) => (text ?? '').toLowerCase();

function requireTracks(tracks) {
  if (!tracks?.length) throw new Error('no tracks');
  return tracks;
}
