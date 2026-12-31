import { callServiceWithResponse, getHass } from './home-assistant.js';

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

/** Sends a command to Music Assistant on behalf of the user. */
export async function askAsUser(username, entryId, command, data) {
  try {
    const { result } = await callServiceWithResponse('mass_queue', 'send_command', {
      config_entry_id: entryId,
      command,
      data: { ...data, ...(username && { user: username }) },
    });
    return result;
  } catch (error) {
    // The integration reports an empty list as an error.
    if (/expected a dictionary/.test(error.message)) return [];
    throw error;
  }
}

/** Address of an item's cover, if the browser can load it without Music Assistant. */
export function imageOf(item) {
  const thumbnail = item?.metadata?.images?.find(({ type }) => type === 'thumb');
  return thumbnail?.remotely_accessible ? thumbnail.path : null;
}
