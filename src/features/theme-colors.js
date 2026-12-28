import { onCard } from '../lib/card.js';

/**
 * For every new cover the card reads all of its pixels to work out a color scheme, although card.css
 * replaces most of those colors with the ones of the theme. Without a cover it skips that work and
 * derives the scheme from the primary color of the theme.
 */
export const installThemeColors = () =>
  onCard('theme colors', (card) => {
    card._controller.ActivePlayer.getActiveArtwork = () => undefined;
  });
