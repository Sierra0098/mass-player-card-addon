import browserCards from './styles/browser-cards.css';
import browserMediaCard from './styles/browser-media-card.css';
import card from './styles/card.css';
import collectionTrackRow from './styles/collection-track-row.css';
import collectionView from './styles/collection-view.css';
import mediaBrowser from './styles/media-browser.css';
import menuButton from './styles/menu-button.css';
import menuItem from './styles/menu-item.css';
import musicPlayer from './styles/music-player.css';
import navbar from './styles/navbar.css';
import playMenu from './styles/play-menu.css';
import playerArtwork from './styles/player-artwork.css';
import playerControls from './styles/player-controls.css';
import playerRow from './styles/player-row.css';
import playersList from './styles/players-list.css';
import progressBar from './styles/progress-bar.css';
import queueRow from './styles/queue-row.css';
import queue from './styles/queue.css';
import sectionHeader from './styles/section-header.css';
import row from './styles/shared-row.css';
import sheet from './styles/shared-sheet.css';
import startNotice from './styles/start-notice.css';
import tabs from './styles/shared-tabs.css';
import volumeRow from './styles/volume-row.css';
import { hostOf } from './lib/dom.js';
import { onRenderRoot } from './lib/patch.js';

const STYLES = {
  'mass-player-card': [card, playMenu, startNotice],
  'mpc-navbar-expressive': [navbar],
  'mpc-section-header': [sectionHeader],
  'mpc-menu-button': [menuButton],
  'mpc-menu-item': [menuItem],

  'mpc-music-player-card': [musicPlayer],
  'mpc-player-artwork': [playerArtwork],
  'mpc-player-controls-expressive': [playerControls],
  'mpc-progress-bar': [progressBar],
  'mpc-volume-row': [volumeRow],

  'mpc-queue-card': [sheet, queue],
  'mpc-queue-media-row': [row, queueRow],

  'mpc-players-card': [sheet, playersList],
  'mpc-player-row': [row, playerRow],

  'mpc-media-browser': [sheet, tabs, mediaBrowser],
  'mpc-browser-cards': [browserCards],
  'mpc-browser-media-card': [browserMediaCard],
  'mpc-collection-album-view': [collectionView],
  'mpc-collection-artist-view': [collectionView],
  'mpc-collection-playlist-view': [collectionView],
  'mpc-collection-podcast-view': [collectionView],
  'mpc-collection-track-row': [row, collectionTrackRow],
};

/** Puts the styles directly into the card's elements, so that they apply from the first frame. */
export function installStyles() {
  const sheets = new Map();
  const sheetFor = (css) => {
    if (!sheets.has(css)) {
      const styleSheet = new CSSStyleSheet();
      styleSheet.replaceSync(css);
      sheets.set(css, styleSheet);
    }
    return sheets.get(css);
  };

  for (const [tagName, styles] of Object.entries(STYLES)) {
    const styleSheets = styles.map(sheetFor);
    onRenderRoot(tagName, (element, root) => {
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, ...styleSheets];
      // Some elements look different depending on where they are used.
      const host = hostOf(element);
      if (host) element.dataset.host = host.localName;
    });
  }
}
