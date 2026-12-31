import { warn } from '../lib/log.js';
import { loadSources, massUserOf } from '../lib/mass-user.js';
import { afterUpdate, refresh } from '../lib/patch.js';
import { isSelected } from '../lib/sources.js';

const SECTION_NAME = 'Sender';
const TITLE_SUFFIX = ' und ähnliche Künstler:innen';

/**
 * Shows the section "Sender" from `media_browser.sections` on the start page of the library too,
 * together with the radio stations that the music service recommends at the moment. Stations of
 * accounts the user may not see are left out. Without any station there is no tile either.
 */
export function installStations() {
  afterUpdate('mpc-media-browser', 'stations', (browser) => {
    const section = browser.config?.sections?.find(({ name }) => name === SECTION_NAME);
    const sources = section && sourcesOf(browser);
    const { recents } = browser.cards ?? {};
    // An empty page is either still loading, or the selected sources have nothing for it.
    const isLoaded =
      recents?.main?.length || (recents && !browser.browserController?._updatingCards);
    if (sources && isLoaded) addStations(browser, section, sources);
  });
}

/** Undefined until the sources are known. */
const knownSources = new WeakMap();

function sourcesOf(browser) {
  const { browserController: library } = browser;
  if (!library) return undefined;
  if (!knownSources.has(library)) {
    knownSources.set(library, undefined);
    const username = massUserOf(library.config);
    Promise.resolve(username ? loadSources(username, library.activeEntityId) : [])
      .then((sources) => {
        knownSources.set(library, sources);
        refresh(browser);
      })
      .catch((error) => warn('stations', error));
  }
  return knownSources.get(library);
}

/** Only ids with the name of an account, such as `apple_music--AbCd1234://…`, belong to one. */
function isVisible({ media_content_id: id }, sources) {
  const [source] = id.split('://');
  if (!source.includes('--')) return true;
  return isSelected([source]) && (!sources.length || sources.includes(source));
}

function addStations(browser, section, sources) {
  const { recents, recommendations, favorites } = browser.cards;
  const key = `custom-${section.name}`;
  const stations = collectStations(section, recommendations, sources);

  const isOutdated = !sameItems(recents[key], stations);
  if (isOutdated) recents[key] = stations;
  if (favorites?.[key] && !sameItems(favorites[key], stations)) favorites[key] = stations;

  const isTile = (card) => card.data.section === key;
  const isTileMissing = stations.length > 0 && !recents.main.some(isTile);
  if (isTileMissing) {
    recents.main.unshift({
      title: section.name,
      thumbnail: section.image,
      fallback: section.image,
      data: { type: 'section', subtype: 'recents', section: key },
    });
  }
  let isTileRemoved = false;
  if (!stations.length) {
    for (const page of [recents, favorites]) {
      const index = page?.main?.findIndex(isTile) ?? -1;
      if (index < 0) continue;
      page.main.splice(index, 1);
      isTileRemoved = true;
    }
  }

  const { activeSection, activeSubSection } = browser;
  const isPageOutdated =
    activeSubSection === 'main'
      ? isTileMissing || isTileRemoved
      : activeSubSection === key && isOutdated;
  if (['recents', 'favorites'].includes(activeSection) && isPageOutdated) browser.setActiveCards();
}

/** Configured stations first. A recommended station of the same name is fresher and replaces it. */
function collectStations(section, recommendations, sources) {
  const recommended = new Map();
  for (const card of Object.values(recommendations ?? {}).flat()) {
    if (card.data?.media_content_type === 'radio' && !recommended.has(card.title)) {
      recommended.set(card.title, card);
    }
  }
  const items = section.items.filter((item) => isVisible(item, sources));
  const configured = items.map((item) => {
    const card = recommended.get(item.name) ?? toCard(item);
    recommended.delete(item.name);
    return card;
  });
  return [...configured, ...recommended.values()].map((card) => ({
    ...card,
    title: card.title.replace(TITLE_SUFFIX, ''),
  }));
}

const toCard = (item) => ({
  title: item.name,
  thumbnail: item.image,
  fallback: item.image,
  data: {
    type: 'service',
    media_content_id: item.media_content_id,
    media_content_type: item.media_content_type,
  },
});

const idsOf = (cards) => (cards ?? []).map((card) => card.data.media_content_id).join();
const sameItems = (a, b) => idsOf(a) === idsOf(b);
