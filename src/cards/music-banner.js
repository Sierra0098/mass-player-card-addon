import { groupOf } from '../lib/speakers.js';
import { createElement } from '../lib/dom.js';
import { warn } from '../lib/log.js';
import { createSlider, updateSlider } from '../lib/slider.js';
import { averageVolume, muteSpeakers, setSpeakerVolume } from '../lib/volume.js';
import styles from '../styles/music-banner.css';

const TAG = 'music-banner-card';

/** Bits of `supported_features` of a media player. */
const PREVIOUS = 16;
const NEXT = 32;
const SHUFFLE = 32768;
const REPEAT = 262144;

const NEXT_REPEAT_MODE = { off: 'all', all: 'one', one: 'off' };

/** Wide card for a dashboard: cover, title, controls and volume of the speaker that plays. */
class MusicBannerCard extends HTMLElement {
  #config;
  #hass;
  #parts;
  #state;
  #coverUrl;
  #timer;

  static getStubConfig(hass) {
    const speaker = Object.keys(hass.states).find((id) => id.startsWith('media_player.'));
    return { entities: [{ entity_id: speaker }] };
  }

  setConfig(config) {
    if (!config.entities?.length) throw new Error('entities fehlt');
    this.#config = config;
    if (this.#hass) this.#update();
  }

  set hass(hass) {
    const isUnchanged = this.#config?.entities.every(
      ({ entity_id: id }) => this.#hass?.states[id] === hass.states[id],
    );
    this.#hass = hass;
    if (!isUnchanged) this.#update();
  }

  connectedCallback() {
    this.#timer = setInterval(() => this.#showProgress(), 1000);
  }

