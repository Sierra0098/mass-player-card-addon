import { afterUpdate, onRenderRoot } from '../lib/patch.js';
import { warn } from '../lib/log.js';

const BEERCSS_URL = 'https://cdn.jsdelivr.net/npm/beercss@4.0.20/dist/cdn/beer.min.css';
const CACHE_KEY = 'mass-player-card-addon-beercss-4.0.20';
const BEERCSS_USERS = [
  'mpc-progress-bar',
  'mpc-player-controls-expressive',
  'mpc-navbar-expressive',
  'mpc-browser-cards',
];

/** Keeps the player from jumping while it opens. */
export function installStableStartup() {
  provideBeercss();
  afterUpdate('mpc-player-artwork', 'carousel', startAtPlayingTrack);
}

/**
 * Parts of the card load beercss from the network every time and jump once it arrives. Keep a copy
 * so that it is in place before the first frame. The version must match the one the card uses.
 */
function provideBeercss() {
  const sheet = new CSSStyleSheet();
  loadBeercss()
    .then((css) => sheet.replaceSync(css))
    .catch((error) => warn('beercss', error));

  for (const tagName of BEERCSS_USERS) {
    onRenderRoot(tagName, (element, root) => {
      root.adoptedStyleSheets = [sheet, ...root.adoptedStyleSheets];
    });
  }
}

async function loadBeercss() {
  const cached = localStorage.getItem(CACHE_KEY);
  if (cached) return cached;
  const response = await fetch(BEERCSS_URL);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const css = await response.text();
  try {
    localStorage.setItem(CACHE_KEY, css);
  } catch {
    // No space left: load it again next time.
  }
  return css;
}

const preparedCarousels = new WeakSet();

/** The carousel jumps to its first cover when the others arrive. Let it start at the playing one. */
function startAtPlayingTrack(artwork) {
  const carousel = artwork.carouselElement;
  if (!carousel?.initializeSlides || preparedCarousels.has(carousel)) return;
  preparedCarousels.add(carousel);

  const { initializeSlides } = carousel;
  carousel.initializeSlides = (...args) => {
    const slides = [...(artwork.carouselItems ?? [])];
    const playing = slides.findIndex((slide) => slide.id === 'active-slide');
    if (playing >= 0 && !artwork._touchActive) carousel.activeSlide = playing;
    return initializeSlides.apply(carousel, args);
  };
}
