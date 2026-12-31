import { callService, getState } from './home-assistant.js';
import { warn } from './log.js';

export async function setSpeakerVolume({ entity_id: entityId, attributes }, percent) {
  try {
    if (attributes.is_volume_muted) {
      await callService('media_player', 'volume_mute', {
        entity_id: entityId,
        is_volume_muted: false,
      });
    }
    await callService('media_player', 'volume_set', {
      entity_id: entityId,
      volume_level: percent / 100,
    });
  } catch (error) {
    warn('volume', error);
  }
}

export async function muteSpeakers(entityIds, isMuted) {
  try {
    await callService('media_player', 'volume_mute', {
      entity_id: entityIds,
      is_volume_muted: isMuted,
    });
  } catch (error) {
    warn('volume', error);
  }
}

/** Average volume of the speakers in percent. */
export function averageVolume(group) {
  const levels = group
    .map((entityId) => getState(entityId)?.attributes.volume_level)
    .filter((level) => typeof level === 'number');
  const total = levels.reduce((sum, level) => sum + level, 0);
  return levels.length ? (total / levels.length) * 100 : 0;
}
