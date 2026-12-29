import { getHass } from './home-assistant.js';

const sourceRequests = new Map();

/** Name of the Music Assistant user that the card's option `user` gives the current HA user. */
export function massUserOf(config) {
  const user = config?.user;
  if (!Array.isArray(user)) return user || undefined;
  const hassUserId = getHass().user.id;
  return user.find((entry) => entry.hass_user_id === hassUserId)?.mass_username;
}

/** Ids of the music sources the user may see, or an empty list if there is no limit. */
export function loadSources(username, entityId) {
  if (!sourceRequests.has(username)) {
    const request = getHass()
      .callWS({ type: 'mass_queue/get_user_info', entity_id: entityId, username })
      .then((info) => info.provider_filter ?? []);
    request.catch(() => sourceRequests.delete(username));
    sourceRequests.set(username, request);
  }
  return sourceRequests.get(username);
}
