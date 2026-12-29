import { hostOf, wait } from '../lib/dom.js';
import { warn } from '../lib/log.js';
import { afterUpdate, onRenderRoot, refresh } from '../lib/patch.js';
import { ofSelectedSource } from './playlist-sources.js';

const TAG = 'mpc-browser-cards';
const PAGE_SIZE = 50;
/** Drawing a whole part at once would block the browser for half a second. */
const STEP = 10;
const STEP_DELAY = 60;
/** Load the next part when less than this many screens are left below. */
const SCREENS_AHEAD = 2;

const LOADERS = { favorites: 'getFavoriteSection', recents: 'getRecentSection' };

/** Per list: how many items Music Assistant has already sent, and whether that was the last part. */
const progress = new WeakMap();
const loading = new WeakSet();

/**
 * The card loads only the first items of each list, 25 unless configured otherwise. Load the rest
 * in parts while the user scrolls.
 */
export function installLibraryPaging() {
  onRenderRoot(TAG, (cards, root) => {
    root.addEventListener('scroll', () => loadIfNeeded(cards), { capture: true, passive: true });
  });
  afterUpdate(TAG, 'library paging', loadIfNeeded);
}

async function loadIfNeeded(cards) {
  const browser = hostOf(cards);
  const library = browser?.browserController;
  const { activeSection: section, activeSubSection: type } = browser ?? {};
  const limit = browser?.config?.[section]?.[`${type}s`]?.limit;
  const list = library?.items?.[section]?.[type];
  if (!LOADERS[section] || !limit || !list || loading.has(cards) || !isNearEnd(cards)) return;

  const { offset, isComplete } = progress.get(list) ?? {
    offset: limit,
    isComplete: list.length < limit,
  };
  if (isComplete) return;

  loading.add(cards);
  cards.toggleAttribute('data-loading-more', true);
  try {
    const page = await loadPage(library, section, type, offset);
    const known = new Set(list.map(idOf));
    const grown = [...list, ...page.filter((item) => !known.has(idOf(item)))];
    progress.set(grown, { offset: offset + PAGE_SIZE, isComplete: page.length < PAGE_SIZE });

    // Meanwhile the library may have been loaded again, or the user may have left the list.
    if (library.items[section][type] !== list) return;
    library.items[section][type] = grown;
    const isOpen = () => browser.activeSection === section && browser.activeSubSection === type;
    for (let count = list.length + STEP; isOpen(); count += STEP) {
      browser.activeCards = ofSelectedSource(browser, grown.slice(0, count));
      if (count >= grown.length) break;
      await wait(STEP_DELAY);
    }
  } catch (error) {
    progress.set(list, { offset, isComplete: true });
    warn('library paging', error);
  } finally {
    loading.delete(cards);
    cards.toggleAttribute('data-loading-more', false);
    // The next part may be needed right away.
    refresh(cards);
  }
}

function isNearEnd(cards) {
  const {
    scrollTop = 0,
    clientHeight = 0,
    scrollHeight = 0,
  } = cards.shadowRoot.querySelector('.icons') ?? {};
  return clientHeight > 0 && scrollHeight - scrollTop - clientHeight < SCREENS_AHEAD * clientHeight;
}

/** The card's own loader turns the answer into tiles, but knows no offset. So add it here. */
function loadPage(library, section, type, offset) {
  const { hass } = library.actions;
  const callWS = (message) =>
    hass.callWS(
      message.service === 'get_library'
        ? { ...message, service_data: { ...message.service_data, offset } }
        : message,
    );
  const actions = Object.create(library.actions, { hass: { value: { ...hass, callWS } } });
  const pageLoader = Object.create(library, { actions: { value: actions } });
  const { favorites_only: favoritesOnly } = library.browserConfig[section][`${type}s`];
  return pageLoader[LOADERS[section]]({ limit: PAGE_SIZE, items: [] }, type, favoritesOnly);
}

const idOf = ({ data }) => data.media_content_id;
