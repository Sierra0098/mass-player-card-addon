const ACTIVE_STATES = ['playing', 'paused', 'buffering'];
const MUSIC_ASSISTANT = 'music_assistant';

const isActive = (state) => ACTIVE_STATES.includes(state?.state);

export const playsFromMusicAssistant = (state) =>
  isActive(state) && state.attributes.app_id === MUSIC_ASSISTANT;

/** Music that comes straight from Spotify, AirPlay and so on, past Music Assistant. */
export const playsFromOtherApp = (state) =>
  isActive(state) && state.attributes.app_id !== MUSIC_ASSISTANT && !!state.attributes.media_title;

/** Members of the speaker's group, leader first. Empty when the speaker is on its own. */
export function groupOf(state, entityId) {
  const members = state?.attributes.group_members ?? [];
  return members.length > 1 && members.includes(entityId) ? members : [];
}
