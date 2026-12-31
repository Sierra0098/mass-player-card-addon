import { onHassChange } from '../lib/card.js';
import { closestAcrossShadow, createElement, hostOf } from '../lib/dom.js';
import { callService, getState } from '../lib/home-assistant.js';
import { warn } from '../lib/log.js';
import { afterUpdate, refresh, whenDefined } from '../lib/patch.js';
import { shownGroup } from './grouping.js';

const FEATURE = 'volume';
const REPORT_TIMEOUT = 4000;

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

const sliders = new WeakMap();

/**
 * Slider with a value next to it. After a change it keeps its own value until the speaker reports
 * it (4 seconds at most), otherwise the handle would jump back.
 */
function createSlider({ id, label, onChange }) {
  const slider = createElement('ha-control-slider', {
    min: 0,
    max: 100,
    step: 1,
    unit: '%',
    label,
  });
  const value = createElement('span', { className: 'value' });
  const element = createElement('div', { id }, slider, value);
  let isDragging = false;
  let requested;
  let reported = 0;
  let timer;

  const showValue = (percent, isMuted) => {
    value.textContent = isMuted ? 'Stumm' : `${Math.round(percent)} %`;
  };
  const update = (percent, isMuted) => {
    reported = percent;
    if (isDragging) return;
    if (requested !== undefined) {
      if (Math.abs(percent - requested) > 1.5) return;
      requested = undefined;
      clearTimeout(timer);
    }
    slider.value = Math.round(percent);
    showValue(percent, isMuted);
  };

  slider.addEventListener('slider-moved', (event) => {
    event.stopPropagation();
    isDragging = event.detail.value !== undefined;
    if (isDragging) showValue(event.detail.value);
  });
  slider.addEventListener('value-changed', (event) => {
    event.stopPropagation();
    isDragging = false;
    if (event.detail.value === undefined) return;
    requested = event.detail.value;
    slider.value = requested;
    showValue(requested);
    clearTimeout(timer);
    timer = setTimeout(() => {
      requested = undefined;
      update(reported);
    }, REPORT_TIMEOUT);
    onChange(requested);
  });
  element.addEventListener('click', (event) => event.stopPropagation());

  sliders.set(element, update);
  return element;
}

const updateSlider = (element, percent, isMuted) => sliders.get(element)(percent, isMuted);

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
      onChange: (percent) => setVolume(volumeState(row), percent),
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

async function setVolume({ entity_id: entityId, attributes }, percent) {
  try {
    if (attributes.is_volume_muted) {
      await callService('media_player', 'volume_mute', {
        entity_id: entityId,
        is_volume_muted: false,
      });
    }
    await callService('media_player', 'volume_set', {
      entity_id: entityId,
      volume_level: percent / 100,
    });
  } catch (error) {
    warn(FEATURE, error);
  }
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
      ? () => muteGroup(group, !this.player_data.muted)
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

async function muteGroup(group, isMuted) {
  try {
    await callService('media_player', 'volume_mute', {
      entity_id: group,
      is_volume_muted: isMuted,
    });
  } catch (error) {
    warn(FEATURE, error);
  }
}

async function setGroupVolume(controller, percent) {
  try {
    await controller?.ActivePlayer?.setActiveGroupVolume(percent);
  } catch (error) {
    warn(FEATURE, error);
  }
}

function averageVolume(group) {
  const levels = group
    .map((entityId) => getState(entityId)?.attributes.volume_level)
    .filter((level) => typeof level === 'number');
  const total = levels.reduce((sum, level) => sum + level, 0);
  return levels.length ? (total / levels.length) * 100 : 0;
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
