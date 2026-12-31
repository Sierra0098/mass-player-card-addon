import { onCard } from '../lib/card.js';
import { wait } from '../lib/dom.js';

const MAX_AGE = 5 * 60_000;
const PUBLISH_DELAY = 100;

/** Per controller: content that is not published yet, and when and for whom it was loaded. */
const unpublished = new WeakMap();
const loads = new WeakMap();

/** Controllers whose running load belongs to another user. */
const discarded = new WeakSet();

let isPatched = false;

/**
 * The card loads the whole library again whenever its tab is opened or the speaker changes. It
 * empties the library first and compares all of it after each of about 50 parts, which blocks the
 * browser for a second. Reuse what is less than five minutes old, keep the old content visible
 * while new content loads, and publish the parts together.
 */
export const installLibraryLoading = () =>
  onCard('library loading', (card) => {
    const library = card._controller.Browser;
    if (!isPatched) {
      isPatched = true;
      patchLibrary(Object.getPrototypeOf(library));
    }
    card.addEventListener('cards-updated', (event) => {
      if (event.detail.section !== 'all') return;
      loads.set(library, { time: Date.now(), providers: providersOf(library) });
    });
  });

/** Starts over with an empty library. What a running load still brings is thrown away. */
export function restartLibrary(card) {
  card._controller.Browser._items.setValue(emptyItems());
  loadAgain(card);
}

/** Loads everything again and resolves when it is there. The old content stays visible until then. */
export function reloadLibrary(card) {
  const library = card._controller.Browser;
  return new Promise((resolve) => {
    const onUpdate = async ({ detail }) => {
      if (detail.section !== 'all' || discarded.has(library)) return;
      card.removeEventListener('cards-updated', onUpdate);
      while (unpublished.has(library)) await wait(PUBLISH_DELAY / 2);
      resolve();
    };
    card.addEventListener('cards-updated', onUpdate);
    loadAgain(card);
  });
}

function loadAgain(card) {
  const library = card._controller.Browser;
  discarded.add(library);

  const restart = () => {
    discarded.delete(library);
    unpublished.delete(library);
    loads.delete(library);
    library.resetAndGenerateSections();
  };
  if (!library._updatingCards) {
    restart();
    return;
  }
  const onUpdate = ({ detail }) => {
    if (detail.section !== 'all') return;
    card.removeEventListener('cards-updated', onUpdate);
    // The card only accepts the next load once this event is over.
    setTimeout(restart, 0);
  };
  card.addEventListener('cards-updated', onUpdate);
}

const emptyItems = () => ({
  favorites: { main: [] },
  recents: { main: [] },
  recommendations: { main: [] },
  search: [],
});

function patchLibrary(prototype) {
  const { resetAndGenerateSections } = prototype;
  prototype.resetAndGenerateSections = function () {
    if (!isFresh(this)) resetAndGenerateSections.call(this);
  };

  Object.defineProperty(prototype, 'items', {
    configurable: true,
    get() {
      return unpublished.get(this) ?? this._items.value;
    },
    set(items) {
      if (!items) return;
      if (!unpublished.has(this)) setTimeout(() => publish(this), PUBLISH_DELAY);
      unpublished.set(this, items);
    },
  });
}

function publish(library) {
  if (discarded.has(library) || !unpublished.has(library)) return;
  const isReloading = library._updatingCards && library._items.value?.recents?.main.length > 0;
  if (isReloading) {
    setTimeout(() => publish(library), PUBLISH_DELAY);
    return;
  }
  library._items.setValue({ ...unpublished.get(library) });
  unpublished.delete(library);
}

function isFresh(library) {
  const { time, providers } = loads.get(library) ?? {};
  return Date.now() - time < MAX_AGE && providers === providersOf(library);
}

/** The user's settings in Music Assistant can limit the library to some providers. */
const providersOf = (library) => (library.massUserInfo?.provider_filter ?? []).join();
