import { addHassFilter, onCard, onHassChange, speakerName } from '../lib/card.js';
import { createElement } from '../lib/dom.js';
import { getState } from '../lib/home-assistant.js';
import { shownGroup } from './grouping.js';
import { PLACES, describe } from './play-menu.js';

const START_TIMEOUT = 30_000;
/** A track that starts again keeps its title, so trust the answer of the service after a while. */
const SAME_TRACK_DELAY = 4000;
const RESULT_DURATION = 1800;

/** Options that add to the queue without starting anything. */
const QUEUE_OPTIONS = ['add', 'next', 'replace_next'];

const notices = new WeakMap();
const lastTapped = new WeakMap();

/**
 * It takes a few seconds until a speaker plays what was tapped. Show right away what is starting,
 * and keep showing it until the speaker reports it.
 */
export function installStartNotice() {
  addHassFilter(watchServices);
  onHassChange((card) => notices.get(card)?.check());
  onCard('start notice', (card) => {
    card.shadowRoot.addEventListener('click', (event) => rememberTapped(card, event), {
      capture: true,
    });
    // Both keep the hass object they were created with, and that may be before the addon came.
    const { Browser: library, Queue: queue } = card._controller;
    for (const controller of [library, queue]) {
      controller.hass = watchServices(controller.hass, card);
      controller.actions.hass = controller.hass;
    }
  });
}

function watchServices(hass, card) {
  if (hass.hasStartNotice) return hass;
  return {
    ...hass,
    hasStartNotice: true,
    callService: (domain, service, data, ...rest) => {
      const request = hass.callService(domain, service, data, ...rest);
      const item = describeStart(card, service, data);
      if (item) new StartNotice(card, item, request);
      return request;
    },
  };
}

/** What a service is about to play, or undefined if it does something else. */
function describeStart(card, service, data) {
  if (service === 'play_queue_item') {
    const { queue } = card._controller.Queue;
    const item = queue?.find(({ queue_item_id: id }) => id === data.queue_item_id);
    return { title: item?.media_title, cover: item?.media_image };
  }
  if (service === 'play_media') {
    return { ...lastTapped.get(card), isQueued: QUEUE_OPTIONS.includes(data.enqueue) };
  }
  const isPlayCommand = service === 'send_command' && data.command === 'player_queues/play_media';
  return isPlayCommand ? { ...lastTapped.get(card) } : undefined;
}

function rememberTapped(card, event) {
  const place = event.composedPath().find(({ localName }) => PLACES.includes(localName));
  if (!place) return;
  const { title } = describe(place);
  lastTapped.set(card, { title, cover: place.shadowRoot.querySelector('img')?.src });
}

class StartNotice {
  #card;
  #entityId;
  #isQueued;
  #before;
  #isStarted = false;
  #element;
  #text = createElement('small');
  #timers = [];

  constructor(card, { title = 'Musik', cover, isQueued }, request) {
    this.#card = card;
    this.#entityId = card._controller.activeEntityId;
    this.#isQueued = isQueued;
    this.#before = getState(this.#entityId);

    this.#element = createElement(
      'div',
      { className: 'start-notice', role: 'status' },
      ...(cover ? [createElement('img', { src: cover, alt: '' })] : []),
      createElement('div', {}, createElement('strong', {}, title), this.#text),
      createElement('span', { className: 'start-notice-progress' }),
    );
    this.#text.textContent = isQueued ? 'Wird hinzugefügt …' : `Startet auf ${this.#speakers()} …`;

    notices.get(card)?.remove();
    notices.set(card, this);
    card.shadowRoot.querySelector('ha-card').append(this.#element);

    this.#after(START_TIMEOUT, () => this.#finish('Der Lautsprecher antwortet nicht', 'failed'));
    request.then(
      () => this.#onAnswer(),
      () => this.#finish('Das hat nicht geklappt', 'failed'),
    );
  }

  /** Ends the notice as soon as the speaker plays something new. */
  check() {
    if (this.#isQueued || this.#element.dataset.result) return;
    const { state, attributes } = getState(this.#entityId) ?? {};
    if (state !== 'playing') return;
    const { state: previousState, attributes: previous } = this.#before ?? {};
    const isNew =
      previousState !== 'playing' ||
      attributes.media_title !== previous.media_title ||
      attributes.media_content_id !== previous.media_content_id;
    if (isNew || this.#isStarted) {
      this.#finish(`Läuft auf ${this.#speakers()}`, 'done');
    }
  }

  remove() {
    this.#timers.forEach(clearTimeout);
    this.#element.remove();
    if (notices.get(this.#card) === this) notices.delete(this.#card);
  }

  #onAnswer() {
    if (this.#isQueued) {
      this.#finish('In der Warteschlange', 'done');
      return;
    }
    this.#after(SAME_TRACK_DELAY, () => {
      this.#isStarted = true;
      this.check();
    });
  }

  #finish(text, result) {
    if (this.#element.dataset.result) return;
    this.#text.textContent = text;
    this.#element.dataset.result = result;
    this.#after(RESULT_DURATION, async () => {
      this.#element.toggleAttribute('data-closing', true);
      const animations = this.#element.getAnimations().map((animation) => animation.finished);
      await Promise.allSettled(animations);
      this.remove();
    });
  }

  #after(delay, callback) {
    this.#timers.push(setTimeout(callback, delay));
  }

  #speakers() {
    const name = speakerName(this.#card, this.#entityId);
    const others = shownGroup(this.#entityId).length - 1;
    return others > 0 ? `${name} +${others}` : name;
  }
}
