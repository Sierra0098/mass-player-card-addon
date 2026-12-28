import { onCard } from '../lib/card.js';
import { nextFrame, wait } from '../lib/dom.js';
import { warn } from '../lib/log.js';

const PLAYER = 'music-player';
const WIDE_LAYOUT = 640;
const COLUMN_GAP = 36;
const OPEN_DURATION = 490;
const CLOSE_DURATION = 430;
const PREPARE_TIMEOUT = 200;
const MEASURE_DELAYS = [0, 250, 500, 1200];

const RENDERERS = {
  renderPlayers: 'players',
  renderPlayerQueue: 'queue',
  renderMediaBrowser: 'media-browser',
};

/**
 * Moves between the player and the other views. The player stays in place and the other view slides
 * over it as a sheet. It stays rendered on the way back until it has left the screen. Wide cards
 * show the player on the left and the other view on the right.
 *
 * `data-sheet` drives the CSS. On a sheet: preparing, below, open, closing. On the player: open,
 * covered, closing. No attribute means that nothing moves.
 */
export const installSheetNavigation = () =>
  onCard('sheet navigation', (card) => new SheetNavigation(card));

class SheetNavigation {
  #card;
  #section;
  #pendingChange;
  #closingSection;
  #isClosing = false;
  #isWide = false;
  #sideSection = 'queue';
  #run = 0;

  constructor(card) {
    this.#card = card;
    this.#keepSectionsRendered();
    card.addController(this);
    card.style.display = 'block';
    new ResizeObserver(() => this.#updateLayout()).observe(card);
    card.requestUpdate();
  }

  /** The card only renders the active section. Tell each renderer what should be visible. */
  #keepSectionsRendered() {
    const card = this.#card;
    const prototype = Object.getPrototypeOf(card);
    const renderAs = (method, section) =>
      prototype[method].call({
        config: card.config,
        active_section: section,
        playerSelected: card.playerSelected,
        browserItemSelected: card.browserItemSelected,
      });

    card.renderMusicPlayer = () => renderAs('renderMusicPlayer', PLAYER);
    for (const [method, section] of Object.entries(RENDERERS)) {
      card[method] = () => renderAs(method, this.#isRendered(section) ? section : '');
    }
  }

  #isRendered(section) {
    const { active_section: active } = this.#card;
    const visible = this.#isWide && active === PLAYER ? this.#sideSection : active;
    return section === visible || section === this.#closingSection;
  }

  hostUpdate() {
    const section = this.#card.active_section;
    if (!section) return;
    if (this.#isWide && section === PLAYER) {
      this.#closingSection = undefined;
      queueMicrotask(() => this.#returnToSideSection());
      return;
    }
    if (section !== PLAYER) this.#sideSection = section;
    if (section === this.#section) return;
    this.#closingSection = section === PLAYER ? this.#section : undefined;
    this.#pendingChange = { from: this.#section, to: section };
    this.#section = section;
  }

  hostUpdated() {
    for (const panel of this.#panels()) {
      panel.firstElementChild?.toggleAttribute('data-wide', this.#isWide);
    }
    const change = this.#pendingChange;
    if (!change) return;
    this.#pendingChange = undefined;
    this.#navigate(change).catch((error) => warn('sheet navigation', error));
  }

  /** On a wide card the player is always visible and never a section of its own. */
  #returnToSideSection() {
    if (this.#isWide && this.#card.active_section === PLAYER) {
      this.#card.active_section = this.#sideSection;
    }
  }

  #updateLayout() {
    const card = this.#card;
    const width = card.offsetWidth;
    if (!width) return;
    card.style.setProperty('--column-width', `${Math.floor((width - COLUMN_GAP) / 2)}px`);
    const isWide = width >= WIDE_LAYOUT;
    if (isWide === this.#isWide) return;
    this.#isWide = isWide;
    this.#section = undefined;
    card.toggleAttribute('data-wide', isWide);
    card.requestUpdate();
    card.updateComplete.then(() => isWide && this.#showSideBySide());
  }

  #panels() {
    return [...this.#card.shadowRoot.querySelectorAll('wa-tab-panel')];
  }

  #panel(section) {
    return this.#panels().find((panel) => panel.getAttribute('name') === section);
  }

  #view(section) {
    return this.#panel(section)?.firstElementChild ?? undefined;
  }

  async #navigate({ from, to }) {
    if (this.#isWide) this.#showSideBySide();
    else if (to === PLAYER) await this.#closeSheet(from);
    else await this.#openSheet(to, { fromPlayer: from === PLAYER });
  }

  #showSideBySide() {
    this.#run++;
    this.#isClosing = false;
    for (const panel of this.#panels()) {
      panel.removeAttribute('data-moving');
      setSheet(panel.firstElementChild, undefined);
    }
    this.#measureRepeatedly(this.#view(this.#sideSection));
  }

