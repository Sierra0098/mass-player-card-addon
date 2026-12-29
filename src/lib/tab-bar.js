import { createElement } from './dom.js';
import { refresh } from './patch.js';

/** Marks the page for the styles of the media browser and of its tiles. */
export function setPageFlag(browser, name, isOn) {
  browser.toggleAttribute(name, isOn);
  browser.cardsElement?.toggleAttribute(name, isOn);
}

export function getTabBar(browser, id, tabs, onSelect) {
  let bar = browser.shadowRoot.querySelector(`#${id}`);
  if (!bar) {
    bar = createElement('div', { id, role: 'tablist' });
    browser.shadowRoot.append(bar);
  }
  const key = tabs.map(({ value }) => value).join();
  if (bar.dataset.key !== key) {
    bar.dataset.key = key;
    bar.replaceChildren(
      ...tabs.map((tab) =>
        createTab(tab, () => {
          onSelect(tab.value);
          browser.scrollCardsToTop();
          refresh(browser);
        }),
      ),
    );
  }
  return bar;
}

/**
 * The card's back button acts when the finger lifts, and the click that follows hits the tab that
 * has just appeared in its place. So a click only counts if the press started on the tab as well.
 */
function createTab({ value, label, icon }, onSelect) {
  const tab = createElement(
    'button',
    { type: 'button', role: 'tab', ariaLabel: label },
    createElement('ha-svg-icon', { path: icon }),
    createElement('span', { textContent: label }),
  );
  tab.dataset.value = value;

  let isPressed = false;
  tab.addEventListener('pointerdown', () => (isPressed = true));
  tab.addEventListener('click', (event) => {
    const isKeyboard = event.detail === 0;
    if (isPressed || isKeyboard) onSelect();
    isPressed = false;
  });
  return tab;
}

/** Marks the tab and returns it if the selection has changed. */
export function selectTab(bar, value) {
  let changed;
  for (const tab of bar.children) {
    const isSelected = String(tab.dataset.value === value);
    if (tab.ariaSelected === isSelected) continue;
    tab.ariaSelected = isSelected;
    if (isSelected === 'true') changed = tab;
  }
  return changed;
}
