import { createElement, nextFrame, wait } from '../lib/dom.js';
import { getState } from '../lib/home-assistant.js';
import styles from '../styles/start-screen.css';

const STACK = 'hui-vertical-stack-card';
const POLL_INTERVAL = 200;
const TIMEOUT = 60_000;
/** Shorter than this the screen would only flicker. */
const MIN_DURATION = 800;
const ERROR_DURATION = 3500;

let isBusy = false;

/**
 * Some devices take long until Home Assistant reports them as started. A button-card with
 * `start_screen` covers the stack it is in meanwhile, and no other such button does anything.
 */
export function installStartScreen() {
  window.addEventListener('hass-action', onAction, { capture: true });
}

function onAction(event) {
  const path = event.composedPath();
  const screen = path[0]._config?.start_screen;
  if (!screen) return;
  if (isBusy) {
    event.stopImmediatePropagation();
    return;
  }

  const { target } = event.detail.config[`${event.detail.action}_action`];
  const entityId = [target.entity_id].flat()[0];
  const wanted = [screen.until].flat();
  const isReached = () => wanted.includes(getState(entityId)?.state);
  const stack = path.findLast(({ localName }) => localName === STACK);
  if (stack && !isReached()) showUntil(isReached, stack, screen);
}

async function showUntil(isReached, stack, { title, icon }) {
  isBusy = true;
  const text = createElement('p', { textContent: 'Das dauert einen Moment' });
  const heading = createElement('strong', { textContent: title });
  const element = createElement(
    'div',
    { id: 'start-screen', role: 'status' },
    createElement('div', { className: 'symbol' }, createElement('ha-icon', { icon })),
    heading,
    text,
  );
  const style = createElement('style', { textContent: styles });
  stack.shadowRoot.append(style, element);
  await nextFrame();
  stack.toggleAttribute('data-starting', true);

  await wait(MIN_DURATION);
  for (let waited = MIN_DURATION; waited < TIMEOUT && !isReached(); waited += POLL_INTERVAL) {
    await wait(POLL_INTERVAL);
  }
  if (!isReached()) {
    element.toggleAttribute('data-failed', true);
    heading.textContent = 'Keine Antwort vom Gerät';
    text.textContent = 'Versuche es noch einmal';
    await wait(ERROR_DURATION);
  }

  stack.removeAttribute('data-starting');
  isBusy = false;
  await Promise.allSettled(element.getAnimations().map((animation) => animation.finished));
  element.remove();
  style.remove();
}