  async #closeSheet(section) {
    const run = ++this.#run;
    const player = this.#view(PLAYER);
    const view = this.#view(section);
    if (!view) {
      setSheet(player, undefined);
      return;
    }
    this.#panel(section).setAttribute('data-moving', '');
    setSheet(player, 'closing');
    setSheet(view, 'open');
    forceLayout(view);
    setSheet(view, 'closing');
    this.#isClosing = true;
    await wait(CLOSE_DURATION);
    if (run !== this.#run) return;
    setSheet(player, undefined);
    this.#isClosing = false;
    this.#closingSection = undefined;
    this.#card.requestUpdate();
  }

  async #openSheet(section, { fromPlayer }) {
    const run = ++this.#run;
    const isCurrent = () => run === this.#run;
    const player = this.#view(PLAYER);
    const panel = this.#panel(section);
    const view = this.#view(section);
    if (!view) return;

    // A sheet that is still on its way down turns around, any other starts below the screen.
    const turnsAround = this.#isClosing && view.dataset.sheet === 'closing';
    this.#isClosing = false;
    if (fromPlayer) {
      if (!turnsAround) {
        panel.setAttribute('data-moving', '');
        await this.#prepare(view, isCurrent);
        if (!isCurrent()) return;
      }
      setSheet(view, 'open');
      setSheet(player, 'open');
      await wait(OPEN_DURATION);
      if (!isCurrent()) return;
    }
    panel.removeAttribute('data-moving');
    setSheet(view, undefined);
    setSheet(player, 'covered');
    this.#measureRepeatedly(view);
  }

  /** Renders the view invisibly first, so that the sheet does not slide up empty. */
  async #prepare(view, isCurrent) {
    setSheet(view, 'preparing');
    const start = performance.now();
    do {
      await nextFrame();
      if (!isCurrent()) return;
      measureLists(view);
    } while (!hasContent(view) && performance.now() - start < PREPARE_TIMEOUT);
    await nextFrame();
    if (!isCurrent()) return;
    setSheet(view, 'below');
    forceLayout(view);
    await nextFrame();
  }

  /** Long lists only draw what was visible when they last measured themselves. */
  async #measureRepeatedly(view) {
    if (!view) return;
    const run = this.#run;
    for (const delay of MEASURE_DELAYS) {
      await wait(delay);
      if (run !== this.#run) return;
      measureLists(view);
    }
  }
}

function setSheet(view, state) {
  if (!view) return;
  if (state) view.dataset.sheet = state;
  else delete view.dataset.sheet;
}

const forceLayout = (element) => element.getBoundingClientRect();

const hasContent = ({ shadowRoot }) =>
  !!shadowRoot?.querySelector('mpc-queue-media-row, mpc-player-row, [data-empty]') ||
  !!shadowRoot?.querySelector('mpc-sections-view, mpc-collection-view')?.shadowRoot
    ?.childElementCount;

function measureLists(view) {
  for (const list of findLists(view.shadowRoot)) {
    keepRowsWhileMoving(list, view);
    for (const target of [list, list.parentElement]) target?.dispatchEvent(new Event('scroll'));
  }
}

function findLists(root) {
  const lists = [];
  for (const element of root?.querySelectorAll('*') ?? []) {
    if (element.localName === 'lit-virtualizer') lists.push(element);
    // Rows and cards hold no lists. Skipping them keeps this cheap.
    else if (/^mpc-(?!.*(row|card)$)/.test(element.localName)) {
      lists.push(...findLists(element.shadowRoot));
    }
  }
  return lists;
}

/**
 * A moving sheet is partly off screen. The list would throw away its rows and build all of them
 * again at the end, which takes about 0.2 seconds. So it must not measure itself meanwhile.
 */
function keepRowsWhileMoving(list, view) {
  const virtualizer = Object.getOwnPropertySymbols(list)
    .map((symbol) => list[symbol])
    .find((value) => typeof value?._updateView === 'function');
  if (!virtualizer || Object.hasOwn(virtualizer, '_updateView')) return;
  const { _updateView: updateView } = virtualizer;
  virtualizer._updateView = function () {
    const isMoving = ['below', 'open', 'closing'].includes(view.dataset.sheet);
    if (!isMoving || list.childElementCount <= 1) updateView.call(this);
  };
}
