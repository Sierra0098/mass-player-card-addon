import { onCard } from '../lib/card.js';
import { hostOf } from '../lib/dom.js';
import { getHass } from '../lib/home-assistant.js';
import { afterUpdate } from '../lib/patch.js';

const FEATURE = 'local covers';
const MAX_SIZE = 512;
const PRELOAD_MARGIN = '600px';
const STORE = 'mass-player-card-addon-covers';
const EMPTY_IMAGE =
  'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

const COLLECTION_VIEWS = ['album', 'artist', 'playlist', 'podcast'];

/** Per image element: the cover it is waiting for. */
const pending = new WeakMap();
/** Per address of a cover: a small copy of it, or the request for one. */
const copies = new Map();

let player;

/**
 * Covers from own files come from Music Assistant itself, under an http address in the home
 * network. A page with https may not load those. So fetch them through Home Assistant, as soon as
 * they come into view.
 */
export function installLocalCovers() {
  if (location.protocol !== 'https:') return;

  onCard(FEATURE, (card) => (player = card.config.entities[0].entity_id));

  const watch = (tagName, itemOf) =>
    afterUpdate(tagName, FEATURE, (element) => replaceImages(element, itemOf));
  watch('mpc-browser-media-card', tileItem);
  watch('mpc-queue-media-row', (row) => row.media_item?.media_content_id);
  watch('mpc-collection-track-row', (row) => row.track?.media_content_id);
  for (const type of COLLECTION_VIEWS) {
    watch(`mpc-collection-${type}-view`, (view) => view.collectionData?.media_content_id);
  }
}

/** The tile of a whole category shows covers of its first items, without saying which they are. */
function tileItem(tile, url) {
  if (tile.config?.thumbnail === url) return tile.config.data.media_content_id;
  const sections = hostOf(hostOf(tile))?.cards ?? {};
  const cards = Object.values(sections).flatMap((section) => Object.values(section).flat());
  return cards.find((card) => card.thumbnail === url && card.data?.media_content_id)?.data
    .media_content_id;
}

const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      show(target);
    }
  },
  { rootMargin: PRELOAD_MARGIN },
);

function replaceImages(element, itemOf) {
  for (const image of element.shadowRoot.querySelectorAll('img')) {
    const url = image.getAttribute('src') ?? '';
    if (url.startsWith('http:')) {
      pending.set(image, { url, item: itemOf(element, url) });
      image.src = EMPTY_IMAGE;
      observer.observe(image);
    } else if (url !== EMPTY_IMAGE) {
      pending.delete(image);
    }
  }
}

async function show(image) {
  const cover = pending.get(image);
  if (!cover) return;
  const copy = await copyOf(cover).catch(() => undefined);
  if (pending.get(image) !== cover) return;
  pending.delete(image);
  if (copy) image.src = copy;
  // The card has a placeholder for covers that do not load.
  else image.dispatchEvent(new Event('error'));
}

function copyOf({ url, item }) {
  if (!copies.has(url)) {
    const request = storedCopy(url, () => loadCopy(item)).then(URL.createObjectURL);
    request.catch(() => copies.delete(url));
    copies.set(url, request);
  }
  return copies.get(url);
}

/** Loading takes seconds. The address changes with the cover, so a stored copy never gets old. */
async function storedCopy(url, load) {
  const store = await caches.open(STORE).catch(() => undefined);
  const stored = await store?.match(url);
  if (stored) return stored.blob();
  const copy = await load();
  // Without space left it is loaded again next time.
  store?.put(url, new Response(copy)).catch(() => {});
  return copy;
}

/** The original can be several megabytes large, so keep a smaller copy. */
async function loadCopy(item) {
  if (!item) throw new Error('Unknown item');
  const { image: data } = await getHass().callWS({
    type: 'mass_queue/get_image',
    entity_id: player,
    media_uri: item,
    force_download: true,
  });
  const original = new Image();
  original.src = data;
  await original.decode();

  const { naturalWidth: width, naturalHeight: height } = original;
  const scale = Math.min(1, MAX_SIZE / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext('2d').drawImage(original, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
}
