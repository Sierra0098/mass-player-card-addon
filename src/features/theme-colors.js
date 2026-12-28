import { onCard } from '../lib/card.js';

/**
 * For every new cover the card works out a color scheme from all of its pixels. That blocks the
 * browser for up to a second, and card.css replaces those colors with the ones of the theme
 * anyway. Without a cover the card derives the scheme from the theme's primary color instead.
 */
export const installThemeColors = () =>
  onCard('theme colors', (card) => {
    card._controller.ActivePlayer.getActiveArtwork = () => undefined;
  });