  disconnectedCallback() {
    clearInterval(this.#timer);
  }

  getCardSize() {
    return 4;
  }

  getGridOptions() {
    return { columns: 'full', rows: 'auto' };
  }

  #update() {
    const state = this.#findSpeaker();
    if (!state) return;
    this.#state = state;
    this.#parts ??= this.#build();

    const { attributes } = state;
    const parts = this.#parts;
    const features = attributes.supported_features ?? 0;
    const isPlaying = state.state === 'playing';

    parts.speaker.textContent = this.#speakerName();
    parts.title.textContent = attributes.media_title ?? '';
    parts.artist.textContent = attributes.media_artist ?? '';
    parts.play.firstChild.icon = isPlaying ? 'mdi:pause' : 'mdi:play';
    parts.play.ariaLabel = isPlaying ? 'Pause' : 'Wiedergabe';
    parts.previous.disabled = !(features & PREVIOUS);
    parts.next.disabled = !(features & NEXT);
    parts.shuffle.disabled = !(features & SHUFFLE);
    parts.shuffle.ariaPressed = String(!!attributes.shuffle);
    parts.repeat.disabled = !(features & REPEAT);
    parts.repeat.ariaPressed = String((attributes.repeat ?? 'off') !== 'off');
    parts.repeat.firstChild.icon = attributes.repeat === 'one' ? 'mdi:repeat-once' : 'mdi:repeat';
    parts.mute.firstChild.icon = attributes.is_volume_muted ? 'mdi:volume-off' : 'mdi:volume-high';
    updateSlider(parts.volume, averageVolume(this.#speakers()), attributes.is_volume_muted);

    this.#showCover(attributes);
    this.#showProgress();
  }

  /** The speaker that plays, else the one shown last, else the one that was active last. */
  #findSpeaker() {
    const states = this.#config.entities
      .map(({ entity_id: id }) => this.#hass.states[id])
      .filter(Boolean);
    const shown = states.find(({ entity_id: id }) => id === this.#state?.entity_id);
    const lastActive = states
      .filter(({ attributes }) => attributes.media_title)
      .sort((a, b) => new Date(b.last_changed) - new Date(a.last_changed))[0];
    return states.find(({ state }) => state === 'playing') ?? shown ?? lastActive ?? states[0];
  }

  /** All speakers that play together with the shown one. */
  #speakers() {
    const { entity_id: entityId } = this.#state;
    const group = groupOf(this.#state, entityId);
    return group.length ? group : [entityId];
  }

  #speakerName() {
    const { entity_id: entityId, attributes } = this.#state;
    const entity = this.#config.entities.find(({ entity_id: id }) => id === entityId);
    const others = this.#speakers().length - 1;
    return (entity?.name ?? attributes.friendly_name) + (others ? ` +${others}` : '');
  }

  async #showCover({ entity_picture: picture, entity_picture_local: localPicture }) {
    // A page on https cannot show covers from an address on http.
    const url = picture?.startsWith('http:') ? localPicture : (picture ?? localPicture);
    if (url === this.#coverUrl) return;
    this.#coverUrl = url;
    // Keep the old cover until the new one is there.
    const image = createElement('img', { src: url ?? '' });
    const isLoaded = await image.decode().then(
      () => true,
      () => false,
    );
    if (url !== this.#coverUrl) return;
    const { cover, background } = this.#parts;
    for (const element of [cover, background]) {
      element.style.backgroundImage = isLoaded ? `url("${new URL(url, location).href}")` : '';
    }
    cover.toggleAttribute('data-empty', !isLoaded);
  }

  #showProgress() {
    if (!this.#parts) return;
    const {
      media_duration: duration,
      media_position: reported = 0,
      media_position_updated_at: reportedAt,
    } = this.#state.attributes;
    const { progress, elapsed, total } = this.#parts;
    progress.toggleAttribute('hidden', !duration);
    if (!duration) return;

    const isPlaying = this.#state.state === 'playing' && reportedAt;
    const since = isPlaying ? (Date.now() - new Date(reportedAt)) / 1000 : 0;
    const position = Math.min(Math.max(reported + since, 0), duration);
    progress.style.setProperty('--progress', position / duration);
    elapsed.textContent = formatTime(position);
    total.textContent = formatTime(duration);
  }

  #build() {
    const call = (service, data) => () => this.#call(service, data?.(this.#state.attributes));
    const parts = {
      background: createElement('div', { className: 'background' }),
      cover: createElement(
        'div',
        { className: 'cover' },
        createElement('ha-icon', { icon: 'mdi:music-note' }),
      ),
      speaker: createElement('span'),
      title: createElement('div', { className: 'title' }),
      artist: createElement('div', { className: 'artist' }),
      elapsed: createElement('span'),
      total: createElement('span'),
      shuffle: createButton(
        'mdi:shuffle-variant',
        'Zufällige Wiedergabe',
        call('shuffle_set', ({ shuffle }) => ({ shuffle: !shuffle })),
      ),
      previous: createButton('mdi:skip-previous', 'Zurück', call('media_previous_track')),
      play: createButton('mdi:play', 'Wiedergabe', call('media_play_pause')),
      next: createButton('mdi:skip-next', 'Weiter', call('media_next_track')),
      repeat: createButton(
        'mdi:repeat',
        'Wiederholen',
        call('repeat_set', ({ repeat }) => ({ repeat: NEXT_REPEAT_MODE[repeat] ?? 'all' })),
      ),
      mute: createButton('mdi:volume-high', 'Stumm', () =>
        muteSpeakers(this.#speakers(), !this.#state.attributes.is_volume_muted),
      ),
      volume: createSlider({
        id: 'volume',
        label: 'Lautstärke',
        onChange: (percent) => this.#setVolume(percent),
      }),
    };
    parts.play.classList.add('play');
    parts.progress = createElement(
      'div',
      { className: 'progress' },
      createElement('div', { className: 'bar' }),
      createElement('div', { className: 'times' }, parts.elapsed, parts.total),
    );

    const speaker = createElement(
      'div',
      { className: 'speaker' },
      createElement('ha-icon', { icon: 'mdi:speaker' }),
      parts.speaker,
    );
    const controls = createElement(
      'div',
      { className: 'controls' },
      createElement(
        'div',
        { className: 'buttons' },
        parts.shuffle,
        parts.previous,
        parts.play,
        parts.next,
        parts.repeat,
      ),
      createElement('div', { className: 'volume' }, parts.mute, parts.volume),
    );
    controls.addEventListener('click', (event) => event.stopPropagation());

    const card = createElement(
      'ha-card',
      { onclick: () => this.#open() },
      parts.background,
      parts.cover,
      createElement(
        'div',
        { className: 'info' },
        speaker,
        parts.title,
        parts.artist,
        parts.progress,
      ),
      controls,
    );
    this.attachShadow({ mode: 'open' }).append(
      createElement('style', { textContent: styles }),
      card,
    );
    return parts;
  }

  async #call(service, data, domain = 'media_player') {
    try {
      await this.#hass.callService(domain, service, { entity_id: this.#state.entity_id, ...data });
    } catch (error) {
      warn(TAG, error);
    }
  }

  async #setVolume(percent) {
    if (this.#speakers().length === 1) {
      await setSpeakerVolume(this.#state, percent);
      return;
    }
    try {
      await this.#hass.callService('mass_queue', 'set_group_volume', {
        entity: this.#state.entity_id,
        volume_level: percent,
      });
    } catch (error) {
      warn(TAG, error);
    }
  }

  /** Opens the page with the player, which then shows the same speaker. */
  #open() {
    const { navigation_path: path } = this.#config;
    if (!path) return;
    window.massPlayerCardAddon.nextSpeaker = this.#state.entity_id;
    history.pushState(null, '', path);
    window.dispatchEvent(new Event('location-changed'));
  }
}

const createButton = (icon, label, onclick) =>
  createElement(
    'button',
    { type: 'button', ariaLabel: label, onclick },
    createElement('ha-icon', { icon }),
  );

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

export function defineMusicBanner() {
  customElements.define(TAG, MusicBannerCard);
  (window.customCards ??= []).push({
    type: TAG,
    name: 'Music Banner Card',
    description: 'Breiter Player mit Cover für das Dashboard',
  });
}
