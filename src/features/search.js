import { warn } from '../lib/log.js';
import { afterUpdate, whenDefined } from '../lib/patch.js';
import { getSelection } from '../lib/sources.js';

const TAG = 'mpc-media-browser';
const FEATURE = 'search';
const MIN_LENGTH = 3;
const LIBRARY_DELAY = 300;
const RESULT_LIMIT = 20;
const SEARCH_SECTIONS = ['search', 'search-collection'];
const TYPES_COMPARED_BY_NAME = ['track', 'album', 'artist'];

/** Per browser: the running search and the note below the results ('searching', 'empty' or none). */
const searches = new WeakMap();
const notes = new WeakMap();

/**
 * Music Assistant waits up to 8 seconds for slow services. Show matches from the own library right
 * away and append the online matches when they arrive.
 */
export function installSearch() {
  whenDefined(TAG, (prototype) => {
    prototype.searchMedia = function () {
      return search(this, { online: true });
    };
    keepResults(prototype);
  });

  const prepared = new WeakSet();
  afterUpdate(TAG, FEATURE, (browser) => {
    if (!prepared.has(browser)) {
      prepared.add(browser);
      searchLibraryWhileTyping(browser);
    }
    if (!isSearching(browser) || !browser.searchTerm) {
      if (browser.searchLoading) browser.searchLoading = false;
      notes.delete(browser);
    }
    showNote(browser, notes.get(browser));
  });
}

/** The card clears the results whenever the library behind them has been loaded again. */
function keepResults(prototype) {
  const { get, set } = Object.getOwnPropertyDescriptor(prototype, 'cards');
  Object.defineProperty(prototype, 'cards', {
    configurable: true,
    get,
    set(cards) {
      const results = isSearching(this) && this.activeCards;
      set.call(this, cards);
      if (results) this.activeCards = results;
    },
  });
}

const isSearching = (browser) => SEARCH_SECTIONS.includes(browser.activeSection);

const searchKey = (browser) =>
  JSON.stringify([
    browser.activeEntityConfig?.entity_id,
    browser.searchTerm,
    browser.searchMediaType,
    browser.searchLibrary,
    getSelection(),
  ]);

function searchLibraryWhileTyping(browser) {
  const { onSearchInput } = browser;
  let timer;
  browser.onSearchInput = (event) => {
    clearTimeout(timer);
    if (event.target.value.trim().length < MIN_LENGTH) {
      clearResults(browser);
      return;
    }
    onSearchInput(event);
    timer = setTimeout(() => search(browser, { online: false }), LIBRARY_DELAY);
  };
}

function clearResults(browser) {
  clearTimeout(browser._searchTimeout);
  browser.searchTerm = '';
  browser.searchLoading = false;
  if (browser.activeSection === 'search') browser.activeCards = [];
}

async function search(browser, { online }) {
  const { browserController, searchTerm, searchMediaType, searchLibrary: libraryOnly } = browser;
  if (!browserController || searchTerm.length < MIN_LENGTH) return;

  const key = searchKey(browser);
  if (searches.get(browser)?.key !== key) searches.set(browser, { key });
  const current = searches.get(browser);
  const isCurrent = () =>
    searches.get(browser) === current && searchKey(browser) === key && isSearching(browser);

  const request = (onlyLibrary) =>
    browserController
      .search(
        browser.activeEntityConfig.entity_id,
        searchTerm,
        searchMediaType,
        onlyLibrary,
        RESULT_LIMIT,
      )
      .catch((error) => {
        warn(FEATURE, error);
        return [];
      });

  current.library ??= request(true);
  if (online && !libraryOnly) current.online ??= request(false);

  const libraryMatches = await current.library;
  if (!isCurrent()) return;
  browser.activeCards = libraryMatches;
  if (libraryOnly) {
    current.library = undefined;
    finish(browser, libraryMatches);
    return;
  }
  browser.searchLoading = !libraryMatches.length;
  showNote(browser, 'searching');
  if (!current.online) return;

  const onlineMatches = await current.online;
  current.library = undefined;
  current.online = undefined;
  if (!isCurrent()) return;
  browser.activeCards = mergeMatches(libraryMatches, onlineMatches, searchMediaType);
  finish(browser, browser.activeCards);
}

function finish(browser, matches) {
  browser.searchLoading = false;
  showNote(browser, matches.length ? undefined : 'empty');
}

function mergeMatches(libraryMatches, onlineMatches, mediaType) {
  const nameOf = (card) => `${card.title}|${card.data.media_artist}`.toLowerCase();
  const idOf = (card) => card.data.media_content_id;
  const knownIds = new Set(libraryMatches.map(idOf));
  const knownNames = new Set(
    TYPES_COMPARED_BY_NAME.includes(mediaType) ? libraryMatches.map(nameOf) : [],
  );
  const additional = onlineMatches.filter(
    (card) => !knownIds.has(idOf(card)) && !knownNames.has(nameOf(card)),
  );
  return [...libraryMatches, ...additional];
}

function showNote(browser, note) {
  notes.set(browser, note);
  browser.cardsElement?.toggleAttribute('data-searching', note === 'searching');
  browser.cardsElement?.toggleAttribute('data-empty', note === 'empty');
}
