import { createElement } from '../lib/dom.js';
import { afterUpdate, refresh, whenDefined } from '../lib/patch.js';

const TAG = 'mpc-media-browser';

const SECTIONS = [
  { value: 'favorites', label: 'Favoriten', icon: 'HEART' },
  { value: 'recents', label: 'Zuletzt', icon: 'RECENTS' },
  { value: 'recommendations', label: 'Empfehlungen', icon: 'SUGGESTIONS' },
];
const SEARCH_TYPES = [
  { value: 'track', label: 'Titel' },
  { value: 'artist', label: 'Künstler' },
  { value: 'album', label: 'Alben' },
  { value: 'playlist', label: 'Playlists' },
  { value: 'radio', label: 'Radio' },
  { value: 'podcast', label: 'Podcasts' },
  { value: 'audiobook', label: 'Hörbücher' },
];
const COLLECTION_TITLES = {
  album: 'Album',
  artist: 'Künstler',
  playlist: 'Playlist',
  podcast: 'Podcast',
};
// mdi:music-box-multiple
const LIBRARY_ICON =
  'M20,2H8A2,2 0 0,0 6,4V16A2,2 0 0,0 8,18H20A2,2 0 0,0 22,16V4A2,2 0 0,0 20,2M18,7H15V12.5A2.5,2.5 0 0,1 12.5,15A2.5,2.5 0 0,1 10,12.5A2.5,2.5 0 0,1 12.5,10C13.07,10 13.58,10.19 14,10.5V5H18M4,6H2V20A2,2 0 0,0 4,22H18V20H4';

/** Tabs for the sections of the library and for the search types, instead of the card's menus. */
export function installLibraryTabs() {
  whenDefined(TAG, useSubpageNameAsTitle);
  afterUpdate(TAG, 'library tabs', (browser) => {
    updateSectionTabs(browser);
    updateSearchTabs(browser);
    updateSearchField(browser);
  });
}

function useSubpageNameAsTitle(prototype) {
  const { renderTitle } = prototype;
  prototype.renderTitle = function () {
    const template = renderTitle.call(this);
    const title = subpageTitle(this);
    return title && template?.values?.length ? { ...template, values: [title] } : template;
  };
}

function subpageTitle({ activeSection, activeSubSection, activeCollectionData, cards }) {
  if (activeSubSection === 'main') return undefined;
  if (activeSubSection === 'collection') return COLLECTION_TITLES[activeCollectionData?.type];
  const folder = cards?.[activeSection]?.main?.find(
    (card) => card.data?.section === activeSubSection,
  );
  return folder?.title;
}

/**
 * The tabs come from the configuration, not from the card's menu: that menu is empty for a moment
 * whenever the speaker changes.
 */
function updateSectionTabs(browser) {
  const tabs = SECTIONS.filter(({ value }) => browser.config?.[value]?.enabled !== false).map(
    (section) => ({ ...section, icon: browser.Icons?.[section.icon] }),
  );
  const isMainPage =
    browser.activeSubSection === 'main' &&
    SECTIONS.some(({ value }) => value === browser.activeSection);
  const isVisible = isMainPage && tabs.length > 1;
  setPageFlag(browser, 'data-tabs', isVisible);
  if (!isVisible) return;

  const bar = getTabBar(browser, 'library-tabs', tabs, (value) => {
    if (browser.activeSection !== value) browser.onFilterType({ detail: { option: value } });
  });
  selectTab(bar, browser.activeSection);
}

function updateSearchTabs(browser) {
  const isVisible = browser.activeSection === 'search';
  setPageFlag(browser, 'data-search', isVisible);
  if (!isVisible) return;

  const available = browser.shadowRoot.querySelector('#search-media-type-menu')?.items ?? [];
  const tabs = SEARCH_TYPES.map((type) => {
    const item = available.find(({ option }) => option === type.value);
    return item && { ...type, icon: item.icon };
  }).filter(Boolean);
  if (!tabs.length) return;

  const bar = getTabBar(browser, 'search-types', tabs, (value) => {
    if (browser.searchMediaType !== value) {
      browser.onSearchMediaTypeSelect({ detail: { option: value } });
    }
  });
  const selected = selectTab(bar, browser.searchMediaType);
  if (selected) {
    const left = selected.offsetLeft - (bar.clientWidth - selected.offsetWidth) / 2;
    bar.scrollTo({ left, behavior: 'smooth' });
  }
}

function setPageFlag(browser, name, isOn) {
  browser.toggleAttribute(name, isOn);
  browser.cardsElement?.toggleAttribute(name, isOn);
}

function getTabBar(browser, id, tabs, onSelect) {
  let bar = browser.shadowRoot.querySelector(`#${id}`);
  if (!bar) {
    bar = createElement('div', { id, role: 'tablist' });
    browser.shadowRoot.append(bar);
  }
  const key = tabs.map(({ value }) => value).join();
  if (bar.dataset.key !== key) {
    bar.dataset.key = key;
    bar.replaceChildren(
      ...tabs.map((tab) =>
        createTab(tab, () => {
          onSelect(tab.value);
          browser.scrollCardsToTop();
          refresh(browser);
        }),
      ),
    );
  }
  return bar;
}

/**
 * The card's back button acts when the finger lifts, and the click that follows hits the tab that
 * has just appeared in its place. So a click only counts if the press started on the tab as well.
 */
function createTab({ value, label, icon }, onSelect) {
  const tab = createElement(
    'button',
    { type: 'button', role: 'tab', ariaLabel: label },
    createElement('ha-svg-icon', { path: icon }),
    createElement('span', { textContent: label }),
  );
  tab.dataset.value = value;

  let isPressed = false;
  tab.addEventListener('pointerdown', () => (isPressed = true));
  tab.addEventListener('click', (event) => {
    const isKeyboard = event.detail === 0;
    if (isPressed || isKeyboard) onSelect();
    isPressed = false;
  });
  return tab;
}

/** Marks the tab and returns it if the selection has changed. */
function selectTab(bar, value) {
  let changed;
  for (const tab of bar.children) {
    const isSelected = String(tab.dataset.value === value);
    if (tab.ariaSelected === isSelected) continue;
    tab.ariaSelected = isSelected;
    if (isSelected === 'true') changed = tab;
  }
  return changed;
}

const watchedButtons = new WeakSet();

/** The button in the search field switches between everything and the own library. */
function updateSearchField(browser) {
  const { searchLibrary: libraryOnly, shadowRoot } = browser;
  const input = shadowRoot.querySelector('#search-input sl-input');
  const placeholder = libraryOnly ? 'Mediathek durchsuchen' : 'Suchen';
  if (input && input.placeholder !== placeholder) input.placeholder = placeholder;

  const button = shadowRoot.querySelector('#search-favorite-button');
  if (!button) return;
  if (!watchedButtons.has(button)) {
    watchedButtons.add(button);
    // Without a search term the card does not draw itself again after the switch.
    button.addEventListener('pointerup', () => setTimeout(() => refresh(browser), 0));
  }
  button.toggleAttribute('data-on', !!libraryOnly);
  button.title = libraryOnly ? 'Nur eigene Mediathek' : 'Überall suchen';
  const icon = button.querySelector('ha-svg-icon');
  if (icon && icon.path !== LIBRARY_ICON) icon.path = LIBRARY_ICON;
}
