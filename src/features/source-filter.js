import { addHassFilter, onCard } from '../lib/card.js';
import { closestAcrossShadow, createElement } from '../lib/dom.js';
import { getHass } from '../lib/home-assistant.js';
import { getLibraryOfSources, searchSources } from '../lib/library-requests.js';
import { warn } from '../lib/log.js';
import { massUserOf } from '../lib/mass-user.js';
import { afterUpdate, refresh } from '../lib/patch.js';
import {
  getAvailableServices,
  getSelectedSources,
  getSelection,
  isSelected,
  loadSourceFilter,
  selectServices,
} from '../lib/sources.js';
import { setPageFlag } from '../lib/tab-bar.js';
import { reloadLibrary } from './library-loading.js';

const TAG = 'mpc-media-browser';
const FEATURE = 'source filter';
/** Several taps in a row load the library only once. */
const RELOAD_DELAY = 500;

// mdi:playlist-music
const ALL = {
  label: 'Alle',
  icon: 'M15,6H3V8H15V6M15,10H3V12H15V10M3,16H11V14H3V16M17,6V14.18C16.69,14.07 16.35,14 16,14A3,3 0 0,0 13,17A3,3 0 0,0 16,20A3,3 0 0,0 19,17V8H22V6H17Z',
};

const REQUESTS = { get_library: getLibraryOfSources, search: searchSources };

let filterRequest;
let entryId;

/**
 * Shows only what comes from the selected services, in the library and in the search. Everyone has
 * their own selection, and it stays until they change it.
 */
export function installSourceFilter() {
  addHassFilter(filterRequests);
  onCard(FEATURE, (card) => {
    // The library keeps the hass object it was created with, and that may be an unfiltered one.
    const library = card._controller.Browser;
    library.hass = filterRequests(library.hass, card);
    library.actions.hass = library.hass;
    loadFilter(card).then(
      () => getSelectedSources() && reload(card),
      (error) => warn(FEATURE, error),
    );
  });
  afterUpdate(TAG, FEATURE, updateChips);
}

function loadFilter(card) {
  filterRequest ??= (async () => {
    const entityId = card.config.entities[0].entity_id;
    const info = await getHass().callWS({ type: 'mass_queue/get_info', entity_id: entityId });
    entryId = info.entries.mass_queue;
    await loadSourceFilter(massUserOf(card.config), entityId, entryId);
  })();
  filterRequest.catch(() => (filterRequest = undefined));
  return filterRequest;
}

function filterRequests(hass, card) {
  if (hass.filtersSources) return hass;
  return {
    ...hass,
    filtersSources: true,
    callWS: async (message) => {
      const { type, domain, service, service_data: data } = message;
      const sources = type === 'call_service' && getSelectedSources();
      if (!sources) return hass.callWS(message);
      if (domain === 'music_assistant' && REQUESTS[service]) {
        const username = massUserOf(card.config);
        return { response: await REQUESTS[service]({ username, entryId, sources, data }) };
      }
      const answer = await hass.callWS(message);
      return domain === 'mass_queue' && service === 'get_recommendations'
        ? { response: { response: filterRecommendations(answer.response.response) } }
        : answer;
    },
  };
}

/** Rows of a service, and the matching items of rows that Music Assistant has put together. */
export function filterRecommendations(rows) {
  if (!getSelectedSources()) return rows;
  const services = getAvailableServices().flatMap(({ ids }) => ids);
  return rows
    .map((row) => {
      if (services.includes(row.provider)) return isSelected([row.provider]) ? row : undefined;
      return { ...row, items: row.items.filter(({ sources }) => isSelected(sources ?? [])) };
    })
    .filter((row) => row?.items.length);
}

function updateChips(browser) {
  const services = getAvailableServices();
  const isVisible = services.length > 1 && browser.activeSubSection === 'main';
  setPageFlag(browser, 'data-sources', isVisible);
  setPageFlag(browser, 'data-filtered-out', isFilteredOut(browser));
  if (!isVisible) return;

  const selection = getSelection();
  let bar = browser.shadowRoot.querySelector('#source-filter');
  if (!bar) {
    bar = createElement(
      'div',
      { id: 'source-filter', role: 'group', ariaLabel: 'Anbieter' },
      createChip(ALL, () => select(browser, [])),
      ...services.map((entry) => createChip(entry, () => toggle(browser, entry.service))),
    );
    browser.shadowRoot.append(bar);
  }
  const [all, ...chips] = bar.children;
  all.ariaPressed = String(!getSelectedSources());
  chips.forEach((chip, index) => {
    chip.ariaPressed = String(selection.includes(services[index].service));
  });
}

const isFilteredOut = (browser) =>
  !!getSelectedSources() &&
  !isSearching(browser) &&
  browser.activeSubSection !== 'collection' &&
  !browser.browserController?._updatingCards &&
  browser.activeCards?.length === 0;

const createChip = ({ label, icon }, onclick) =>
  createElement(
    'button',
    { type: 'button', ariaLabel: label, title: label, onclick },
    createElement('ha-svg-icon', { path: icon }),
    createElement('span', { textContent: label }),
  );

function toggle(browser, service) {
  const selection = getSelection();
  select(
    browser,
    selection.includes(service)
      ? selection.filter((other) => other !== service)
      : [...selection, service],
  );
}

let timer;

function select(browser, services) {
  selectServices(services);
  refresh(browser);
  browser.toggleAttribute('data-filtering', true);
  clearTimeout(timer);
  const card = closestAcrossShadow(browser, 'mass-player-card');
  timer = setTimeout(() => reload(card), RELOAD_DELAY);
}

let latestReload = 0;

async function reload(card) {
  const run = ++latestReload;
  const findBrowser = () => card.shadowRoot.querySelector(TAG);
  if (isSearching(findBrowser())) findBrowser().searchMedia();
  await reloadLibrary(card);
  const browser = findBrowser();
  if (run !== latestReload || !browser) return;
  browser.toggleAttribute('data-filtering', false);
  if (isSearching(browser)) return;
  // The card keeps the old content if the page has nothing to show any more.
  const { activeSection: section, activeSubSection: type } = browser;
  if (browser.cards?.[section]?.[type]) browser.setActiveCards();
  else browser.activeCards = [];
  browser.scrollCardsToTop();
  refresh(browser);
}

const isSearching = (browser) => browser?.activeSection === 'search';
