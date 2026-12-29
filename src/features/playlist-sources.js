import { getHass } from '../lib/home-assistant.js';
import { warn } from '../lib/log.js';
import { askAsUser, massUserOf } from '../lib/mass-user.js';
import { afterUpdate, refresh, whenDefined } from '../lib/patch.js';
import { getTabBar, selectTab, setPageFlag } from '../lib/tab-bar.js';

const TAG = 'mpc-media-browser';
const LIMIT = 1000;
const ALL = 'all';

// Icons: mdi:playlist-music, mdi:apple, mdi:spotify, mdi:music-box-multiple
const ALL_TAB = {
  value: ALL,
  label: 'Alle',
  icon: 'M15,6H3V8H15V6M15,10H3V12H15V10M3,16H11V14H3V16M17,6V14.18C16.69,14.07 16.35,14 16,14A3,3 0 0,0 13,17A3,3 0 0,0 16,20A3,3 0 0,0 19,17V8H22V6H17Z',
};
const SOURCES = [
  {
    value: 'apple_music',
    label: 'Apple Music',
    icon: 'M18.71,19.5C17.88,20.74 17,21.95 15.66,21.97C14.32,22 13.89,21.18 12.37,21.18C10.84,21.18 10.37,21.95 9.1,22C7.79,22.05 6.8,20.68 5.96,19.47C4.25,17 2.94,12.45 4.7,9.39C5.57,7.87 7.13,6.91 8.82,6.88C10.1,6.86 11.32,7.75 12.11,7.75C12.89,7.75 14.37,6.68 15.92,6.84C16.57,6.87 18.39,7.1 19.56,8.82C19.47,8.88 17.39,10.1 17.41,12.63C17.44,15.65 20.06,16.66 20.09,16.67C20.06,16.74 19.67,18.11 18.71,19.5M13,3.5C13.73,2.67 14.94,2.04 15.94,2C16.07,3.17 15.6,4.35 14.9,5.19C14.21,6.04 13.07,6.7 11.95,6.61C11.8,5.46 12.36,4.26 13,3.5Z',
  },
  {
    value: 'spotify',
    label: 'Spotify',
    icon: 'M17.9,10.9C14.7,9 9.35,8.8 6.3,9.75C5.8,9.9 5.3,9.6 5.15,9.15C5,8.65 5.3,8.15 5.75,8C9.3,6.95 15.15,7.15 18.85,9.35C19.3,9.6 19.45,10.2 19.2,10.65C18.95,11 18.35,11.15 17.9,10.9M17.8,13.7C17.55,14.05 17.1,14.2 16.75,13.95C14.05,12.3 9.95,11.8 6.8,12.8C6.4,12.9 5.95,12.7 5.85,12.3C5.75,11.9 5.95,11.45 6.35,11.35C10,10.25 14.5,10.8 17.6,12.7C17.9,12.85 18.05,13.35 17.8,13.7M16.6,16.45C16.4,16.75 16.05,16.85 15.75,16.65C13.4,15.2 10.45,14.9 6.95,15.7C6.6,15.8 6.3,15.55 6.2,15.25C6.1,14.9 6.35,14.6 6.65,14.5C10.45,13.65 13.75,14 16.35,15.6C16.7,15.75 16.75,16.15 16.6,16.45M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z',
  },
  {
    value: 'builtin',
    label: 'Music Assistant',
    icon: 'M4,6H2V20A2,2 0 0,0 4,22H18V20H4M18,7H15V12.5A2.5,2.5 0 0,1 12.5,15A2.5,2.5 0 0,1 10,12.5A2.5,2.5 0 0,1 12.5,10C13.07,10 13.58,10.19 14,10.5V5H18M20,2H8A2,2 0 0,0 6,4V16A2,2 0 0,0 8,18H20A2,2 0 0,0 22,16V4A2,2 0 0,0 20,2Z',
  },
];

/** Per library: the sources of each playlist, and the list they were last requested for. */
const known = new WeakMap();
/** Per browser: the selected source. */
const selection = new WeakMap();

/** Tabs above the playlists that show only those of one music service. */
export function installPlaylistSources() {
  whenDefined(TAG, (prototype) => {
    const { setActiveCards } = prototype;
    prototype.setActiveCards = function () {
      if (this.activeSubSection === 'main') selection.delete(this);
      setActiveCards.call(this);
      if (selection.has(this) && isPlaylistPage(this)) showSelected(this);
    };
  });
  afterUpdate(TAG, 'playlist sources', updateTabs);
}

/** The part of the list that belongs to the selected source. */
export function ofSelectedSource(browser, list) {
  const source = isPlaylistPage(browser) && selection.get(browser);
  if (!source) return list;
  const sources = known.get(browser.browserController)?.sources;
  return list.filter((item) => sources?.get(idOf(item))?.includes(source));
}

const isPlaylistPage = ({ activeSection, activeSubSection }) =>
  activeSubSection === 'playlist' && ['favorites', 'recents'].includes(activeSection);

const allPlaylists = (browser) => browser.cards?.[browser.activeSection]?.playlist ?? [];

const idOf = ({ data }) => data.media_content_id;

function showSelected(browser) {
  browser.activeCards = ofSelectedSource(browser, allPlaylists(browser));
}

function updateTabs(browser) {
  const isPage = isPlaylistPage(browser);
  const list = isPage ? allPlaylists(browser) : [];
  // Ask before the page is opened, so that its content does not move when the tabs appear.
  loadSourcesOf(browser, isPage ? list : (browser.cards?.recents?.playlist ?? []));

  const sources = known.get(browser.browserController)?.sources;
  const present = new Set(list.flatMap((item) => sources?.get(idOf(item)) ?? []));
  const tabs = SOURCES.filter(({ value }) => present.has(value));
  const isVisible = tabs.length > 1;
  setPageFlag(browser, 'data-sources', isVisible);
  if (!isVisible) return;

  const bar = getTabBar(browser, 'playlist-sources', [ALL_TAB, ...tabs], (value) => {
    if (value === ALL) selection.delete(browser);
    else selection.set(browser, value);
    showSelected(browser);
  });
  selectTab(bar, selection.get(browser) ?? ALL);
}

/** The card's playlists do not say where they come from, so ask Music Assistant once. */
async function loadSourcesOf(browser, list) {
  const library = browser.browserController;
  const current = known.get(library);
  if (!library || !list.length || current?.list === list) return;
  if (current?.sources && list.every((item) => current.sources.has(idOf(item)))) return;

  const sources = current?.sources;
  known.set(library, { sources, list });
  try {
    const { entries } = await getHass().callWS({
      type: 'mass_queue/get_info',
      entity_id: library.activeEntityId,
    });
    const playlists = await askAsUser(
      massUserOf(library.config),
      entries.mass_queue,
      'music/playlists/library_items',
      { limit: LIMIT },
    );
    known.set(library, { sources: new Map(playlists.map(toEntry)), list });
    refresh(browser);
  } catch (error) {
    warn('playlist sources', error);
  }
}

const toEntry = ({ uri, provider_mappings: mappings }) => [
  uri,
  mappings.map(({ provider_domain: domain }) => domain),
];
