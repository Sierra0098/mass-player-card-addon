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

/** The card that was tapped last. Others can exist that are never drawn. */
let card;
let notice;
let lastTapped = {};

/**
 * It takes a few seconds until a speaker plays what was tapped. Show right away what is starting,
 * and keep showing it until the speaker reports it.
 */
export function installStartNotice() {
  addHassFilter(watchServices);
  onHassChange(() => notice?.check());
  onCard('start notice', (tappedCard) => {
    const onClick = (event) => {
      card = tappedCard;
      rememberTapped(event);
    };
    tappedCard.shadowRoot.addEventListener('click', onClick, { capture: true });
    // Both keep the hass object they were created with, and that may be before the addon came.
    const { Browser: library, Queue: queue } = tappedCard._controller;
    for (const controller of [library, queue]) {
      controller.hass = watchServices(controller.hass);
      controller.actions.hass = controller.hass;
    }
  });
}

function watchServices(hass) {
  if (hass.hasStartNotice) return hass;
  return {
    ...hass,
    hasStartNotice: true,
    callService: (domain, service, data, ...rest) => {
      const request = hass.callService(domain, service, data, ...rest);
      const item = card && describeStart(service, data);
      if (item) notice = new StartNotice(item, request);
      return request;
    },
  };
}

/** What a service is about to play, or undefined if it does something else. */
function describeStart(service, data) {
  if (service === 'play_queue_item') {
    const { queue } = card._controller.Queue;
    const item = queue?.find(({ queue_item_id: id }) => id === data.queue_item_id);
    return { title: item?.media_title, cover: item?.media_image };
  }
  if (service === 'play_media') {
    return { ...lastTapped, isQueued: QUEUE_OPTIONS.includes(data.enqueue) };
  }
  const isPlayCommand = service === 'send_command' && data.command === 'player_queues/play_media';
  return isPlayCommand ? { ...lastTapped } : undefined;
}

function rememberTapped(event) {
  const place = event.composedPath().find(({ localName }) => PLACES.includes(localName));
  if (!place) return;
  const { title } = describe(place);
  lastTapped = { title, cover: place.shadowRoot.querySelector('img')?.src };
}

class StartNotice {
  #entityId;
  #isQueued;
  #before;
  #isStarted = false;
  #element;
  #text = createElement('small');
  #timers = [];

  constructor({ title = 'Musik', cover, isQueued }, request) {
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

    notice?.remove();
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
    const name = speakerName(card, this.#entityId);
    const others = shownGroup(this.#entityId).length - 1;
    return others > 0 ? `${name} +${others}` : name;
  }
}
