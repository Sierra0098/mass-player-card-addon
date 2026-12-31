import { onCard } from '../lib/card.js';
import { warn } from '../lib/log.js';

const SERVICES = {
  removeQueueItem: 'remove_queue_item',
  MoveQueueItemNext: 'move_queue_item_next',
  MoveQueueItemUp: 'move_queue_item_up',
  MoveQueueItemDown: 'move_queue_item_down',
};
const LOCKED = /already played|lined up next/i;

/**
 * The speaker loads the next track ahead of time, and from then on Music Assistant refuses to
 * remove or move it. The card shows the track as removed anyway, next to an English error. Explain
 * it instead and bring the track back.
 */
export function installQueueEditing() {
  onCard('queue editing', (card) => {
    const queue = card._controller.Queue;
    for (const [method, service] of Object.entries(SERVICES)) {
      queue.actions[method] = async function (queueItemId) {
        const data = { entity: this.player_entity, queue_item_id: queueItemId };
        try {
          await this.hass.callService('mass_queue', service, data, undefined, false);
        } catch (error) {
          warn('queue editing', error);
          notify(card, error);
          await queue.getQueue();
        }
      };
    }
  });
}

function notify(card, { message = '' }) {
  const text = LOCKED.test(message)
    ? 'Der nächste Titel ist schon auf dem Lautsprecher geladen und lässt sich nicht mehr ändern.'
    : `Die Warteschlange ließ sich nicht ändern. ${message}`;
  card.dispatchEvent(
    new CustomEvent('hass-notification', {
      detail: { message: text },
      bubbles: true,
      composed: true,
    }),
  );
}
