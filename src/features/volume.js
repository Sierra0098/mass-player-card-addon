import { onHassChange } from '../lib/card.js';
import { closestAcrossShadow, createElement, hostOf } from '../lib/dom.js';
import { getState } from '../lib/home-assistant.js';
import { warn } from '../lib/log.js';
import { afterUpdate, refresh, whenDefined } from '../lib/patch.js';
import { averageVolume, muteSpeakers, setSpeakerVolume } from '../lib/volume.js';
import { createSlider, updateSlider } from '../lib/slider.js';
import { shownGroup } from './grouping.js';

const FEATURE = 'volume';

/**
 * The player controls the volume of the whole group. The list of speakers has a slider for that
 * too, and one per grouped speaker.
 */
export function installVolume() {
  whenDefined(['mpc-volume-row', 'ha-control-slider'], controlGroupFromPlayer);
  onHassChange(refreshPlayerVolume);
  customElements.whenDefined('ha-control-slider').then(() => {
    afterUpdate('mpc-player-row', FEATURE, updateSpeakerVolume);
    afterUpdate('mpc-players-card', FEATURE, updateGroupVolume);
  });
  afterUpdate('mpc-grouped-player-menu', FEATURE, openSpeakersInsteadOfMenu);
}

function updateSpeakerVolume(row) {
  const entityId = row.player_entity?.entity_id;
  const group = entityId ? shownGroup(entityId) : [];
  const isGrouped = !!row.joined && group.length > 0;
  row.toggleAttribute('data-volume', isGrouped);
  row.toggleAttribute('data-selected', !!row.selected);

  let slider = row.shadowRoot.querySelector('#volume-control');
  if (!isGrouped) {
    slider?.remove();
    return;
  }
  if (!slider) {
    slider = createSlider({
      id: 'volume-control',
      label: `Lautstärke ${row.playerName ?? ''}`,
      onChange: (percent) => setSpeakerVolume(volumeState(row), percent),
    });
    row.shadowRoot.append(slider);
  }
  const { volume_level: level = 0, is_volume_muted: isMuted } = volumeState(row)?.attributes ?? {};
  updateSlider(slider, level * 100, isMuted);
}

/** State of the entity that controls the volume. The card allows a separate one per speaker. */
function volumeState(row) {
  const entityId = row.player_entity.entity_id;
  const speaker = hostOf(row)?.config?.entities?.find((entity) => entity.entity_id === entityId);
  return getState(speaker?.volume_entity_id) ?? getState(entityId);
}

function updateGroupVolume(list) {
  const rows = list.shadowRoot?.querySelector('.list');
  const group = shownGroup(list.activePlayerEntity?.entity_id);
  let slider = rows?.querySelector(':scope > #group-volume');
  if (!rows || !group.length) {
    slider?.remove();
    return;
  }
  if (!slider) {
    slider = createGroupSlider(list);
    rows.prepend(slider);
  }
  slider.querySelector('small').textContent = `${group.length} Lautsprecher`;
  updateSlider(slider, averageVolume(group));
}

function createGroupSlider(list) {
  const slider = createSlider({
    id: 'group-volume',
    label: 'Lautstärke alle zusammen',
    onChange: (percent) => setGroupVolume(list.controller, percent),
  });
  const icon = createElement(
    'span',
    { className: 'group-icon' },
    createElement('ha-icon', { icon: 'mdi:volume-high' }),
  );
  const name = createElement(
    'span',
    { className: 'group-name' },
    'Alle zusammen',
    createElement('small'),
  );
  slider.prepend(createElement('div', { className: 'group-header' }, icon, name));
  return slider;
}

/** The card only changes the leader, which is not heard in the other rooms. */
function controlGroupFromPlayer(prototype) {
  const { render, renderVolumeBar } = prototype;
  const cardToggles = new WeakMap();
  const groupSliders = new WeakMap();
  const groupShownIn = (row) => shownGroup(row.entityConfig?.entity_id);

  prototype.render = function () {
    if (!cardToggles.has(this)) cardToggles.set(this, this.onVolumeMuteToggle);
    const group = groupShownIn(this);
    this.onVolumeMuteToggle = group.length
      ? () => muteSpeakers(group, !this.player_data.muted)
      : cardToggles.get(this);
    return render.call(this);
  };

  prototype.renderVolumeBar = function () {
    const group = groupShownIn(this);
    if (!group.length || this.hide.volume) return renderVolumeBar.call(this);
    if (!groupSliders.has(this)) {
      const slider = createSlider({
        id: 'div-slider',
        label: 'Lautstärke alle zusammen',
        onChange: (percent) => setGroupVolume(this.controller, percent),
      });
      groupSliders.set(this, slider);
    }
    const slider = groupSliders.get(this);
    updateSlider(slider, averageVolume(group));
    return slider;
  };
}

function refreshPlayerVolume(card) {
  const player = card.shadowRoot?.querySelector('mpc-music-player-card');
  const row = player?.shadowRoot?.querySelector('mpc-volume-row');
  if (row) refresh(row);
}

async function setGroupVolume(controller, percent) {
  try {
    await controller?.ActivePlayer?.setActiveGroupVolume(percent);
  } catch (error) {
    warn(FEATURE, error);
  }
}

const redirectedMenus = new WeakSet();

/** The icon at the top right of the player opens the list of speakers instead of a second menu. */
function openSpeakersInsteadOfMenu(menu) {
  if (redirectedMenus.has(menu)) return;
  redirectedMenus.add(menu);
  for (const type of ['pointerdown', 'pointerup', 'click']) {
    menu.addEventListener(
      type,
      (event) => {
        event.stopPropagation();
        event.preventDefault();
        if (type === 'click') openSpeakers(menu);
      },
      { capture: true },
    );
  }
}

function openSpeakers(element) {
  const card = closestAcrossShadow(element, 'mass-player-card');
  const navigation = card?.shadowRoot.querySelector('mpc-navbar-expressive');
  navigation?.shadowRoot.querySelector('#tab-players')?.click();
}
