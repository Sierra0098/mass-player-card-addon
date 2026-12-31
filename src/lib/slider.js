import { createElement } from './dom.js';

const REPORT_TIMEOUT = 4000;

const sliders = new WeakMap();

/**
 * Slider with a value next to it. After a change it keeps its own value until the speaker reports
 * it (4 seconds at most), otherwise the handle would jump back.
 */
export function createSlider({ id, label, onChange }) {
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

export const updateSlider = (element, percent, isMuted) => sliders.get(element)(percent, isMuted);
