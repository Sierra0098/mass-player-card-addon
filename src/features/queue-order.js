import { onCard } from '../lib/card.js';
import { callServiceWithResponse, getHass, getState } from '../lib/home-assistant.js';
import { warn } from '../lib/log.js';

const MAX_ITEMS = 500;
const RETRY_DELAY = 100;
const SMART_SHUFFLE_DELAY = 2000;

/**
 * The mass_queue integration only reads the queue again when its length changes. After a shuffle or
 * a move the length is the same, so it keeps handing out the old order. Ask Music Assistant itself
 * whenever the order may have changed.
 */
export function installQueueOrder() {
  onCard('queue order', (card) => {
    const queue = card._controller.Queue;
    repeatSkippedUpdates(queue);
    useRealOrder(card, queue);
  });
}

/** The card ignores changes that arrive while it is still loading the queue. */
function repeatSkippedUpdates(queue) {
  const { _getQueue: loadQueue } = queue;
  let retry;
  queue._getQueue = async function (attempt) {
    if (!this._updatingQueue) return loadQueue.call(this, attempt);
    clearTimeout(retry);
    retry = setTimeout(() => this.getQueue(), RETRY_DELAY);
    return undefined;
  };
}

function useRealOrder(card, queue) {
  const { actions } = queue;
  const { getQueue } = actions;
  const markCurrent = createCurrentMarker();
  let known;

  const reload = () => {
    known = undefined;
    return queue.getQueue();
  };

  actions.getQueue = async function (options) {
    const entityId = this.player_entity;
    const listed = await getQueue.call(this, options);
    if (!listed?.length) return listed;

    const { active_queue: queueId, shuffle } = getState(entityId)?.attributes ?? {};
    const key = JSON.stringify([queueId, shuffle, listed.map((item) => item.queue_item_id)]);
    if (known?.key !== key) {
      const shuffled = known?.queueId === queueId && known.shuffle !== shuffle;
      const items = await loadItems(entityId, queueId, options?.offset).catch((error) => {
        warn('queue order', error);
        return listed;
      });
      known = { key, queueId, shuffle, items };
      // Smart shuffle reports the new state before it has finished sorting.
      if (shuffled) setTimeout(reload, SMART_SHUFFLE_DELAY);
    }

    const listedById = new Map(listed.map((item) => [item.queue_item_id, item]));
    const items = known.items.map((item) => ({
      ...(listedById.get(item.queue_item_id) ?? item),
    }));
    await markCurrent(entityId, items).catch((error) => warn('current track', error));
    return items;
  };

  for (const move of ['MoveQueueItemUp', 'MoveQueueItemDown', 'MoveQueueItemNext']) {
    const moveItem = actions[move];
    actions[move] = async function (queueItemId) {
      await moveItem.call(this, queueItemId);
      await reload();
    };
  }

  void onQueueEvent(card, ({ queue_id: queueId, current_item: current, next_item: next }) => {
    if (queueId === known?.queueId && !isFollowedBy(known.items, current, next)) void reload();
  });
  void reload();
}

/**
 * The card finds the current track by its id. Music Assistant may give a track the id from the own
 * library when it starts, but the listed queue keeps the old one, and the player shows no cover.
 * Hand over the new id in that case.
 */
function createCurrentMarker() {
  let current = {};
  return async (entityId, items) => {
    const { media_content_id: contentId } = getState(entityId)?.attributes ?? {};
    if (!contentId || items.some((item) => item.media_content_id === contentId)) return;
    if (current.contentId !== contentId) {
      const queues = await callServiceWithResponse('music_assistant', 'get_queue', {
        entity_id: entityId,
      });
      const item = queues[entityId]?.current_item;
      if (item?.media_item?.uri !== contentId) return;
      current = { contentId, itemId: item.queue_item_id };
    }
    const item = items.find(({ queue_item_id: id }) => id === current.itemId);
    if (item) item.media_content_id = contentId;
  };
}

/** Events of the integration, only available to administrators. */
async function onQueueEvent(card, listener) {
  const { connection, user } = getHass();
  if (!user.is_admin) return;
  const unsubscribe = await connection.subscribeEvents(({ data }) => {
    if (!card.isConnected) void unsubscribe();
    else if (data.type === 'queue_updated') listener(data.data);
  }, 'mass_queue');
}

function isFollowedBy(items, current, next) {
  if (!current || !next) return true;
  const index = items.findIndex((item) => item.queue_item_id === current.queue_item_id);
  return items[index + 1]?.queue_item_id === next.queue_item_id;
}

async function loadItems(entityId, queueId, offset = 0) {
  const { entries } = await getHass().callWS({ type: 'mass_queue/get_info', entity_id: entityId });
  const { result } = await callServiceWithResponse('mass_queue', 'send_command', {
    config_entry_id: entries.mass_queue,
    command: 'player_queues/items',
    data: { queue_id: String(queueId), limit: MAX_ITEMS, offset: Math.max(offset, 0) },
  });
  return result.map(toQueueItem);
}

/** Same shape as the items of the integration. */
const toQueueItem = ({ queue_item_id: id, name, media_item: media, image }) => ({
  queue_item_id: id,
  media_title: media?.name ?? name,
  media_album_name: media?.album?.name ?? '',
  media_artist: (media?.artists ?? []).map((artist) => artist.name).join(', '),
  media_content_id: media?.uri ?? '',
  media_image: image?.remotely_accessible ? image.path : '',
  favorite: media?.favorite ?? false,
});
