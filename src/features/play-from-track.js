import { hostOf } from '../lib/dom.js';
import { getState } from '../lib/home-assistant.js';
import { warn } from '../lib/log.js';
import { massUserOf } from '../lib/mass-user.js';
import { whenDefined } from '../lib/patch.js';

const MAX_TRACKS = 50;

/**
 * A tap on a track plays it and then the rest of the album or playlist. The card adds the track
 * and then the whole album to the queue instead, so the track is in there twice and every further
 * tap adds all of it again.
 */
export function installPlayFromTrack() {
  whenDefined('mpc-collection-track-row', (prototype) => {
    const { playTrackEnqueuePlaylist: playAsCard } = prototype;
    prototype.playTrackEnqueuePlaylist = async function () {
      // Another option means that a tap should only add the track to the queue.
      if (this.browserConfig.default_enqueue_option !== 'play_now') return playAsCard.call(this);
      const isArtist = hostOf(this).localName === 'mpc-collection-artist-view';
      const play = isArtist ? playList : playCollection;
      return play(this).catch((error) => warn('play from track', error));
    };
  });
}

/** Only Music Assistant itself can start an album or a playlist in the middle. */
async function playCollection(row) {
  const { hass, activeEntityId: entityId, collectionURI, track, cardConfig } = row;
  const queueId = getState(entityId)?.attributes.active_queue;
  const user = massUserOf(cardConfig);
  try {
    if (!queueId) throw new Error('no queue');
    const { entries } = await hass.callWS({ type: 'mass_queue/get_info', entity_id: entityId });
    const command = {
      config_entry_id: entries.mass_queue,
      command: 'player_queues/play_media',
      data: {
        queue_id: String(queueId),
        media: collectionURI,
        option: 'replace',
        start_item: track.media_content_id,
        ...(user && { user }),
      },
    };
    await hass.callService('mass_queue', 'send_command', command, undefined, false);
  } catch (error) {
    // For example when the album plays from another source, where the track has another address.
    warn('play from track', error);
    await playList(row);
  }
}

/** The tracks of an artist are put together by this addon, so name each of them. */
function playList(row) {
  const tracks = hostOf(row).tracks ?? [];
  const start = tracks.indexOf(row.track);
  const following = start < 0 ? [row.track] : tracks.slice(start, start + MAX_TRACKS);
  return row.hass.callService('music_assistant', 'play_media', {
    entity_id: row.activeEntityId,
    media_id: following.map((track) => track.media_content_id),
    media_type: 'track',
    enqueue: 'replace',
  });
}
