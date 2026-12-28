import { afterUpdate, whenDefined } from '../lib/patch.js';

const ROW_SIZE = 200;
const TILE_SIZE = 300;
const LARGE_TILE_SIZE = 600;

/**
 * The card loads every cover with 1000 x 1000 pixels, even for a row of 44 pixels. That costs
 * memory and slows down scrolling, so ask Apple Music and Spotify for a fitting size.
 */
export function installCovers() {
  whenDefined('mpc-browser-media-card', (prototype) => {
    shrinkRendered(prototype, 'renderThumbnailFromBackground', TILE_SIZE);
    shrinkRendered(prototype, 'renderThumbnailFromThumbnail', LARGE_TILE_SIZE);
  });
  whenDefined('mpc-queue-media-row', shrinkTrackImage);
  whenDefined('mpc-collection-track-row', shrinkTrackImage);
  afterUpdate('mpc-collection-track-row', 'covers', loadMissingCover);
}

function shrinkUrl(url, size) {
  if (typeof url !== 'string') return url;
  if (size <= 300) {
    url = url
      .replace(/(i\.scdn\.co\/image\/ab67616d0000)b273/, '$11e02')
      .replace(/(i\.scdn\.co\/image\/ab6761610000)e5eb/, '$15174');
  }
  return url.replace(
    /(mzstatic\.com\/image\/thumb\/.+\/)(\d+)x(\d+)(\w*\.\w+)$/,
    (original, path, width, height, suffix) =>
      Math.max(width, height) > size ? `${path}${size}x${size}${suffix}` : original,
  );
}

/** Shrinks all URLs inside a Lit template. */
function shrinkTemplate(value, size) {
  if (Array.isArray(value)) return value.map((entry) => shrinkTemplate(entry, size));
  if (value?.strings && value.values) {
    return { ...value, values: shrinkTemplate(value.values, size) };
  }
  return shrinkUrl(value, size);
}

function shrinkRendered(prototype, method, size) {
  const render = prototype[method];
  if (!render) return;
  prototype[method] = function () {
    return shrinkTemplate(render.call(this), size);
  };
}

/** Lets the card work out the URLs on a stand-in, so that the large image never starts to load. */
function shrinkTrackImage(prototype) {
  const { getTrackImage } = prototype;
  if (!getTrackImage) return;
  prototype.getTrackImage = async function () {
    const properties = ['fallbackImageURL', 'defaultImageURL'];
    const standIn = Object.create(
      this,
      Object.fromEntries(properties.map((name) => [name, { value: undefined, writable: true }])),
    );
    await getTrackImage.call(standIn);
    for (const name of properties) {
      if (standIn[name] !== undefined) this[name] = shrinkUrl(standIn[name], ROW_SIZE);
    }
  };
}

const requestedCovers = new WeakMap();

/** The card sometimes asks for the cover too early and then shows a note forever. */
function loadMissingCover(row) {
  const { track } = row;
  const isReady = track && row.hass && row.cardConfig;
  if (row.defaultImageURL || !isReady || requestedCovers.get(row) === track) return;
  requestedCovers.set(row, track);
  row.getTrackImage?.().catch(() => {});
}
