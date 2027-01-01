import { closestAcrossShadow, createElement, hostOf } from '../lib/dom.js';
import { onRenderRoot } from '../lib/patch.js';

/** Elements of the library with something to play. */
export const PLACES = [
  'mpc-browser-media-card',
  'mpc-collection-album-view',
  'mpc-collection-artist-view',
  'mpc-collection-playlist-view',
  'mpc-collection-podcast-view',
  'mpc-collection-track-row',
];

const GROUPS = [
  {
    actions: {
      play: { icon: 'mdi:play', label: 'Jetzt abspielen' },
      next: { icon: 'mdi:skip-next', label: 'Als Nächstes' },
      add: { icon: 'mdi:playlist-plus', label: 'Ans Ende der Warteschlange' },
      radio: { icon: 'mdi:radio-tower', label: 'Ähnliche Musik (Radio)' },
    },
  },
  {
    title: 'Warteschlange ersetzen',
    actions: {
      replace: { icon: 'mdi:playlist-play', label: 'Sofort abspielen' },
      replace_next: { icon: 'mdi:playlist-remove', label: 'Nach diesem Titel' },
    },
  },
  {
    actions: {
      remove: { icon: 'mdi:delete-outline', label: 'Aus der Playlist entfernen' },
    },
  },
];

/** The play buttons of the library open a sheet from below instead of the card's small menu. */
export function installPlayMenu() {
  onRenderRoot('mpc-menu-button', (button) => {
    const place = hostOf(button);
    if (!PLACES.includes(place?.localName)) return;
    for (const type of ['pointerdown', 'pointerup', 'click']) {
      button.addEventListener(
        type,
        (event) => {
          event.stopPropagation();
          event.preventDefault();
          if (type === 'click') openMenu(button, place);
        },
        { capture: true },
      );
    }
  });
}

function openMenu(button, place) {
  const card = closestAcrossShadow(button, 'mass-player-card');
  const menu = createElement('dialog', { className: 'play-menu', autofocus: true });

  const close = async () => {
    menu.toggleAttribute('data-closing', true);
    await Promise.allSettled(menu.getAnimations().map((animation) => animation.finished));
    menu.close();
  };
  const select = (option) => {
    close();
    button.dispatchEvent(new CustomEvent('menu-item-selected', { detail: { option } }));
  };

  menu.append(createHeader(place, close), ...createGroups(button.items, select));
  menu.addEventListener('click', (event) => {
    event.stopPropagation();
    // The area around the sheet belongs to the dialog itself.
    if (event.target === menu && !isInside(menu, event)) close();
  });
  menu.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  menu.addEventListener('close', () => menu.remove());
  card.shadowRoot.append(menu);
  menu.showModal();
}

function createHeader(place, close) {
  const { title, artist } = describe(place);
  const cover = place.shadowRoot.querySelector('img')?.src;
  const closeButton = createElement(
    'button',
    { className: 'play-menu-close', ariaLabel: 'Schließen', onclick: close },
    createElement('ha-icon', { icon: 'mdi:close' }),
  );
  return createElement(
    'header',
    {},
    ...(cover ? [createElement('img', { src: cover, alt: '' })] : []),
    createElement(
      'div',
      {},
      createElement('strong', {}, title),
      createElement('small', {}, artist),
    ),
    closeButton,
  );
}

/** Tiles, pages and rows keep their title and artist in different places. */
export function describe({ config, collectionData, track }) {
  const data = track ?? collectionData ?? config?.data ?? {};
  return { title: config?.title ?? data.media_title ?? '', artist: data.media_artist ?? '' };
}

function createGroups(items, select) {
  const offered = new Map(items.map((item) => [item.option, item]));
  return GROUPS.flatMap(({ title, actions }) => {
    const rows = Object.entries(actions)
      .filter(([option]) => offered.has(option))
      .map(([option, { icon, label }]) =>
        createElement(
          'button',
          { onclick: () => select(option), disabled: !!offered.get(option).disabled },
          createElement('ha-icon', { icon }),
          label,
        ),
      );
    if (!rows.length) return [];
    const heading = title ? [createElement('h4', {}, title)] : [];
    return [...heading, createElement('div', { className: 'play-menu-group' }, ...rows)];
  });
}

function isInside(element, { clientX: x, clientY: y }) {
  const { left, right, top, bottom } = element.getBoundingClientRect();
  return x >= left && x <= right && y >= top && y <= bottom;
}
