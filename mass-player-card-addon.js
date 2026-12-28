/**
 * mass-player-card-addon
 * Aussehen und Verbesserungen für die mass-player-card (https://github.com/droans/mass-player-card).
 * Die Karte selbst bleibt unverändert. Getestet mit mass-player-card 2.9.2.
 */
(() => {
const VERSION = '1.0.0';
if (window.__musikAddon) return; window.__musikAddon = VERSION;
console.info('%c mass-player-card-addon %c ' + VERSION + ' ', 'background:#7079cc;color:#fff', 'background:#1e202d;color:#fff');
const STILE = {
  'mass-player-card': String.raw`
:host { --mass-player-card-section-height: calc(var(--medien-hoehe, 720px) - 70px) !important; --mass-player-card-player-volume-slider-height: 28px !important; --mass-player-card-default-border-radius: 24px !important; --mass-player-card-media-row-thumbnail-border-radius: 0px !important; --mass-player-card-artwork-medium-height: calc(var(--medien-hoehe, 720px) - 356px) !important; }
ha-card#expressive { height: var(--medien-hoehe, 720px) !important; background: none !important; box-shadow: none !important; border: none !important; overflow: visible !important; position: relative !important;
--expressive-font-family: var(--ha-font-family-body) !important;
--md-sys-color-primary: var(--primary-color) !important; --md-sys-color-on-primary: #fff !important;
--md-sys-color-primary-container: transparent !important; --md-sys-color-on-primary-container: var(--primary-text-color) !important;
--md-sys-color-secondary: var(--primary-color) !important; --md-sys-color-on-secondary: #fff !important;
--md-sys-color-secondary-container: color-mix(in srgb, var(--primary-color) 24%, var(--card-background-color)) !important; --md-sys-color-on-secondary-container: var(--primary-text-color) !important;
--md-sys-color-tertiary: var(--primary-color) !important; --md-sys-color-tertiary-container: color-mix(in srgb, var(--primary-color) 24%, var(--card-background-color)) !important; --md-sys-color-on-tertiary-container: var(--primary-text-color) !important;
--md-sys-color-background: var(--card-background-color) !important; --md-sys-color-on-background: var(--primary-text-color) !important;
--md-sys-color-surface: var(--card-background-color) !important; --md-sys-color-on-surface: var(--primary-text-color) !important; --md-sys-color-on-surface-variant: var(--primary-text-color) !important; --md-sys-color-surface-variant: var(--card-background-color) !important;
--md-sys-color-surface-container: var(--card-background-color) !important; --md-sys-color-surface-container-highest: color-mix(in srgb, var(--primary-color) 18%, var(--card-background-color)) !important; --md-sys-color-surface-container-high: var(--card-background-color) !important; --md-sys-color-surface-container-low: var(--card-background-color) !important;
--md-sys-color-outline-variant: color-mix(in srgb, var(--primary-text-color) 10%, transparent) !important;
--expressive-color-container: transparent !important; --expressive-row-color: var(--card-background-color) !important; --expressive-row-color-text: var(--primary-text-color) !important; --expressive-row-active-color: color-mix(in srgb, var(--primary-color) 24%, var(--card-background-color)) !important; --expressive-row-active-color-text: var(--primary-text-color) !important; --expressive-row-button-color-text: var(--primary-text-color) !important;
--expressive-player-blur-color: transparent !important; --player-control-icon-color: var(--primary-color) !important; }
#navbar.expressive { border-radius: 29px !important; }
/* uebersichtlicher */
ha-card#expressive { --md-sys-color-surface-container-highest: transparent !important; }
/* Der Player bleibt immer stehen, die anderen Ansichten liegen als Blatt darüber */
wa-tab-panel:not([name="music-player"]) { position: absolute !important; inset: 0 -18px -10px !important; padding: 0 18px 10px !important; box-sizing: border-box !important; z-index: 1 !important; }
wa-tab-panel[data-bewegt] { overflow: hidden !important; } wa-tab-panel:not([name="music-player"]) ~ #navbar { z-index: 2 !important; }
/* Breites Popup (iPad): links immer der Player, rechts Warteschlange, Mediathek oder Lautsprecher */
:host([data-breit]) wa-tab-panel[name="music-player"] { position: absolute !important; inset: 0 auto 0 0 !important; width: calc(50% - 18px) !important; --mass-player-card-height: var(--medien-hoehe, 720px) !important; --artwork-medium-height: min(calc(var(--medien-hoehe, 720px) - 286px), var(--spalte)) !important; }
:host([data-breit]) wa-tab-panel:not([name="music-player"]) { inset: 0 -18px -10px 50% !important; }
:host([data-breit]) #navbar { left: calc(50% + 18px) !important; width: calc(50% - 18px) !important; }
:host([data-breit]) { --name-start: "Warteschlange"; --player-reiter: none; --reiter-aktiv: color-mix(in srgb, var(--primary-color) 24%, var(--card-background-color)); }`,
  'mpc-music-player-card': String.raw`
#container, #container #player-card { background: none !important; position: relative !important; }
#container::before { content: "" !important; position: absolute !important; left: -18px !important; right: -18px !important; bottom: -80px !important; height: 148px !important; z-index: 0 !important; border-radius: 28px 28px 0 0 !important; background: var(--primary-background-color) !important; }
#container #player-card { height: 100% !important; }
#container #player-card-header { inset: 0 !important; height: auto !important; pointer-events: none !important; display: flex !important; flex-direction: column !important; justify-content: space-between !important; padding-bottom: 160px !important; box-sizing: border-box !important; }
#container #player-card-header::before { display: none !important; }
#container #player-card-header > * { pointer-events: auto !important; }
#container #active-track { position: static !important; }
#container #active-track-text { position: static !important; transform: none !important; -webkit-transform: none !important; }
.player-header.player-header { margin: 0 !important; padding: 0 !important; display: flex !important; flex-direction: column !important; }
.player-name.expressive, .player-track-title.expressive, .player-track-artist.expressive { font-family: var(--ha-font-family-body) !important; }
.player-name.expressive { position: absolute !important; top: 14px !important; left: 60px !important; font-size: 16px !important; line-height: 24px !important; font-weight: 500 !important; }
.player-track-title.expressive { font-size: 21px !important; font-weight: 700 !important; font-style: normal !important; font-stretch: 100% !important; letter-spacing: -.5px !important; line-height: 27px !important; margin: 0 !important; text-shadow: none !important; order: 1 !important; }
.player-track-artist.expressive { font-size: 14px !important; font-style: normal !important; font-weight: 400 !important; font-stretch: 100% !important; line-height: 20px !important; color: var(--secondary-text-color) !important; text-shadow: none !important; order: 2 !important; }
#container .media-controls.expressive { background: none !important; mask: none !important; -webkit-mask: none !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; padding: 0 !important; bottom: 0 !important; }
/* uebersichtlicher */
#container #player-card-header { padding-bottom: 156px !important; }
.player-track-title.expressive { text-align: center !important; }
.player-name.expressive { left: 52px !important; pointer-events: none !important; }
.player-name.expressive { top: 11px !important; }
/* Anzeige was laeuft */

.player-name.expressive { top: 2px !important; }
#container #player-card-header::after { content: var(--laeuft-text) !important; position: absolute !important; top: 25px !important; left: 52px !important; right: 60px !important; font: 400 12.5px/18px var(--ha-font-family-body) !important; color: var(--laeuft-farbe) !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; pointer-events: none !important; }
/* Der Player bleibt hinter der Fläche stehen, nur seine Kopfzeile blendet aus */
:host([data-blatt]) { display: block !important; height: var(--medien-hoehe, 720px) !important; position: relative !important; z-index: 0 !important; isolation: isolate !important; } :host([data-blatt="weg"]) { visibility: hidden !important; }
:host([data-blatt="auf"]) :is(mpc-section-header, .player-name), :host([data-blatt="auf"]) #player-card-header::after, :host([data-blatt="weg"]) :is(mpc-section-header, .player-name), :host([data-blatt="weg"]) #player-card-header::after { opacity: 0 !important; transition: opacity .14s linear !important; }
:host([data-blatt="ab"]) :is(mpc-section-header, .player-name), :host([data-blatt="ab"]) #player-card-header::after { transition: opacity .2s linear .12s !important; }
:host([data-breit]) #container::before { display: none !important; }`,
  'mpc-player-artwork': String.raw`
#carousel.medium { top: 54px !important; } wa-carousel-item { overflow: visible !important; } wa-carousel-item img { border-radius: 0 !important; }`,
  'mpc-player-controls-expressive': String.raw`
#div-controls { display: flex !important; justify-content: center !important; align-items: center !important; gap: 12px !important; margin: 0 0 32px !important; }
#player-controls-upper, #player-controls-lower { display: contents !important; }
#button-shuffle { order: 1 !important; } #button-previous { order: 2 !important; } .play-pause { order: 3 !important; } #button-next { order: 4 !important; } #button-repeat { order: 5 !important; }
#button-shuffle, #button-repeat, #button-favorite { --md-sys-color-tertiary-container: transparent !important; --md-sys-color-tertiary-fixed-dim: color-mix(in srgb, var(--primary-color) 24%, var(--card-background-color)) !important; --button-elevation: none !important; --md-sys-elevation-level1: none !important; --md-sys-elevation-level2: none !important; --used-button-border-radius: 20px !important; --ha-button-start-border-radius: 20px !important; --ha-button-end-border-radius: 20px !important; --player-button-shuffle-icon-color: var(--primary-color) !important; }
.icons.lower { height: 22px !important; width: 22px !important; }
#button-favorite { position: absolute !important; right: 8px !important; bottom: 7px !important; z-index: 3 !important; }
#button-previous, #button-next { --button-button-height: 48px !important; --button-button-width: 48px !important; --used-button-border-radius: 24px !important; --ha-button-start-border-radius: 24px !important; --ha-button-end-border-radius: 24px !important; --md-sys-elevation-level1: 0 6px 16px color-mix(in srgb, var(--primary-text-color) 18%, transparent) !important; }
.icons.next, .icons.previous { height: 26px !important; width: 26px !important; }
.play-pause { --button-button-height: 64px !important; --button-button-width: 64px !important; --used-button-border-radius: 32px !important; --button-border-radius: 32px !important; --ha-button-start-border-radius: 32px !important; --ha-button-end-border-radius: 32px !important; --md-sys-color-surface-container: var(--primary-color) !important; }
.icons.play-pause { height: 36px !important; width: 36px !important; fill: #fff !important; }
:host { container-type: normal !important; position: static !important; }
#div-controls { container-type: normal !important; position: static !important; transform: none !important; }
#button-previous, #button-next { --next-prev-button-height: 48px !important; --next-prev-button-width: 48px !important; }
.mpc-button.lower::part(button) { --button-padding-left: 9px !important; --button-padding-right: 9px !important; min-width: 40px !important; }
/* uebersichtlicher */
#div-controls { justify-content: center !important; gap: 14px !important; margin: 0 0 30px !important; }
#button-shuffle { margin-right: auto !important; } #button-repeat { margin-left: auto !important; }
#button-shuffle, #button-repeat { --md-sys-color-tertiary-fixed-dim: transparent !important; width: 40px !important; }
#button-repeat .icons, #button-shuffle .icons { fill: var(--secondary-text-color) !important; opacity: .7 !important; }
#button-shuffle .icons.active, #button-repeat .icons.active { fill: var(--primary-color) !important; opacity: 1 !important; }`,
  'mpc-volume-row': String.raw`
#volume { height: 54px !important; box-sizing: border-box !important; padding: 0 58px 0 8px !important; background: var(--card-background-color) !important; border-radius: var(--ha-card-border-radius) !important; box-shadow: var(--ha-card-box-shadow) !important; margin: 0 !important; }
#button-mute { order: -1 !important; margin: 0 6px 0 0 !important; } .svg.plain { height: 24px !important; width: 24px !important; } #ticks { display: none !important; } #div-slider, #div-slider #volume-slider { height: 28px !important; border-radius: 14px !important; box-shadow: none !important; --control-slider-thickness: 28px !important; --control-slider-border-radius: 14px !important; }`,
  'mpc-progress-bar': String.raw`
.progress { padding: 6px 4px 0 !important; } .time-expressive { font-size: 13px !important; font-stretch: 100% !important; color: var(--secondary-text-color) !important; } #progress-div { margin-bottom: 0 !important; }
/* uebersichtlicher */
.progress { display: flex !important; flex-direction: column-reverse !important; padding: 10px 0 0 !important; }
#progress-bar, #progress-handle { opacity: 0 !important; }
#progress-div::before { content: "" !important; position: absolute !important; left: 0 !important; right: 0 !important; top: calc(50% - 2px) !important; height: 5px !important; border-radius: 3px !important; background: var(--primary-text-color) !important; }
.prog-incomplete { --height: 5px !important; top: calc(50% - 2px) !important; background: color-mix(in srgb, var(--primary-text-color) 22%, var(--card-background-color)) !important; border-radius: 0 3px 3px 0 !important; }
.time-expressive { line-height: 18px !important; }
.progress #time { align-self: center !important; } .progress #progress-div { align-self: stretch !important; }`,
  'mpc-section-header': String.raw`
:host([data-in="mpc-music-player-card"]) #header { padding-left: 0 !important; }
:host([data-in="mpc-music-player-card"]) .start { left: 6px !important; }
:host([data-in="mpc-queue-card"]) .label.expressive { font-family: var(--ha-font-family-body) !important; font-size: 19px !important; font-weight: 700 !important; font-stretch: 100% !important; line-height: 40px !important; letter-spacing: -.4px !important; }
:host([data-in="mpc-players-card"]) .label.expressive { font-family: var(--ha-font-family-body) !important; font-size: 19px !important; font-weight: 700 !important; font-stretch: 100% !important; line-height: 40px !important; letter-spacing: -.4px !important; }
:host([data-in="mpc-media-browser"]) .label.expressive { font-family: var(--ha-font-family-body) !important; font-size: 19px !important; font-weight: 700 !important; font-stretch: 100% !important; line-height: 40px !important; letter-spacing: -.4px !important; }
:host([data-in="mpc-media-browser"]) .start { left: 0 !important; top: 5px !important; } :host([data-in="mpc-media-browser"]) .end { right: 0 !important; top: 5px !important; }
:host([data-in="mpc-queue-card"]) .start { left: 0 !important; top: 5px !important; } :host([data-in="mpc-queue-card"]) .end { right: 0 !important; top: 5px !important; }
:host([data-in="mpc-media-browser"]) #header { height: 60px !important; padding: 12px 0 0 !important; } :host([data-in="mpc-media-browser"]) .start, :host([data-in="mpc-media-browser"]) .end { top: 12px !important; }
:host([data-in="mpc-queue-card"]) #header { height: 0 !important; padding: 0 !important; } :host([data-in="mpc-queue-card"]) .label { display: none !important; } :host([data-in="mpc-queue-card"]) .end { top: 0 !important; left: 0 !important; right: auto !important; }`,
  'mpc-menu-button': String.raw`
:host([data-in="mpc-player-selector"]) mpc-button[slot="trigger"] { --used-button-background-color: transparent !important; --menu-button-background-color: transparent !important; --md-sys-elevation-level1: none !important; --md-sys-elevation-level2: none !important; --button-elevation: none !important; }
:host([data-in="mpc-player-selector"]) mpc-button[slot="trigger"] ha-svg-icon { color: var(--primary-text-color) !important; fill: var(--primary-text-color) !important; --icon-primary-color: var(--primary-text-color) !important; }
:host([data-in="mpc-grouped-player-menu"]) mpc-button[slot="trigger"] { --used-button-background-color: transparent !important; --menu-button-background-color: transparent !important; --md-sys-elevation-level1: none !important; --md-sys-elevation-level2: none !important; --button-elevation: none !important; }
:host([data-in="mpc-grouped-player-menu"]) mpc-button[slot="trigger"] ha-svg-icon { color: var(--primary-text-color) !important; fill: var(--primary-text-color) !important; --icon-primary-color: var(--primary-text-color) !important; }
/* Aufklappende Menüs wie die übrigen Flächen */
#menu-select-menu.expressive::part(menu) { border: none !important; box-shadow: 0 12px 32px rgba(0, 0, 0, .35) !important; }
:host([data-in="mpc-grouped-player-menu"]) #menu-select-menu.expressive::part(menu) { box-sizing: border-box !important; width: 357px !important; max-width: calc(100vw - 36px) !important; padding: 8px 4px !important; position: relative !important; left: 8px !important; }
/* Drei Punkte in den Titellisten ohne Rahmen */
:host([data-in="mpc-collection-track-row"]) mpc-button[slot="trigger"] { --used-button-background-color: transparent !important; --menu-button-background-color: transparent !important; --md-sys-elevation-level1: none !important; --md-sys-elevation-level2: none !important; --button-elevation: none !important; --md-sys-color-outline: transparent !important; --md-sys-color-outline-variant: transparent !important; }
:host([data-in="mpc-collection-track-row"]) mpc-button[slot="trigger"] ha-svg-icon { color: var(--secondary-text-color) !important; fill: var(--secondary-text-color) !important; --icon-primary-color: var(--secondary-text-color) !important; }`,
  'mpc-queue-media-row': String.raw`
.title.expressive, .title, .artist, .expressive { text-transform: none !important; font-stretch: 100% !important; } .title.expressive { font-size: 15px !important; letter-spacing: -.2px !important; } .action-button.expressive { --button-button-height: 40px !important; --used-button-height: 40px !important; --md-sys-elevation-level1: none !important; }
/* Tasten kompakt: naechster, hoch, runter, entfernen */
.button-group { gap: 0 !important; right: 0 !important; } .action-button.expressive { --button-button-height: 40px !important; --button-button-width: 34px !important; --used-button-height: 40px !important; --button-padding-left: 5px !important; --button-padding-right: 5px !important; width: 34px !important; min-width: 34px !important; --md-sys-color-secondary-container: transparent !important; --used-button-background-color: transparent !important; } .action-button.expressive::part(button) { min-width: 34px !important; }
.title[style*="32px * 4"] { width: calc(100% - 128px) !important; } .title.artist.expressive { font-size: 13px !important; font-weight: 400 !important; line-height: 18px !important; letter-spacing: 0 !important; color: var(--secondary-text-color) !important; } .title.track.expressive { line-height: 20px !important; }
.title, .title.expressive, .title.artist.expressive { font-family: var(--ha-font-family-body) !important; }
/* Eckige Cover innerhalb der runden Ecken */
ha-list-item-button.button.expressive { border-radius: 16px !important; --ha-list-item-border-radius: 16px !important; --mass-player-card-default-border-radius: 16px !important; }
.thumbnail { width: 44px !important; height: 44px !important; margin: 0 3px 0 0 !important; }
/* Kein Schatten beim Antippen (die Karte setzt ihn bei hover), Trennlinien weg, die Zeilen sind eigene Kacheln */
.action-button.expressive { --md-sys-elevation-level2: none !important; } .divider::before { background: transparent !important; }`,
  'mpc-players-card': String.raw`
[slot="label"] { font-size: 0 !important; } [slot="label"]::after { content: "Lautsprecher"; font-size: 19px; }
/* Status je Lautsprecher */
mpc-player-row:nth-of-type(1) { --lsp-status: var(--lsp-status-1); --lsp-farbe: var(--lsp-farbe-1); }
mpc-player-row:nth-of-type(2) { --lsp-status: var(--lsp-status-2); --lsp-farbe: var(--lsp-farbe-2); }
mpc-player-row:nth-of-type(3) { --lsp-status: var(--lsp-status-3); --lsp-farbe: var(--lsp-farbe-3); }
mpc-player-row:nth-of-type(4) { --lsp-status: var(--lsp-status-4); --lsp-farbe: var(--lsp-farbe-4); }
mpc-player-row:nth-of-type(5) { --lsp-status: var(--lsp-status-5); --lsp-farbe: var(--lsp-farbe-5); }
mpc-player-row:nth-of-type(6) { --lsp-status: var(--lsp-status-6); --lsp-farbe: var(--lsp-farbe-6); }
mpc-player-row:nth-of-type(7) { --lsp-status: var(--lsp-status-7); --lsp-farbe: var(--lsp-farbe-7); }
mpc-player-row:nth-of-type(8) { --lsp-status: var(--lsp-status-8); --lsp-farbe: var(--lsp-farbe-8); }
mpc-player-row:nth-of-type(9) { --lsp-status: var(--lsp-status-9); --lsp-farbe: var(--lsp-farbe-9); }
mpc-player-row:nth-of-type(10) { --lsp-status: var(--lsp-status-10); --lsp-farbe: var(--lsp-farbe-10); }
mpc-player-row:nth-of-type(11) { --lsp-status: var(--lsp-status-11); --lsp-farbe: var(--lsp-farbe-11); }
mpc-player-row:nth-of-type(12) { --lsp-status: var(--lsp-status-12); --lsp-farbe: var(--lsp-farbe-12); }
mpc-player-row:nth-of-type(13) { --lsp-status: var(--lsp-status-13); --lsp-farbe: var(--lsp-farbe-13); }
mpc-player-row:nth-of-type(14) { --lsp-status: var(--lsp-status-14); --lsp-farbe: var(--lsp-farbe-14); }
mpc-player-row:nth-of-type(15) { --lsp-status: var(--lsp-status-15); --lsp-farbe: var(--lsp-farbe-15); }
.list.expressive { padding: 8px 0 0 !important; background: transparent !important; border-radius: 0 !important; box-sizing: border-box !important; }
/* Dunkle Fläche über die volle Breite und bis zum unteren Rand, ohne helle Streifen */
:host { display: block !important; height: var(--medien-hoehe, 720px) !important; position: relative !important; isolation: isolate !important; } :host::before { content: ""; position: absolute; z-index: -1; top: 49px; left: -18px; right: -18px; bottom: -10px; background: var(--primary-background-color); border-radius: 24px 24px 0 0; pointer-events: none; }
/* Übergang vom Player: Fläche und Inhalt fahren gemeinsam vom unteren Rand des Players hoch und wieder hinunter (nur transform und opacity, damit es flüssig bleibt) */
:host { --blatt-weg: translate3d(0, calc(var(--medien-hoehe, 720px) - 37px), 0); }
:host([data-blatt="vor"]) { opacity: 0 !important; pointer-events: none !important; }
:host([data-blatt="unten"])::before, :host([data-blatt="unten"]) .list, :host([data-blatt="ab"])::before, :host([data-blatt="ab"]) .list { transform: var(--blatt-weg); will-change: transform; }
:host([data-blatt="auf"])::before, :host([data-blatt="auf"]) .list { transform: translate3d(0, 0, 0); will-change: transform; transition: transform .46s cubic-bezier(.32, .72, 0, 1); }
:host([data-blatt="ab"])::before, :host([data-blatt="ab"]) .list { transition: transform .4s cubic-bezier(.32, .72, 0, 1); }
:host([data-blatt="unten"]) mpc-section-header, :host([data-blatt="ab"]) mpc-section-header { opacity: 0; } :host([data-blatt="ab"]) mpc-section-header { transition: opacity .14s linear; } :host([data-blatt="auf"]) mpc-section-header { transition: opacity .2s linear .12s; }
:host([data-blatt="ab"]) { pointer-events: none !important; }
@media (prefers-reduced-motion: reduce) { :host([data-blatt])::before, :host([data-blatt]) .list { transition: none !important; } }
:host([data-breit])::before { border-radius: 24px 0 0 0 !important; }
/* Alle verbundenen Lautsprecher zusammen */
#gruppe { position: relative; box-sizing: border-box; margin: .15rem .15rem 6px; padding: 8px 12px 10px; border-radius: 16px; background: var(--card-background-color); color: var(--primary-text-color); font: 500 15px/20px var(--ha-font-family-body); letter-spacing: -.2px; }
#gruppe .kopf { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; } #gruppe .kreis { width: 40px; height: 40px; border-radius: 50%; display: grid; place-items: center; background: color-mix(in srgb, var(--primary-color) 14%, transparent); color: var(--primary-color); --mdc-icon-size: 20px; } #gruppe small { display: block; font: 400 12.5px/17px var(--ha-font-family-body); letter-spacing: 0; color: var(--secondary-text-color); }
#gruppe .wert { position: absolute; top: 8px; right: 14px; height: 40px; display: flex; align-items: center; color: var(--secondary-text-color); pointer-events: none; }
#gruppe ha-control-slider { --control-slider-color: var(--primary-color); --control-slider-background: var(--primary-color); --control-slider-background-opacity: .2; --control-slider-thickness: 28px; --control-slider-border-radius: 14px; height: 28px; width: 100%; }
#gruppe .name { font: 500 15px/20px var(--ha-font-family-body) !important; cursor: default; }
/* Liste endet über der Leiste, damit nichts dahinter hervorschaut */
.list.expressive { height: calc(100% - 3.5em - 60px) !important; }
/* Mehr Platz: Liste beginnt ganz oben */
:host::before { top: 0 !important; } :host { --blatt-weg: translate3d(0, calc(var(--medien-hoehe, 720px) + 12px), 0) !important; } mpc-section-header { display: none !important; } .list.expressive { margin-top: 8px !important; padding-top: 0 !important; height: calc(100% - 68px) !important; }`,
  'mpc-player-row': String.raw`
.title.expressive, .title, .artist, .expressive { text-transform: none !important; font-stretch: 100% !important; } .title.expressive { font-size: 15px !important; letter-spacing: -.2px !important; } .action-button.expressive { --button-button-height: 40px !important; --used-button-height: 40px !important; --md-sys-elevation-level1: none !important; }
img.thumbnail[src^="data:"] { content: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 50 50'%3E%3Crect width='50' height='50' fill='%238088cf' fill-opacity='.22'/%3E%3Cpath transform='translate(12 12) scale(1.08)' fill='%237079cc' d='M12 12A3 3 0 0 0 9 15A3 3 0 0 0 12 18A3 3 0 0 0 15 15A3 3 0 0 0 12 12M12 20A5 5 0 0 1 7 15A5 5 0 0 1 12 10A5 5 0 0 1 17 15A5 5 0 0 1 12 20M12 4A2 2 0 0 1 14 6A2 2 0 0 1 12 8A2 2 0 0 1 10 6A2 2 0 0 1 12 4M17 2H7C5.89 2 5 2.89 5 4V20A2 2 0 0 0 7 22H17A2 2 0 0 0 19 20V4C19 2.89 18.1 2 17 2Z'/%3E%3C/svg%3E"); }
/* Status je Lautsprecher */
.title.expressive { line-height: 20px !important; } .title.expressive::after { content: var(--lsp-status) !important; display: block !important; font: 400 12.5px/17px var(--ha-font-family-body) !important; letter-spacing: 0 !important; color: var(--lsp-farbe) !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
.title, .title.expressive, .title.artist.expressive { font-family: var(--ha-font-family-body) !important; }
/* Eckige Cover innerhalb der runden Ecken */
ha-list-item-button.button.expressive { border-radius: 16px !important; --ha-list-item-border-radius: 16px !important; --mass-player-card-default-border-radius: 16px !important; }
.thumbnail { width: 44px !important; height: 44px !important; margin: 0 3px 0 0 !important; }
/* Platz für die bewegten Balken */
:host([data-regler]) .title-bars:has(.audio-bars) .title.expressive { flex: 1 1 auto !important; min-width: 0 !important; }
.title-bars:has(.audio-bars) .title.expressive::after { max-width: calc(100% - 38px) !important; }
/* Ladezeichen beim Koppeln */
:host([data-wartet]) .action-button { position: relative; pointer-events: none; } :host([data-wartet]) .svg-action-button { opacity: 0; } :host([data-wartet]) .action-button::after { content: ""; position: absolute; inset: 0; margin: auto; width: 16px; height: 16px; box-sizing: border-box; border: 2px solid var(--primary-color); border-right-color: transparent; border-radius: 50%; animation: koppeln .8s linear infinite; } @keyframes koppeln { to { transform: rotate(360deg); } }
/* Kein Schatten beim Antippen (die Karte setzt ihn bei hover), Trennlinien weg, die Zeilen sind eigene Kacheln */
.action-button.expressive { --md-sys-elevation-level2: none !important; } .divider::before { background: transparent !important; }
/* Tasten im Stil von Zuhause: dunkle Kreise wie das X, ohne Schatten */
.action-button.expressive, .action-button.expressive:only-of-type, .action-button.expressive:only-of-type:hover { position: relative; --md-sys-elevation-level1: none !important; --md-sys-elevation-level2: none !important; --button-button-height: 40px !important; --button-button-width: 40px !important; --used-button-height: 40px !important; --used-button-width: 40px !important; --button-border-radius: 50% !important; --used-button-background-color: var(--card-background-color) !important; --ha-button-start-border-radius: 50% !important; --ha-button-end-border-radius: 50% !important; --used-button-background-color: var(--primary-background-color) !important; background: none !important; width: 40px !important; } .svg-action-button { opacity: 0 !important; } .action-button::before { z-index: 1; content: ""; position: absolute; inset: 0; margin: auto; width: 20px; height: 20px; background: var(--primary-text-color); -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z'/%3E%3C/svg%3E") center / contain no-repeat; pointer-events: none; } :host([data-verbunden]) .action-button.expressive:only-of-type { --used-button-background-color: var(--primary-color) !important; } :host([data-verbunden]) .action-button::before { background: #fff; -webkit-mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z'/%3E%3C/svg%3E"); mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z'/%3E%3C/svg%3E"); } :host([data-wartet]) .action-button::before { opacity: 0; } :host([data-wartet][data-verbunden]) .action-button::after { border-color: #fff; border-right-color: transparent; }
/* Lautstärke in der Lautsprecherliste */
:host { display: block !important; position: relative !important; } :host([data-regler]) { background: var(--card-background-color); border-radius: 16px; margin: .15rem .15rem 6px; padding-bottom: 10px; } :host([data-regler][data-gewaehlt]) { background: color-mix(in srgb, var(--primary-color) 24%, var(--card-background-color)); }
:host([data-regler]) ha-list-item-button.button.expressive { margin: 0 !important; background: none !important; background-color: transparent !important; } :host([data-regler]) .title-bars { max-width: calc(100% - 100px) !important; } :host([data-regler]) .divider { display: none !important; }
:host([data-regler]) .title.expressive { --lsp-status: "Verbunden" !important; } :host([data-fuehrt]) .title.expressive { --lsp-status: "Führt die Gruppe" !important; }
#regler { padding: 4px 12px 0; } #regler ha-control-slider { --control-slider-color: var(--primary-color); --control-slider-background: var(--primary-color); --control-slider-background-opacity: .2; --control-slider-thickness: 28px; --control-slider-border-radius: 14px; height: 28px; width: 100%; }
#regler .wert { position: absolute; top: 0; right: 56px; height: var(--media-row-height, 56px); display: flex; align-items: center; font: 500 15px/20px var(--ha-font-family-body); letter-spacing: -.2px; color: var(--secondary-text-color); pointer-events: none; } :host([data-gewaehlt]:not([data-knopf])) #regler .wert { right: 14px; }
:host([data-frei]) .title.expressive { --lsp-status: "Bereit" !important; --lsp-farbe: var(--secondary-text-color) !important; }`,
  'mpc-browser-cards': String.raw`
/* Mediathek: eckige Cover, Schrift wie im Rest */
.icons { padding: 16px 0 !important; row-gap: 16px !important; column-gap: 0 !important; box-sizing: border-box !important; }
.icons { justify-content: space-between !important; align-items: start !important; } mpc-browser-media-card { aspect-ratio: auto !important; max-height: none !important; }
.icons { max-height: calc(var(--mass-player-card-height) - var(--navbar-height) + 16px) !important; }
:host([data-sucht]:not([loading])) .icons::after { content: "Weitere Treffer werden gesucht …"; } :host([data-leer]) .icons::after { content: "Keine Treffer gefunden"; } :host([data-sucht]:not([loading])) .icons::after, :host([data-leer]) .icons::after { flex: 0 0 100%; grid-column: 1 / -1; padding: 12px 0; text-align: center; font-size: 14px; color: var(--secondary-text-color); }
/* Platz für die Reiter: Cover laufen darunter durch, nicht dahinter */
:host([data-reiter]) .icons { margin-top: 62px !important; padding-top: 8px !important; max-height: calc(var(--mass-player-card-height) - var(--navbar-height) + 16px - 62px) !important; }
/* Kopfzeile ist 60 statt 49 px hoch, Reiter stehen darin */
.icons, :host([data-reiter]) .icons { margin-top: 0 !important; padding-top: 8px !important; max-height: calc(var(--mass-player-card-height) - var(--navbar-height) + 5px) !important; }
:host([data-suche]) .icons { max-height: calc(var(--mass-player-card-height) - var(--navbar-height) - 43px) !important; }`,
  'mpc-browser-media-card': String.raw`
:host { --browser-card-border-radius: 0px !important; }
#container, .media-card, .thumbnail, #thumbnail-div, .thumbnail-section, #title-div, wa-skeleton { border-radius: 0 !important; }
.media-card { --wa-panel-border-radius: 0px !important; box-shadow: none !important; }
#title-div.expressive { font: 500 15px/20px var(--ha-font-family-body) !important; font-variation-settings: normal !important; text-transform: none !important; letter-spacing: -.2px !important; color: var(--primary-text-color) !important; background: transparent !important; text-align: left !important; padding: 8px 0 0 !important; box-sizing: border-box !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important; }
#subtitle-div.expressive { font: 400 13px/18px var(--ha-font-family-body) !important; font-variation-settings: normal !important; padding: 0 !important; color: var(--secondary-text-color) !important; overflow: hidden !important; text-overflow: ellipsis !important; }
/* Cover ganz zeigen, Name darunter statt darüber */
#container { aspect-ratio: auto !important; margin: 0 !important; } #title-div { position: static !important; } .media-card, wa-card { height: auto !important; } #media, #thumbnail-div { display: block !important; width: 100% !important; height: auto !important; aspect-ratio: 1 !important; }
#skeleton { aspect-ratio: 1 !important; height: auto !important; }
#enqueue-button-div.expressive { bottom: 34px !important; right: 6px !important; } #enqueue-button-div.with-subtitle.expressive { bottom: 52px !important; }
/* Abspieltaste kleiner und in der Farbe des Dashboards */
mpc-menu-button { --button-icon-color: var(--primary-color) !important; --menu-button-background-color: #fff !important; }
mpc-menu-button::part(menu-button) { --mdc-icon-size: 40px !important; --button-button-height: 40px !important; --button-button-width: 40px !important; } mpc-menu-button::part(menu-svg) { --mdc-icon-size: 40px !important; }
wa-card.media-card, #container { background: transparent !important; } #thumbnail-div, .thumbnail-section { background: var(--card-background-color) !important; }
/* Tasten im Stil von Zuhause: dunkle Kreise wie das X, ohne Schatten */
#enqueue-button-div { --md-sys-elevation-level1: none !important; --md-sys-elevation-level2: none !important; } mpc-menu-button { --menu-button-background-color: var(--card-background-color) !important; } mpc-menu-button::part(menu-svg) { opacity: 0 !important; } #enqueue-button-div::after { content: ""; position: absolute; inset: 0; margin: auto; width: 22px; height: 22px; background: var(--primary-text-color); -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M8,5.14V19.14L19,12.14L8,5.14Z'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M8,5.14V19.14L19,12.14L8,5.14Z'/%3E%3C/svg%3E") center / contain no-repeat; pointer-events: none; }
/* Kein Pulsieren beim Erscheinen: !important geht vor der Animation der Karte */
#container { transform: none !important; }`,
  'mpc-navbar-expressive': String.raw`
nav.tabbed.expressive { height: 58px !important; border-radius: 29px !important; box-shadow: var(--ha-card-box-shadow) !important; overflow: hidden !important; padding: 0 !important; margin: 0 !important; min-height: 0 !important; } #tab-indicator { box-shadow: none !important; border-radius: 29px !important; }
/* uebersichtlicher */
nav.tabbed.expressive a.player-tabs { display: flex !important; flex-direction: column !important; gap: 1px !important; justify-content: center !important; align-items: center !important; height: 58px !important; }
a.player-tabs .icon-i { height: 26px !important; width: 26px !important; }
nav.tabbed.expressive a.player-tabs { flex: 1 1 0 !important; min-width: 0 !important; width: 25% !important; padding: 0 !important; margin: 0 !important; letter-spacing: 0 !important; } nav.tabbed.expressive { gap: 0 !important; }
nav.tabbed.expressive a#tab-music-player { display: var(--player-reiter, flex) !important; }
#tab-indicator { display: var(--player-reiter, block) !important; } nav.tabbed.expressive a.player-tabs:has(.icon-i.active) { background: var(--reiter-aktiv, none) !important; border-radius: 29px !important; }
/* Offener Reiter mit Namen, damit klar ist, wo man ist (::after ist sonst der Tippeffekt von beercss) */
nav.tabbed.expressive:has(#tab-music-player .icon-i.active) a#tab-queue { background: var(--reiter-aktiv, none) !important; border-radius: 29px !important; } nav.tabbed.expressive:has(#tab-music-player .icon-i.active) a#tab-queue::after { --name: var(--name-start, none); }
nav.tabbed.expressive:has(#tab-music-player .icon-i.active) a#tab-queue::after, nav.tabbed.expressive a.player-tabs:has(.icon-i.active)::after { content: var(--name) !important; position: relative !important; inset: auto !important; z-index: 2; width: auto !important; height: 12px !important; margin: 0 !important; background: none !important; opacity: 1 !important; transition: none !important; font: 500 10px/12px var(--ha-font-family-body); letter-spacing: -.2px; color: var(--primary-text-color) !important; white-space: nowrap; }
nav.tabbed.expressive a.player-tabs:has(.icon-i.active) { gap: 0 !important; } nav.tabbed.expressive a.player-tabs:has(.icon-i.active) .icon-i, nav.tabbed.expressive a.player-tabs:has(.icon-i.active) .icon-i ha-svg-icon { width: 22px !important; height: 22px !important; --mdc-icon-size: 22px !important; }
#tab-music-player { --name: "Player"; } #tab-queue { --name: "Warteschlange"; } #tab-media-browser { --name: "Mediathek"; } #tab-players { --name: "Lautsprecher"; }`,
  'mpc-queue-card': String.raw`
.list.expressive { padding: 8px 0 0 !important; background: transparent !important; border-radius: 0 !important; box-sizing: border-box !important; }
/* Dunkle Fläche über die volle Breite und bis zum unteren Rand, ohne helle Streifen */
:host { display: block !important; height: var(--medien-hoehe, 720px) !important; position: relative !important; isolation: isolate !important; } :host::before { content: ""; position: absolute; z-index: -1; top: 49px; left: -18px; right: -18px; bottom: -10px; background: var(--primary-background-color); border-radius: 24px 24px 0 0; pointer-events: none; }
/* Übergang vom Player: Fläche und Inhalt fahren gemeinsam vom unteren Rand des Players hoch und wieder hinunter (nur transform und opacity, damit es flüssig bleibt) */
:host { --blatt-weg: translate3d(0, calc(var(--medien-hoehe, 720px) - 37px), 0); }
:host([data-blatt="vor"]) { opacity: 0 !important; pointer-events: none !important; }
:host([data-blatt="unten"])::before, :host([data-blatt="unten"]) .list, :host([data-blatt="ab"])::before, :host([data-blatt="ab"]) .list { transform: var(--blatt-weg); will-change: transform; }
:host([data-blatt="auf"])::before, :host([data-blatt="auf"]) .list { transform: translate3d(0, 0, 0); will-change: transform; transition: transform .46s cubic-bezier(.32, .72, 0, 1); }
:host([data-blatt="ab"])::before, :host([data-blatt="ab"]) .list { transition: transform .4s cubic-bezier(.32, .72, 0, 1); }
:host([data-blatt="unten"]) mpc-section-header, :host([data-blatt="ab"]) mpc-section-header { opacity: 0; } :host([data-blatt="ab"]) mpc-section-header { transition: opacity .14s linear; } :host([data-blatt="auf"]) mpc-section-header { transition: opacity .2s linear .12s; }
:host([data-blatt="ab"]) { pointer-events: none !important; }
@media (prefers-reduced-motion: reduce) { :host([data-blatt])::before, :host([data-blatt]) .list { transition: none !important; } }
/* Hinweis statt einer leeren Fläche */
@keyframes leer-ein { to { opacity: 1; } }
:host([data-leer]) .list::before { content: "Gerade ist keine Warteschlange aktiv"; display: block; padding: 32px 16px 0; text-align: center; font: 400 15px/20px var(--ha-font-family-body); color: var(--secondary-text-color); opacity: 0; animation: leer-ein .3s 1.2s forwards; }
/* Musik direkt aus einer anderen App: nur der laufende Titel, nicht antippbar */
:host([data-fremd]) mpc-queue-media-row { pointer-events: none; } :host([data-fremd]) #clear-queue { display: none; }
:host([data-fremd]) lit-virtualizer { height: 66px !important; min-height: 0 !important; }
#fremd-hinweis { display: none; padding: 14px 16px; text-align: center; font: 400 13px/18px var(--ha-font-family-body); color: var(--secondary-text-color); } :host([data-fremd]) #fremd-hinweis { display: block; }
#fremd-hinweis a { display: flex; align-items: center; justify-content: center; gap: 8px; width: fit-content; margin: 14px auto 0; height: 44px; padding: 0 20px; box-sizing: border-box; border-radius: 22px; background: var(--primary-color); color: #fff; font: 500 15px/20px var(--ha-font-family-body); text-decoration: none; -webkit-tap-highlight-color: transparent; } #fremd-hinweis a[hidden] { display: none; } #fremd-hinweis ha-icon { --mdc-icon-size: 20px; }
:host([data-breit])::before { border-radius: 24px 0 0 0 !important; }
/* Tasten im Stil von Zuhause: dunkle Kreise wie das X, ohne Schatten */
#clear-queue mpc-button { --md-sys-elevation-level1: none !important; --md-sys-elevation-level2: none !important; --button-button-height: 40px !important; --button-button-width: 40px !important; --used-button-height: 40px !important; --used-button-width: 40px !important; --button-border-radius: 50% !important; --used-button-background-color: var(--card-background-color) !important; display: block !important; width: 40px !important; height: 40px !important; } #clear-queue mpc-button::part(button) { --button-button-height: 40px !important; --button-button-width: 40px !important; } #clear-queue ha-svg-icon { color: var(--primary-text-color) !important; fill: var(--primary-text-color) !important; --icon-primary-color: var(--primary-text-color) !important; --mdc-icon-size: 20px !important; width: 20px !important; height: 20px !important; }
/* Mehr Platz: Liste beginnt ganz oben, "Warteschlange leeren" steht in der Zeile mit TV und Musik */
:host::before { top: 0 !important; } :host { --blatt-weg: translate3d(0, calc(var(--medien-hoehe, 720px) + 12px), 0) !important; } #container { overflow: visible !important; display: flow-root !important; } mpc-section-header { position: absolute; z-index: 3; top: -55px; left: 0; right: 0; height: 0; } .list.expressive { margin-top: 8px !important; padding-top: 0 !important; height: calc(100% - 68px) !important; } :host(:not([data-fremd])) lit-virtualizer { height: 100% !important; } :host([data-breit]) mpc-section-header { left: auto; right: 64px; width: 40px; }`,
  'mpc-grouped-player-menu': String.raw`
/* Menü der verbundenen Lautsprecher */
.grouped-players-select-item-icon.expressive { width: 24px !important; height: 24px !important; --mdc-icon-size: 24px !important; margin: 0 10px !important; color: var(--primary-text-color) !important; }
.grouped-volume .player-name-icon { margin-top: 0 !important; }
.grouped-players-select-item, .grouped-players-select-item::part(base), .grouped-players-volume-item::part(base) { width: 325px !important; }
.grouped-players-select-item { width: auto !important; }
.grouped-players-select-item-image.expressive { width: 44px !important; height: 44px !important; margin: 0 !important; border-radius: 0 !important; }
.grouped-title { font: 500 15px/20px var(--ha-font-family-body) !important; letter-spacing: -.2px !important; }
.grouped-button-unjoin { --md-sys-elevation-level1: none !important; --md-sys-elevation-level2: none !important; --button-elevation: none !important; --used-button-background-color: transparent !important; }
.divider { margin: 6px 0 !important; } .divider::before { margin: 0 12px !important; }
#grouped-volume, .grouped-players-volume-slider, .grouped-players-volume-slider::part(slider) { --control-slider-background: var(--primary-color) !important; --control-slider-background-opacity: .2 !important; --control-slider-thickness: 28px !important; --control-slider-border-radius: 14px !important; height: 28px !important; width: 100% !important; left: 0 !important; }
.grouped-players-volume-item::part(base) { height: 40px !important; min-height: 0 !important; }`,
  'mpc-collection-playlist-view': String.raw`
/* Detailseite: flacher Kopf mit eckigem Cover, Titel links, Abspielen rechts */
:host { --view-header-height: 120px !important; --view-header-min-height: 120px !important; --header-expanded-menu-icon-size: 48px !important; --header-collapsed-menu-icon-size: 48px !important; --header-expanded-menu-control-size: 48px !important; --header-collapsed-menu-control-size: 48px !important; }
#container, #header, #virtualizer, #browser-view { background: transparent !important; }
#header { align-items: center !important; box-sizing: border-box !important; padding: 0 6px 0 12px !important; gap: 14px !important; }
#collection-image { position: static !important; height: 96px !important; width: 96px !important; flex: none !important; margin: 0 !important; }
#img-header { border-radius: 0 !important; object-fit: cover !important; }
#enqueue { position: absolute !important; right: 6px !important; bottom: auto !important; top: 36px !important; }
#overview { width: auto !important; min-width: 0 !important; height: auto !important; flex: 1 1 0 !important; padding: 0 !important; margin: 0 58px 0 0 !important; justify-items: start !important; text-align: left !important; }
#title { font-family: var(--ha-font-family-body) !important; font-style: normal !important; font-stretch: 100% !important; font-variation-settings: normal !important; text-transform: none !important; font-size: 20px !important; font-weight: 700 !important; line-height: 26px !important; letter-spacing: -.4px !important; text-align: left !important; color: var(--primary-text-color) !important; }
#collection-info { text-align: left !important; font-size: 13px !important; }
#tracks-length, #playlist-duration, #playlist-owner, #collection-artists, #collection-year, #collection-description { font-family: var(--ha-font-family-body) !important; font-style: normal !important; font-stretch: 100% !important; font-variation-settings: normal !important; text-transform: none !important; font-size: 13px !important; font-weight: 400 !important; line-height: 18px !important; margin: 0 !important; padding: 0 !important; text-align: left !important; color: var(--secondary-text-color) !important; }
#tracks-padding { height: 0 !important; }
mpc-menu-button { --button-icon-color: var(--primary-color) !important; --menu-button-background-color: #fff !important; }
/* Tasten im Stil von Zuhause: dunkle Kreise wie das X, ohne Schatten */
#enqueue { --md-sys-elevation-level1: none !important; --md-sys-elevation-level2: none !important; } mpc-menu-button { --menu-button-background-color: var(--card-background-color) !important; } mpc-menu-button::part(menu-svg) { opacity: 0 !important; } #enqueue::after { content: ""; position: absolute; inset: 0; margin: auto; width: 26px; height: 26px; background: var(--primary-text-color); -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M8,5.14V19.14L19,12.14L8,5.14Z'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M8,5.14V19.14L19,12.14L8,5.14Z'/%3E%3C/svg%3E") center / contain no-repeat; pointer-events: none; }
/* Liste endet über der Leiste, lange Namen werden rechts gekürzt */
#tracks { height: calc(var(--medien-hoehe, 720px) - 240px) !important; padding-bottom: 0 !important; } #tracks-container, #container { height: calc(var(--medien-hoehe, 720px) - 120px) !important; } #overview { container-type: inline-size; } #title-text { max-width: 100cqw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }`,
  'mpc-collection-album-view': String.raw`
/* Detailseite: flacher Kopf mit eckigem Cover, Titel links, Abspielen rechts */
:host { --view-header-height: 120px !important; --view-header-min-height: 120px !important; --header-expanded-menu-icon-size: 48px !important; --header-collapsed-menu-icon-size: 48px !important; --header-expanded-menu-control-size: 48px !important; --header-collapsed-menu-control-size: 48px !important; }
#container, #header, #virtualizer, #browser-view { background: transparent !important; }
#header { align-items: center !important; box-sizing: border-box !important; padding: 0 6px 0 12px !important; gap: 14px !important; }
#collection-image { position: static !important; height: 96px !important; width: 96px !important; flex: none !important; margin: 0 !important; }
#img-header { border-radius: 0 !important; object-fit: cover !important; }
#enqueue { position: absolute !important; right: 6px !important; bottom: auto !important; top: 36px !important; }
#overview { width: auto !important; min-width: 0 !important; height: auto !important; flex: 1 1 0 !important; padding: 0 !important; margin: 0 58px 0 0 !important; justify-items: start !important; text-align: left !important; }
#title { font-family: var(--ha-font-family-body) !important; font-style: normal !important; font-stretch: 100% !important; font-variation-settings: normal !important; text-transform: none !important; font-size: 20px !important; font-weight: 700 !important; line-height: 26px !important; letter-spacing: -.4px !important; text-align: left !important; color: var(--primary-text-color) !important; }
#collection-info { text-align: left !important; font-size: 13px !important; }
#tracks-length, #playlist-duration, #playlist-owner, #collection-artists, #collection-year, #collection-description { font-family: var(--ha-font-family-body) !important; font-style: normal !important; font-stretch: 100% !important; font-variation-settings: normal !important; text-transform: none !important; font-size: 13px !important; font-weight: 400 !important; line-height: 18px !important; margin: 0 !important; padding: 0 !important; text-align: left !important; color: var(--secondary-text-color) !important; }
#tracks-padding { height: 0 !important; }
mpc-menu-button { --button-icon-color: var(--primary-color) !important; --menu-button-background-color: #fff !important; }
/* Tasten im Stil von Zuhause: dunkle Kreise wie das X, ohne Schatten */
#enqueue { --md-sys-elevation-level1: none !important; --md-sys-elevation-level2: none !important; } mpc-menu-button { --menu-button-background-color: var(--card-background-color) !important; } mpc-menu-button::part(menu-svg) { opacity: 0 !important; } #enqueue::after { content: ""; position: absolute; inset: 0; margin: auto; width: 26px; height: 26px; background: var(--primary-text-color); -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M8,5.14V19.14L19,12.14L8,5.14Z'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M8,5.14V19.14L19,12.14L8,5.14Z'/%3E%3C/svg%3E") center / contain no-repeat; pointer-events: none; }
/* Liste endet über der Leiste, lange Namen werden rechts gekürzt */
#tracks { height: calc(var(--medien-hoehe, 720px) - 240px) !important; padding-bottom: 0 !important; } #tracks-container, #container { height: calc(var(--medien-hoehe, 720px) - 120px) !important; } #overview { container-type: inline-size; } #title-text { max-width: 100cqw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }`,
  'mpc-collection-artist-view': String.raw`
/* Detailseite: flacher Kopf mit eckigem Cover, Titel links, Abspielen rechts */
:host { --view-header-height: 120px !important; --view-header-min-height: 120px !important; --header-expanded-menu-icon-size: 48px !important; --header-collapsed-menu-icon-size: 48px !important; --header-expanded-menu-control-size: 48px !important; --header-collapsed-menu-control-size: 48px !important; }
#container, #header, #virtualizer, #browser-view { background: transparent !important; }
#header { align-items: center !important; box-sizing: border-box !important; padding: 0 6px 0 12px !important; gap: 14px !important; }
#collection-image { position: static !important; height: 96px !important; width: 96px !important; flex: none !important; margin: 0 !important; }
#img-header { border-radius: 0 !important; object-fit: cover !important; }
#enqueue { position: absolute !important; right: 6px !important; bottom: auto !important; top: 36px !important; }
#overview { width: auto !important; min-width: 0 !important; height: auto !important; flex: 1 1 0 !important; padding: 0 !important; margin: 0 58px 0 0 !important; justify-items: start !important; text-align: left !important; }
#title { font-family: var(--ha-font-family-body) !important; font-style: normal !important; font-stretch: 100% !important; font-variation-settings: normal !important; text-transform: none !important; font-size: 20px !important; font-weight: 700 !important; line-height: 26px !important; letter-spacing: -.4px !important; text-align: left !important; color: var(--primary-text-color) !important; }
#collection-info { text-align: left !important; font-size: 13px !important; }
#tracks-length, #playlist-duration, #playlist-owner, #collection-artists, #collection-year, #collection-description { font-family: var(--ha-font-family-body) !important; font-style: normal !important; font-stretch: 100% !important; font-variation-settings: normal !important; text-transform: none !important; font-size: 13px !important; font-weight: 400 !important; line-height: 18px !important; margin: 0 !important; padding: 0 !important; text-align: left !important; color: var(--secondary-text-color) !important; }
#tracks-padding { height: 0 !important; }
:host([data-beliebt]) #tracks-length::before { content: "Beliebt · "; }
:host([data-sucht]) #tracks-length { font-size: 0 !important; } :host([data-sucht]) #tracks-length::after { content: "Titel werden gesucht …"; font-size: 13px; }
:host([data-leer]) .loading-indicator, :host([data-leer]) #tracks-length { display: none !important; }
:host([data-leer]) #tracks::before { content: "Keine Titel gefunden"; display: block; padding: 32px 16px; text-align: center; font: 400 15px/20px var(--ha-font-family-body); color: var(--secondary-text-color); }
mpc-menu-button { --button-icon-color: var(--primary-color) !important; --menu-button-background-color: #fff !important; }
/* Tasten im Stil von Zuhause: dunkle Kreise wie das X, ohne Schatten */
#enqueue { --md-sys-elevation-level1: none !important; --md-sys-elevation-level2: none !important; } mpc-menu-button { --menu-button-background-color: var(--card-background-color) !important; } mpc-menu-button::part(menu-svg) { opacity: 0 !important; } #enqueue::after { content: ""; position: absolute; inset: 0; margin: auto; width: 26px; height: 26px; background: var(--primary-text-color); -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M8,5.14V19.14L19,12.14L8,5.14Z'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M8,5.14V19.14L19,12.14L8,5.14Z'/%3E%3C/svg%3E") center / contain no-repeat; pointer-events: none; }
/* Liste endet über der Leiste, lange Namen werden rechts gekürzt */
#tracks { height: calc(var(--medien-hoehe, 720px) - 240px) !important; padding-bottom: 0 !important; } #tracks-container, #container { height: calc(var(--medien-hoehe, 720px) - 120px) !important; } #overview { container-type: inline-size; } #title-text { max-width: 100cqw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }`,
  'mpc-collection-podcast-view': String.raw`
/* Detailseite: flacher Kopf mit eckigem Cover, Titel links, Abspielen rechts */
:host { --view-header-height: 120px !important; --view-header-min-height: 120px !important; --header-expanded-menu-icon-size: 48px !important; --header-collapsed-menu-icon-size: 48px !important; --header-expanded-menu-control-size: 48px !important; --header-collapsed-menu-control-size: 48px !important; }
#container, #header, #virtualizer, #browser-view { background: transparent !important; }
#header { align-items: center !important; box-sizing: border-box !important; padding: 0 6px 0 12px !important; gap: 14px !important; }
#collection-image { position: static !important; height: 96px !important; width: 96px !important; flex: none !important; margin: 0 !important; }
#img-header { border-radius: 0 !important; object-fit: cover !important; }
#enqueue { position: absolute !important; right: 6px !important; bottom: auto !important; top: 36px !important; }
#overview { width: auto !important; min-width: 0 !important; height: auto !important; flex: 1 1 0 !important; padding: 0 !important; margin: 0 58px 0 0 !important; justify-items: start !important; text-align: left !important; }
#title { font-family: var(--ha-font-family-body) !important; font-style: normal !important; font-stretch: 100% !important; font-variation-settings: normal !important; text-transform: none !important; font-size: 20px !important; font-weight: 700 !important; line-height: 26px !important; letter-spacing: -.4px !important; text-align: left !important; color: var(--primary-text-color) !important; }
#collection-info { text-align: left !important; font-size: 13px !important; }
#tracks-length, #playlist-duration, #playlist-owner, #collection-artists, #collection-year, #collection-description { font-family: var(--ha-font-family-body) !important; font-style: normal !important; font-stretch: 100% !important; font-variation-settings: normal !important; text-transform: none !important; font-size: 13px !important; font-weight: 400 !important; line-height: 18px !important; margin: 0 !important; padding: 0 !important; text-align: left !important; color: var(--secondary-text-color) !important; }
#tracks-padding { height: 0 !important; }
mpc-menu-button { --button-icon-color: var(--primary-color) !important; --menu-button-background-color: #fff !important; }
#collection-description { display: -webkit-box !important; -webkit-box-orient: vertical !important; -webkit-line-clamp: 2 !important; overflow: hidden !important; }
/* Tasten im Stil von Zuhause: dunkle Kreise wie das X, ohne Schatten */
#enqueue { --md-sys-elevation-level1: none !important; --md-sys-elevation-level2: none !important; } mpc-menu-button { --menu-button-background-color: var(--card-background-color) !important; } mpc-menu-button::part(menu-svg) { opacity: 0 !important; } #enqueue::after { content: ""; position: absolute; inset: 0; margin: auto; width: 26px; height: 26px; background: var(--primary-text-color); -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M8,5.14V19.14L19,12.14L8,5.14Z'/%3E%3C/svg%3E") center / contain no-repeat; mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M8,5.14V19.14L19,12.14L8,5.14Z'/%3E%3C/svg%3E") center / contain no-repeat; pointer-events: none; }
/* Liste endet über der Leiste, lange Namen werden rechts gekürzt */
#tracks { height: calc(var(--medien-hoehe, 720px) - 240px) !important; padding-bottom: 0 !important; } #tracks-container, #container { height: calc(var(--medien-hoehe, 720px) - 120px) !important; } #overview { container-type: inline-size; } #title-text { max-width: 100cqw; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }`,
  'mpc-collection-track-row': String.raw`
/* Zeilen wie in der Warteschlange */
.title.expressive, .title { font-family: var(--ha-font-family-body) !important; font-style: normal !important; font-stretch: 100% !important; font-variation-settings: normal !important; text-transform: none !important; }
.title.track.expressive { font-size: 15px !important; font-weight: 500 !important; line-height: 20px !important; letter-spacing: -.2px !important; }
.title.artist.expressive { font-size: 13px !important; font-weight: 400 !important; line-height: 18px !important; letter-spacing: 0 !important; color: var(--secondary-text-color) !important; }
.title { overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important; max-width: calc(100% - 36px) !important; }
.thumbnail { width: 44px !important; height: 44px !important; border-radius: 0 !important; margin: 0 3px 0 0 !important; }
ha-list-item-button.button.expressive { border-radius: 16px !important; --ha-list-item-border-radius: 16px !important; --mass-player-card-default-border-radius: 16px !important; }
.menu-button { padding-right: 2px !important; }
.divider { display: none !important; }`,
  'mpc-menu-item': String.raw`
.title, .title.expressive { font-family: var(--ha-font-family-body) !important; font-style: normal !important; font-stretch: 100% !important; font-variation-settings: normal !important; text-transform: none !important; font-size: 15px !important; font-weight: 500 !important; line-height: 20px !important; letter-spacing: -.2px !important; }`,
  'mpc-media-browser': String.raw`
/* Dunkle Fläche über die volle Breite und bis zum unteren Rand, ohne helle Streifen */
:host { display: block !important; height: var(--medien-hoehe, 720px) !important; position: relative !important; isolation: isolate !important; } :host::before { content: ""; position: absolute; z-index: -1; top: 49px; left: -18px; right: -18px; bottom: -10px; background: var(--primary-background-color); border-radius: 24px 24px 0 0; pointer-events: none; }
.mass-browser.expressive { background: transparent !important; border-radius: 0 !important; }
/* Übergang vom Player: Fläche und Inhalt fahren gemeinsam vom unteren Rand des Players hoch und wieder hinunter (nur transform und opacity, damit es flüssig bleibt) */
:host { --blatt-weg: translate3d(0, calc(var(--medien-hoehe, 720px) - 37px), 0); }
:host([data-blatt="vor"]) { opacity: 0 !important; pointer-events: none !important; }
:host([data-blatt="unten"])::before, :host([data-blatt="unten"]) .mass-browser, :host([data-blatt="ab"])::before, :host([data-blatt="ab"]) .mass-browser { transform: var(--blatt-weg); will-change: transform; }
:host([data-blatt="auf"])::before, :host([data-blatt="auf"]) .mass-browser { transform: translate3d(0, 0, 0); will-change: transform; transition: transform .46s cubic-bezier(.32, .72, 0, 1); }
:host([data-blatt="ab"])::before, :host([data-blatt="ab"]) .mass-browser { transition: transform .4s cubic-bezier(.32, .72, 0, 1); }
:host([data-blatt="unten"]) mpc-section-header, :host([data-blatt="ab"]) mpc-section-header { opacity: 0; } :host([data-blatt="ab"]) mpc-section-header { transition: opacity .14s linear; } :host([data-blatt="auf"]) mpc-section-header { transition: opacity .2s linear .12s; }
:host([data-blatt="ab"]) { pointer-events: none !important; }
@media (prefers-reduced-motion: reduce) { :host([data-blatt])::before, :host([data-blatt]) .mass-browser { transition: none !important; } }
:host([data-breit])::before { border-radius: 24px 0 0 0 !important; }
/* Tasten im Stil von Zuhause: dunkle Kreise wie das X, ohne Schatten */
#button-back, #button-search, #filter-menu { --md-sys-elevation-level1: none !important; --md-sys-elevation-level2: none !important; --button-button-height: 40px !important; --button-button-width: 40px !important; --used-button-height: 40px !important; --used-button-width: 40px !important; --button-border-radius: 50% !important; --used-button-background-color: var(--card-background-color) !important; --menu-button-background-color: var(--card-background-color) !important; --button-icon-color: var(--primary-text-color) !important; display: block !important; width: 40px !important; height: 40px !important; } .button.min::part(button), #filter-menu { --button-button-height: 40px !important; --button-button-width: 40px !important; } #button-back ha-svg-icon, #button-search ha-svg-icon { color: var(--primary-text-color) !important; fill: var(--primary-text-color) !important; --icon-primary-color: var(--primary-text-color) !important; --mdc-icon-size: 20px !important; width: 20px !important; height: 20px !important; } #filter-menu::part(menu-svg) { color: var(--primary-text-color) !important; fill: var(--primary-text-color) !important; --icon-primary-color: var(--primary-text-color) !important; --mdc-icon-size: 20px !important; width: 20px !important; height: 20px !important; }
/* Reiter statt Filtermenü, gleiche Form wie TV und Musik */
#filter-menu { display: none !important; } :host([data-reiter]) #back-button { display: none !important; }
#reiter { display: none; position: absolute; z-index: 1; top: 63px; left: 0; right: 0; justify-content: center; gap: 8px; } :host([data-reiter]) #reiter { display: flex; }
#reiter button { all: unset; box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: 8px; height: 40px; padding: 0 18px; border-radius: 20px; background: var(--card-background-color); color: var(--primary-text-color); font: 400 15px/20px var(--ha-font-family-body); letter-spacing: -.2px; cursor: pointer; -webkit-tap-highlight-color: transparent; }
#reiter button[aria-selected="true"] { background: var(--primary-color); color: #fff; padding: 0 20px; } #reiter button:not([aria-selected="true"]) span { display: none; } #reiter button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
#reiter ha-svg-icon { --mdc-icon-size: 20px; width: 20px; height: 20px; }
:host([data-blatt="unten"]) #reiter, :host([data-blatt="ab"]) #reiter { transform: var(--blatt-weg); will-change: transform; } :host([data-blatt="auf"]) #reiter { transform: translate3d(0, 0, 0); will-change: transform; transition: transform .46s cubic-bezier(.32, .72, 0, 1); } :host([data-blatt="ab"]) #reiter { transition: transform .4s cubic-bezier(.32, .72, 0, 1); }
@media (prefers-reduced-motion: reduce) { :host([data-blatt]) #reiter { transition: none !important; } }
/* Lange Namen von Unterseiten kürzen statt umbrechen */
#title { display: inline-block; box-sizing: border-box; max-width: calc(100% - 104px); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: top; text-transform: none !important; }
/* Mehr Platz: keine eigene Kopfzeile, Zurück, Reiter und Suche stehen in einer Zeile auf der Fläche */
:host::before { top: 0 !important; } :host { --blatt-weg: translate3d(0, calc(var(--medien-hoehe, 720px) + 12px), 0) !important; } mpc-section-header { display: block; height: 60px; } .mass-browser.expressive { height: calc(100% - 60px) !important; }
#reiter { top: 12px; right: 48px; z-index: 3; justify-content: flex-start; } :host([data-reiter]) #title { display: none; }
/* Suche: Feld wie die übrigen Flächen, darunter Reiter für Titel, Künstler, Alben ... */
#search-media-type-menu { display: none !important; } #search::part(end) { width: calc(100% - 52px) !important; } #search-input { display: block; width: 100% !important; }
#search-input sl-input::part(base) { height: 40px !important; min-height: 40px !important; border: none !important; border-radius: 20px !important; box-shadow: none !important; background: var(--card-background-color) !important; font-family: var(--ha-font-family-body) !important; } #search-input sl-input:focus-within::part(base) { box-shadow: inset 0 0 0 1.5px var(--primary-color) !important; }
#search-input sl-input::part(input) { height: 40px !important; font: 400 16px/20px var(--ha-font-family-body) !important; color: var(--primary-text-color) !important; background: transparent !important; } #search-input sl-input::part(suffix) { margin: 0 4px 0 0 !important; padding: 0 !important; } #search-options { height: 32px !important; align-items: center; }
#search-favorite-button { display: block !important; width: 32px !important; height: 32px !important; border-radius: 50%; background: var(--primary-background-color); } #search-favorite-button[data-an] { background: var(--primary-color); } #search-favorite-button::part(button) { --button-button-width: 32px !important; --button-button-height: 32px !important; width: 32px !important; height: 32px !important; }
.search-library-button.expressive .svg.menu.expressive { --mdc-icon-size: 18px !important; width: 18px !important; height: 18px !important; color: var(--primary-text-color) !important; fill: currentColor !important; } #search-favorite-button[data-an] .svg.menu.expressive { color: #fff !important; }
#sucharten { display: none; position: absolute; z-index: 1; top: 60px; left: -18px; right: -18px; padding: 0 18px; gap: 6px; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; } #sucharten::-webkit-scrollbar { display: none; } :host([data-suche]) #sucharten { display: flex; }
#sucharten button { all: unset; flex: none; box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: 7px; height: 40px; min-width: 43px; padding: 0 10px; border-radius: 20px; background: var(--card-background-color); color: var(--primary-text-color); font: 400 15px/20px var(--ha-font-family-body); letter-spacing: -.2px; cursor: pointer; -webkit-tap-highlight-color: transparent; }
#sucharten button[aria-selected="true"] { background: var(--primary-color); color: #fff; padding: 0 15px; } #sucharten button:not([aria-selected="true"]) span { display: none; } #sucharten button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: -2px; } #sucharten ha-svg-icon { --mdc-icon-size: 20px; width: 20px; height: 20px; }
:host([data-suche]) mpc-section-header { height: 108px; } :host([data-suche]) .mass-browser.expressive { height: calc(100% - 108px) !important; }
:host([data-blatt="unten"]) #sucharten, :host([data-blatt="ab"]) #sucharten { transform: var(--blatt-weg); } :host([data-blatt="auf"]) #sucharten { transform: translate3d(0, 0, 0); transition: transform .46s cubic-bezier(.32, .72, 0, 1); } :host([data-blatt="ab"]) #sucharten { transition: transform .4s cubic-bezier(.32, .72, 0, 1); }`,
};
/* Stil direkt in die Bausteine der Karte geben: gilt so ab dem ersten Bild und auch für jede später geladene Kachel und Zeile */
const alle = window.__musikStil ??= {};
const neu = new Set();
const nachholen = (e) => {
  for (const x of e.querySelectorAll('*')) {
    if (neu.has(x.localName)) {
      const h = x.getRootNode().host; if (h) x.setAttribute('data-in', h.localName);
      const w = x.shadowRoot; const { blatt } = alle[x.localName]; if (w && !w.adoptedStyleSheets.includes(blatt)) w.adoptedStyleSheets = [...w.adoptedStyleSheets, blatt];
    }
    if (x.shadowRoot) nachholen(x.shadowRoot);
  }
};
for (const [name, css] of Object.entries(STILE)) {
  if (alle[name]) { if (alle[name].css !== css) { alle[name].css = css; alle[name].blatt.replaceSync(css); } continue; }
  const blatt = new CSSStyleSheet(); blatt.replaceSync(css); alle[name] = { css, blatt };
  customElements.whenDefined(name).then(() => {
    const K = customElements.get(name); if (!Array.isArray(K.elementStyles)) return;
    K.elementStyles = [...K.elementStyles, blatt];
    const alt = K.prototype.createRenderRoot;
    K.prototype.createRenderRoot = function () { const h = this.getRootNode().host; if (h) this.setAttribute('data-in', h.localName); return alt.call(this); };
    /* Schon gezeichnete Bausteine nachträglich versorgen, alle zusammen in einem Durchlauf */
    if (!neu.size) setTimeout(() => { nachholen(document); neu.clear(); }, 0);
    neu.add(name);
  });
}
/* Cover in passender Größe laden: Die Karte lädt jedes Cover mit 1000 x 1000 Punkten, auch für eine 44 Punkte kleine Zeile. Das kostet Speicher und bremst das Scrollen */
const klein = (u, px) => (typeof u !== 'string' ? u : u
  .replace(/(mzstatic\.com\/image\/thumb\/.+\/)(\d+)x(\d+)(\w*\.\w+)$/, (alles, vorn, b, h, hinten) => (Math.max(b, h) > px ? vorn + px + 'x' + px + hinten : alles))
  .replace(/(i\.scdn\.co\/image\/ab67616d0000)b273/, px <= 300 ? '$11e02' : '$&')
  .replace(/(i\.scdn\.co\/image\/ab6761610000)e5eb/, px <= 300 ? '$15174' : '$&'));
const kleinIn = (t, px) => (Array.isArray(t) ? t.map((x) => kleinIn(x, px)) : t?.strings && t.values ? { ...t, values: t.values.map((x) => kleinIn(x, px)) } : klein(t, px));
customElements.whenDefined('mpc-browser-media-card').then(() => {
  if (window.__musikCover) return; window.__musikCover = true;
  const P = customElements.get('mpc-browser-media-card').prototype;
  for (const [f, px] of [['renderThumbnailFromBackground', 300], ['renderThumbnailFromThumbnail', 600]]) { const alt = P[f]; if (alt) P[f] = function () { return kleinIn(alt.call(this), px); }; }
});
for (const n of ['mpc-queue-media-row', 'mpc-collection-track-row']) customElements.whenDefined(n).then(() => {
  const P = customElements.get(n).prototype; const alt = P.getTrackImage; if (!alt || P.__klein) return; P.__klein = true;
  P.getTrackImage = async function () {
    const x = Object.create(this, { defaultImageURL: { value: undefined, writable: true }, fallbackImageURL: { value: undefined, writable: true } });
    await alt.call(x); if (x.fallbackImageURL !== undefined) this.fallbackImageURL = klein(x.fallbackImageURL, 200); if (x.defaultImageURL !== undefined) this.defaultImageURL = klein(x.defaultImageURL, 200);
  };
});
/* Welchen Lautsprecher der Musik-Player beim Öffnen zeigt: Tipp auf die Cover-Taste, sonst der zuletzt gewählte, wenn er spielt, sonst der gerade spielende, sonst der zuletzt gewählte */
customElements.whenDefined('mass-player-card').then(() => {
  if (window.__musikWahl) return; window.__musikWahl = true;
  const K = customElements.get('mass-player-card');
  const waehle = (karte) => {
    const st = document.querySelector('home-assistant').hass.states; const ids = karte.config.entities.map((e) => e.entity_id);
    const spielt = (e) => ids.includes(e) && st[e]?.state === 'playing';
    const wunsch = window.__musikWunsch; window.__musikWunsch = undefined; const zuletzt = localStorage.getItem('musik-lautsprecher');
    const ziel = ids.includes(wunsch) ? wunsch : spielt(zuletzt) ? zuletzt : ids.find(spielt) ?? zuletzt;
    if (ids.includes(ziel) && karte._controller.activeEntityId !== ziel) karte._controller.activeEntityId = ziel;
  };
  let aktuelle;
  /* Karte bleibt nach dem Schließen kurz bestehen: beim erneuten Öffnen neu wählen */
  window.addEventListener('location-changed', () => { if (location.hash === '#media-popup' && aktuelle?.isConnected) waehle(aktuelle); });
  /* Offenen Reiter nur merken, solange das Popup offen ist: nach der Rückkehr in die App bleibt Musik stehen, neu geöffnet startet wieder TV */
  const reiterVergessen = () => { const k = localStorage.getItem('musik-reiter'); if (k && location.hash !== '#media-popup') { localStorage.removeItem(k); localStorage.removeItem('musik-reiter'); } };
  for (const e of ['location-changed', 'popstate', 'hashchange']) window.addEventListener(e, () => setTimeout(reiterVergessen, 0));
  reiterVergessen();
  const reiterMerken = (karte) => {
    let e = karte; while (e && e.localName !== 'simple-tabs') e = e.assignedSlot ?? e.parentNode ?? e.host;
    if (!e?._getStorageKey) return;
    localStorage.setItem('musik-reiter', e._getStorageKey()); e._saveTabToMemory(e._selectedTabIndex);
  };
  /* Ist die Verbindung kurz weg (Rückkehr in die App), leert die Karte die Warteschlange und lädt sie nicht neu: dann warten und nachholen */
  /* Musik, die direkt aus Spotify, AirPlay usw. kommt: Music Assistant hat dafür keine Warteschlange, die Karte hält den Lautsprecher dann für still. Deshalb ihr den Lautsprecher als aktiv melden und den laufenden Titel als einzigen Eintrag geben */
  const istFremd = (z) => !!z && ['playing', 'paused', 'buffering'].includes(z.state) && z.attributes.app_id !== 'music_assistant' && !!z.attributes.media_title;
  if (!window.__musikFremd) {
    window.__musikFremd = true;
    let P = K.prototype; while (P && !Object.getOwnPropertyDescriptor(P, 'hass')?.set) P = Object.getPrototypeOf(P);
    const D = P && Object.getOwnPropertyDescriptor(P, 'hass'); const merker = new WeakMap();
    const melden = (z) => { if (!merker.has(z)) merker.set(z, { ...z, quellApp: z.attributes.app_id, attributes: { ...z.attributes, app_id: 'music_assistant', media_content_id: z.attributes.media_content_id || z.attributes.media_title, active_queue: 'fremd:' + (z.attributes.group_members?.[0] ?? z.entity_id) } }); return merker.get(z); };
    if (D) Object.defineProperty(P, 'hass', { ...D, set(h) {
      try { const neu = {}; for (const { entity_id: e } of this.config?.entities ?? []) { const echt = h?.states[e]; const z = window.__musikSicht?.(e, echt) ?? echt; if (istFremd(z)) neu[e] = melden(z); else if (z !== echt) neu[e] = z; } if (Object.keys(neu).length) h = { ...h, states: { ...h.states, ...neu } }; } catch (f) { console.warn('Musik-Player: fremde Quelle', f); }
      D.set.call(this, h);
    } });
  }
  const fremd = (z) => !!z?.attributes.active_queue?.startsWith?.('fremd:');
  const fremdSichern = (karte) => {
    const A = karte._controller.ActivePlayer; const weit = A.getPlayerProgress; const lang = A.getPlayerActiveItemDuration;
    A.getPlayerProgress = async function () { const z = this.activeMediaPlayer; if (!fremd(z)) return weit.call(this); const { media_position: p = 0, media_position_updated_at: t, media_duration: l = 1 } = z.attributes; return Math.max(0, Math.min(l, p + (z.state === 'playing' && t ? (Date.now() - new Date(t)) / 1000 : 0))); };
    A.getPlayerActiveItemDuration = async function () { const z = this.activeMediaPlayer; return fremd(z) ? z.attributes.media_duration ?? 1 : lang.call(this); };
  };
  const schlangeSichern = (karte) => {
    const Q = karte._controller.Queue; const holen = Q.getQueue; let warten;
    const verbunden = () => Q.hass?.connected && document.querySelector('home-assistant').hass.connected;
    Q.getQueue = async () => {
      const z = Q.activeMediaPlayer; if (fremd(z)) { const a = z.attributes; Q.queue = [{ queue_item_id: 'fremd', playing: true, media_title: a.media_title, media_artist: a.media_artist ?? '', media_album_name: a.media_album_name ?? '', media_content_id: a.media_content_id, media_image: a.entity_picture ?? '', favorite: false, quelle: a.source ?? '', app: [z.quellApp, a.app_name].join(' ') }]; Q.getCurNextPrQueueItems(); return Q.queue; }
      if (verbunden()) return holen(); clearTimeout(warten); warten = setTimeout(() => { if (karte.isConnected) Q.getQueue(); }, 500); return Q.queue; };
    const nochmal = () => { if (!karte.isConnected) { document.removeEventListener('visibilitychange', nochmal); return; } if (!document.hidden) { Q._fails = 0; setTimeout(() => Q.getQueue(), 300); } };
    document.addEventListener('visibilitychange', nochmal);
  };
  /* Lange Listen zeichnen nur, was beim ersten Messen sichtbar war: während und nach dem Übergang neu messen lassen, sonst bleibt die Liste leer */
  /* Wechsel zwischen Player und den anderen Ansichten: Der Player bleibt gezeichnet, die Ansicht fährt als Blatt darüber und bleibt beim Rückweg bestehen, bis sie unten ist */
  const blattBewegen = (karte) => {
    const player = 'music-player'; const P = K.prototype; let vorher; let geht; let wechsel; let lauf = 0; let faehrtAb = false; let breit = false; let rechts = 'queue';
    const als = (name) => ({ config: karte.config, active_section: name, playerSelected: karte.playerSelected, browserItemSelected: karte.browserItemSelected });
    karte.renderMusicPlayer = () => P.renderMusicPlayer.call(als(player));
    for (const [f, name] of [['renderPlayers', 'players'], ['renderPlayerQueue', 'queue'], ['renderMediaBrowser', 'media-browser']]) karte[f] = () => P[f].call(als((breit && karte.active_section === player ? rechts : karte.active_section) === name || geht === name ? name : ''));
    const feld = (name) => karte.shadowRoot.querySelector('wa-tab-panel[name="' + name + '"]');
    const bild = () => new Promise((r) => { const t = setTimeout(r, 60); requestAnimationFrame(() => { clearTimeout(t); r(); }); });
    const warte = (ms) => new Promise((r) => setTimeout(r, ms));
    /* Solange das Blatt fährt, steht die Liste außerhalb des Bildes: ohne diese Sperre wirft sie alle Zeilen weg und baut sie am Ende neu (rund 0,2 s Ruckeln) */
    const halten = (x, el) => { const v = x[Object.getOwnPropertySymbols(x).find((z) => typeof x[z]?._updateView === 'function')]; if (!v || Object.hasOwn(v, '_updateView')) return; const alt = v._updateView; v._updateView = function () { if (x.childElementCount > 1 && ['unten', 'auf', 'ab'].includes(el.dataset.blatt)) return; return alt.apply(this, arguments); }; };
    const messen = (el) => { const los = (w) => { for (const x of w?.querySelectorAll('*') ?? []) { if (x.localName === 'lit-virtualizer') { halten(x, el); for (const z of [x, x.parentElement]) z?.dispatchEvent(new Event('scroll')); } if (x.shadowRoot && x.localName.startsWith('mpc-') && !/row|card$/.test(x.localName)) los(x.shadowRoot); } }; los(el.shadowRoot); };
    const nachmessen = async (el, nr) => { for (const t of [0, 250, 500, 1200]) { await warte(t); if (nr !== lauf) return; messen(el); } };
    const zeigen = async (von, nach) => {
      const nr = ++lauf; const unten = feld(player)?.firstElementChild;
      if (breit) { faehrtAb = false; for (const x of karte.shadowRoot.querySelectorAll('wa-tab-panel')) { x.removeAttribute('data-bewegt'); x.firstElementChild?.removeAttribute('data-blatt'); } const x = feld(rechts)?.firstElementChild; if (x) nachmessen(x, nr); return; } const f = feld(nach === player ? von : nach); const el = f?.firstElementChild;
      if (nach === player) {
        if (!el || !von) { unten?.removeAttribute('data-blatt'); return; }
        f.setAttribute('data-bewegt', ''); unten?.setAttribute('data-blatt', 'ab'); el.setAttribute('data-blatt', 'auf'); el.getBoundingClientRect(); el.setAttribute('data-blatt', 'ab'); faehrtAb = true;
        await warte(430); if (nr !== lauf) return;
        unten?.removeAttribute('data-blatt'); faehrtAb = false; geht = undefined; karte.requestUpdate(); return;
      }
      if (!el) return;
      /* Nur wenn das Blatt gerade noch hinunterfährt, von dort umkehren, sonst immer von ganz unten starten */
      const umkehren = faehrtAb && el.dataset.blatt === 'ab'; faehrtAb = false;
      if (von === player && !umkehren) {
        el.setAttribute('data-blatt', 'vor'); f.setAttribute('data-bewegt', '');
        const ab = performance.now(); const fertig = () => el.shadowRoot?.querySelector('mpc-queue-media-row, mpc-player-row, [data-leer]') || el.shadowRoot?.querySelector('mpc-sections-view, mpc-collection-view')?.shadowRoot?.childElementCount;
        do { await bild(); if (nr !== lauf) return; messen(el); } while (!fertig() && performance.now() - ab < 200);
        await bild(); if (nr !== lauf) return;
        el.setAttribute('data-blatt', 'unten'); el.getBoundingClientRect(); await bild(); if (nr !== lauf) return;
      }
      if (von === player) { el.setAttribute('data-blatt', 'auf'); unten?.setAttribute('data-blatt', 'auf'); await warte(490); if (nr !== lauf) return; }
      f.removeAttribute('data-bewegt'); el.removeAttribute('data-blatt'); unten?.setAttribute('data-blatt', 'weg'); nachmessen(el, nr);
    };
    karte.addController({
      hostUpdate() {
        const name = karte.active_section; if (!name) return;
        if (breit && name === player) { geht = undefined; queueMicrotask(() => { if (breit && karte.active_section === player) karte.active_section = rechts; }); return; }
        if (name !== player) rechts = name;
        if (name === vorher) return; geht = name === player && !breit ? vorher : undefined; wechsel = [vorher, name]; vorher = name; },
      hostUpdated() {
        for (const x of karte.shadowRoot.querySelectorAll('wa-tab-panel')) x.firstElementChild?.toggleAttribute('data-breit', breit);
        if (!wechsel) return; const w = wechsel; wechsel = undefined; zeigen(...w).catch((f) => console.warn('Musik-Player: Übergang', f)); },
    });
    /* Ab 640 px Breite zwei Spalten */
    karte.style.display = 'block';
    new ResizeObserver(() => {
      const w = karte.offsetWidth; if (!w) return; karte.style.setProperty('--spalte', Math.floor(w / 2 - 18) + 'px'); if (w >= 640 === breit) return;
      breit = !breit; karte.toggleAttribute('data-breit', breit); vorher = undefined; karte.requestUpdate(); karte.updateComplete.then(() => { if (breit) zeigen(); });
    }).observe(karte);
    karte.requestUpdate();
  };
  const einrichten = (karte) => {
    aktuelle = karte;
    try { reiterMerken(karte); } catch (f) { console.warn('Musik-Player: Reiter', f); }
    try {
      const alt = karte.setActivePlayer;
      karte.setActivePlayer = (e, ...rest) => { if (e) localStorage.setItem('musik-lautsprecher', e); return alt(e, ...rest); };
      waehle(karte);
      /* Legt Music Assistant einen Titel neu in der Mediathek ab, ändert sich seine Kennung: dann über Titel und Interpret suchen, sonst fehlen Cover und Markierung */
      const Q = karte._controller.Queue; const markiere = Q.setActiveTrack;
      Q.setActiveTrack = function (liste) {
        const r = markiere.call(this, liste) ?? liste; const at = this.activeMediaPlayer?.attributes;
        if (at?.media_title && !r.some((x) => x.playing)) { const t = r.filter((x) => x.media_title === at.media_title); const x = t.find((y) => y.media_artist === at.media_artist) ?? t[0]; if (x) x.playing = true; }
        return r;
      };
    } catch (f) { console.warn('Musik-Player: Lautsprecherwahl', f); }
    try { fremdSichern(karte); } catch (f) { console.warn('Musik-Player: fremde Quelle', f); }
    try { schlangeSichern(karte); } catch (f) { console.warn('Musik-Player: Warteschlange', f); }
    try { blattBewegen(karte); } catch (f) { console.warn('Musik-Player: Übergang', f); }
  };
  const alt = K.prototype.createRenderRoot;
  K.prototype.createRenderRoot = function () { const w = alt.call(this); einrichten(this); return w; };
  const suchen = (e) => { for (const x of e.querySelectorAll('*')) { if (x.localName === 'mass-player-card' && x.shadowRoot) einrichten(x); if (x.shadowRoot) suchen(x.shadowRoot); } };
  suchen(document);
});
/* Künstler: Music Assistant liefert über die Karte eine leere Titelliste, die Karte lädt dann endlos. Stattdessen sofort die Titel aus der eigenen Mediathek zeigen (meistgespielte zuerst) und die beliebtesten Titel der Anbieter anhängen, sobald sie da sind (beim ersten Mal bis zu einer Minute) */
customElements.whenDefined('mpc-collection-artist-view').then(() => {
  if (window.__musikKuenstler) return; window.__musikKuenstler = true;
  const P = customElements.get('mpc-collection-artist-view').prototype; const alt = P.getTracks;
  const dienst = async (hass, domain, service, service_data) => (await hass.callWS({ type: 'call_service', domain, service, service_data, return_response: true })).response;
  const klein = (x) => (x ?? '').toLowerCase();
  const laden = async (el, holen, uri, wer) => {
    const gleich = () => el.collectionData?.media_content_id === uri; const zeige = (n, an) => { if (gleich()) el.toggleAttribute(n, an); };
    for (const n of ['data-leer', 'data-beliebt', 'data-sucht']) zeige(n, false);
    let r; try { r = await holen(uri, wer); } catch (f) { console.warn('Musik-Player: Künstler', f); }
    if (r?.response?.tracks?.length) return r;
    const { media_title: name, media_image: bild } = el.collectionData; const hass = el.hass;
    const { entries } = await hass.callWS({ type: 'mass_queue/get_info', entity_id: wer });
    const vonIhm = (t) => t.artists?.some((x) => x.uri === uri || klein(x.name) === klein(name));
    const umbauen = (liste) => {
      const cover = {}; for (const t of liste) if (t.image?.startsWith('https:') && t.album) cover[t.album.name] ??= t.image;
      const da = new Set();
      return liste.filter((t) => vonIhm(t) && !da.has(klein(t.name)) && da.add(klein(t.name))).map((t) => ({ media_title: t.name, media_content_id: t.uri, duration: 0, media_image: t.image?.startsWith('https:') ? t.image : cover[t.album?.name] ?? bild ?? '', favorite: !!t.favorite, media_album_name: t.album?.name ?? '', media_artist: t.artists.map((x) => x.name).join(', ') }));
    };
    const nichtLeer = (l) => { if (!l?.length) throw new Error('leer'); return l; };
    const beliebt = dienst(hass, 'mass_queue', 'get_artist_top_tracks', { uri, config_entry_id: entries.mass_queue }).then((x) => nichtLeer(x.tracks));
    beliebt.catch(() => {});
    let eigene = [];
    try { eigene = umbauen((await dienst(hass, 'music_assistant', 'get_library', { config_entry_id: entries.music_assistant, media_type: 'track', search: name, limit: 500, order_by: 'play_count_desc' })).items); } catch (f) { console.warn('Musik-Player: Mediathek', f); }
    if (!eigene.length) {
      zeige('data-sucht', true);
      const suche = dienst(hass, 'music_assistant', 'search', { config_entry_id: entries.music_assistant, name, media_type: ['track'], limit: 50 }).then((x) => nichtLeer(umbauen(x.tracks)));
      try { eigene = await Promise.any([suche, beliebt.then((l) => { zeige('data-beliebt', true); return l; })]); } catch { zeige('data-leer', true); }
      zeige('data-sucht', false);
    }
    if (eigene.length) beliebt.then((l) => {
      if (!gleich() || !el.tracks?.length) return; const da = new Set(el.tracks.map((t) => klein(t.media_title))); const mehr = l.filter((t) => !da.has(klein(t.media_title)));
      if (mehr.length) el.tracks = [...el.tracks, ...mehr];
    }).catch(() => {});
    return { response: { tracks: eigene } };
  };
  P.getTracks = function () {
    try {
      if (this.hass && this.collectionData && this.activePlayer) {
        const A = this.browserActions; const uri = this.collectionData.media_content_id;
        if (this.__uri !== uri) { this.__uri = uri; this.tracks = undefined; }
        if (!A.__ersatz) { A.__ersatz = true; const holen = A.actionGetArtistTracks.bind(A);
          A.actionGetArtistTracks = async (u, w) => { try { const r = await laden(this, holen, u, w); return this.collectionData?.media_content_id === u ? r : new Promise(() => {}); } catch (f) { console.warn('Musik-Player: Künstler', f); this.setAttribute('data-leer', ''); return { response: { tracks: [] } }; } }; }
      }
    } catch (f) { console.warn('Musik-Player: Künstler', f); }
    return alt.call(this);
  };
});
/* Suche: Music Assistant wartet bis zu 8 Sekunden auf langsame Dienste. Deshalb zuerst die Treffer aus der eigenen Mediathek zeigen und die Online-Treffer unten anhängen, sobald sie da sind */
customElements.whenDefined('mpc-media-browser').then(() => {
  if (window.__musikSuche) return; window.__musikSuche = true;
  const P = customElements.get('mpc-media-browser').prototype; const alt = P.updated;
  const inSuche = (el) => ['search', 'search-collection'].includes(el.activeSection);
  const stand = (el) => JSON.stringify([el.activeEntityConfig?.entity_id, el.searchTerm, el.searchMediaType, el.searchLibrary]);
  const titel = (k) => [k.title, k.data.media_artist].join('|').toLowerCase();
  const melden = (el, was) => { el.__hinweis = was; for (const n of ['sucht', 'leer']) el.cardsElement?.toggleAttribute('data-' + n, was === n); };
  const suchen = async (el, online) => {
    const { browserController: B, searchTerm: text, searchMediaType: typ, searchLibrary: nurEigene } = el;
    if (!B || text.length < 3) return;
    const key = stand(el); const S = el.__suche?.key === key ? el.__suche : (el.__suche = { key });
    const gilt = () => el.__suche === S && stand(el) === key && inSuche(el);
    const holen = (nur) => B.search(el.activeEntityConfig.entity_id, text, typ, nur, 20);
    S.eigene ??= holen(true).catch((f) => { console.warn('Musik-Player: Suche', f); return []; });
    if (online && !nurEigene) S.online ??= holen(false).catch((f) => { console.warn('Musik-Player: Suche', f); return []; });
    const eigene = await S.eigene; if (!gilt()) return;
    el.activeCards = eigene; el.searchLoading = !nurEigene && !eigene.length; melden(el, nurEigene ? (eigene.length ? '' : 'leer') : 'sucht');
    if (nurEigene) { S.eigene = undefined; return; }
    if (!S.online) return;
    const alle = await S.online; S.eigene = S.online = undefined; if (!gilt()) return;
    const ids = new Set(eigene.map((k) => k.data.media_content_id)); const namen = new Set(['track', 'album', 'artist'].includes(typ) ? eigene.map(titel) : []);
    const liste = [...eigene, ...alle.filter((k) => !ids.has(k.data.media_content_id) && !namen.has(titel(k)))];
    el.activeCards = liste; el.searchLoading = false; melden(el, liste.length ? '' : 'leer');
  };
  P.searchMedia = function () { return suchen(this, true); };
  P.updated = function (...w) {
    alt?.apply(this, w);
    if (!this.__eingabe) { this.__eingabe = true; const tippen = this.onSearchInput; let uhr;
      this.onSearchInput = (e) => {
        /* Feld geleert: alte Treffer nicht stehen lassen */
        if (e.target.value.trim().length < 3) { clearTimeout(uhr); clearTimeout(this._searchTimeout); this.searchTerm = ''; this.searchLoading = false; if (this.activeSection === 'search') this.activeCards = []; return; }
        tippen(e); clearTimeout(uhr); uhr = setTimeout(() => suchen(this, false), 300); }; }
    if (!inSuche(this) || !this.searchTerm) { if (this.searchLoading) this.searchLoading = false; this.__hinweis = ''; }
    melden(this, this.__hinweis);
  };
});
/* Kachel "Sender" (media_browser.sections der Karte) auch auf der Startseite der Mediathek zeigen und um die Sender ergänzen, die Apple Music gerade empfiehlt */
customElements.whenDefined('mpc-media-browser').then(() => {
  if (window.__musikSender) return; window.__musikSender = true;
  const P = customElements.get('mpc-media-browser').prototype; const alt = P.updated;
  const einbauen = (el) => {
    const s = el.config?.sections?.find((x) => x.name === 'Sender'); const { recents, recommendations, favorites } = el.cards ?? {}; if (!s || !recents?.main?.length) return;
    const key = 'custom-' + s.name; const da = new Set();
    const neu = Object.values(recommendations ?? {}).flat().filter((k) => k.data?.media_content_type === 'radio' && !da.has(k.title) && da.add(k.title));
    const fest = s.items.map((i) => neu.find((k) => k.title === i.name) ?? { title: i.name, thumbnail: i.image, fallback: i.image, data: { type: 'service', media_content_id: i.media_content_id, media_content_type: i.media_content_type } });
    const liste = [...fest, ...neu.filter((k) => !fest.includes(k))].map((k) => ({ ...k, title: k.title.replace(' und ähnliche Künstler:innen', '') }));
    const ids = (l) => (l ?? []).map((k) => k.data.media_content_id).join(); const anders = ids(recents[key]) !== ids(liste); if (anders) recents[key] = liste;
    if (favorites?.[key] && ids(favorites[key]) !== ids(liste)) favorites[key] = liste;
    const fehlt = !recents.main.some((k) => k.data.section === key); if (fehlt) recents.main.unshift({ title: s.name, thumbnail: s.image, fallback: s.image, data: { type: 'section', subtype: 'recents', section: key } });
    if (el.activeSection === 'recents' && ((fehlt && el.activeSubSection === 'main') || (anders && el.activeSubSection === key))) el.setActiveCards();
  };
  P.updated = function (...w) { alt?.apply(this, w); try { einbauen(this); } catch (f) { console.warn('Musik-Player: Sender', f); } };
});
/* Lautsprecher koppeln: Beim Umbau einer Gruppe meldet Music Assistant mehrere Sekunden lang wechselnde Zwischenstände (Gruppe weg, halb da, wieder weg). Die Karte zeigt deshalb sofort das Ziel und bleibt dabei, bis der echte Zustand dazu passt. Am getippten Lautsprecher dreht sich so lange ein Ladezeichen. Mehrere Tipps laufen nacheinander */
customElements.whenDefined('mpc-player-row').then(() => {
  if (window.__musikKoppeln) return; window.__musikKoppeln = true;
  const P = customElements.get('mpc-player-row').prototype; const alt = P.render; const warte = (ms) => new Promise((r) => setTimeout(r, ms)); let kette = Promise.resolve(); let offen = 0;
  const ha = () => document.querySelector('home-assistant').hass; const zst = (id) => ha().states[id];
  /* soll: Lautsprecher -> Gruppe, die er am Ende haben soll. sicht(): Zustand, wie ihn die Karte bis dahin sieht */
  const soll = new Map();
  const sicht = window.__musikSicht = (id, z) => {
    const s = soll.get(id); if (!s || !z) return z; const { volume_level, is_volume_muted } = z.attributes;
    return { ...z, state: s.basis?.state ?? z.state, attributes: { ...(s.basis ?? z).attributes, volume_level, is_volume_muted, group_members: s.gruppe } };
  };
  const mitglieder = (z, id) => { const g = z?.attributes.group_members ?? []; return g.length > 1 && g.includes(id) ? g : []; };
  const glieder = (id) => mitglieder(zst(id), id); const gezeigt = window.__musikGruppe = (id) => mitglieder(sicht(id, zst(id)), id);
  const spielt = (z) => ['playing', 'paused', 'buffering'].includes(z?.state) && z.attributes.app_id === 'music_assistant';
  /* Auch der führende und der gerade gewählte Lautsprecher bekommen den Haken. Ausnahme: Führt er Musik, die direkt aus einer anderen App kommt, würde Music Assistant alle anhalten */
  const loesbar = (id) => { const g = gezeigt(id); const z = zst(id); return g.length > 1 && !(g[0] === id && z.state === 'playing' && z.attributes.app_id !== 'music_assistant'); };
  const tasten = P.renderActionButtons;
  P.renderActionButtons = function () {
    if (!soll.size) this.__kann = !!this.canGroup; const kann = soll.size ? !this.selected : this.__kann;
    const da = !!this.joined && loesbar(this.player_entity?.entity_id); this.toggleAttribute('data-knopf', da || (!this.selected && kann));
    return tasten.call(da || soll.size ? Object.create(this, { selected: { value: da ? false : this.selected }, canGroup: { value: da || kann } }) : this);
  };
  const setzen = (ids, gruppe, basis) => { for (const id of ids) soll.set(id, { gruppe: gruppe.length > 1 ? gruppe : [], basis: basis?.(id) }); };
  const zeigen = (karte) => { if (karte?.isConnected) karte.hass = ha(); };
  const stimmt = () => [...soll].every(([id, { gruppe }]) => { const g = glieder(id); return g.length === gruppe.length && gruppe.every((x) => g.includes(x)); });
  const loesen = async (id, rest, lief) => {
    if (glieder(id).length) await ha().callService('media_player', 'unjoin', { entity_id: [id] });
    /* Zwischenstände abwarten: gelöst ist er erst, wenn er eine halbe Sekunde lang nicht mehr dabei ist */
    const dabei = () => glieder(id).some((x) => rest.includes(x)); for (let i = 0, ruhe = 0; i < 80 && ruhe < 5; i++) { ruhe = dabei() ? 0 : ruhe + 1; await warte(100); }
    if (rest.length < 2 || dabei()) return;
    const zusammen = () => rest.every((x) => glieder(rest[0]).includes(x)); const einzeln = () => rest.every((x) => !glieder(x).length);
    /* Läuft Musik, baut Music Assistant die übrige Gruppe selbst neu auf. Läuft nichts, löst es sie ganz auf: dann hier wieder verbinden, sobald alle einzeln gemeldet sind */
    for (let i = 0, ruhe = 0; i < (lief ? 100 : 30) && !zusammen() && ruhe < (lief ? 50 : 6); i++) { ruhe = einzeln() ? ruhe + 1 : 0; await warte(100); }
    if (!zusammen()) await ha().callService('media_player', 'join', { entity_id: rest[0], group_members: rest.slice(1) });
  };
  P.render = function () {
    if (!this.__koppeln) {
      this.__koppeln = true;
      this.onJoinPressed = (e) => {
        e.stopPropagation(); const id = this.player_entity?.entity_id; const liste = this.getRootNode().host; const karte = liste?.getRootNode().host; const steuer = liste?.controller; if (!id || !steuer || this.hasAttribute('data-wartet')) return;
        const dazu = !this.joined; const aktiv = steuer.activeEntityId; const vorher = gezeigt(id); const rest = vorher.filter((x) => x !== id); const lief = spielt(sicht(id, zst(id)));
        const halten = (z) => (x) => ({ state: z.state, attributes: { ...z.attributes, friendly_name: zst(x)?.attributes.friendly_name } });
        this.setAttribute('data-wartet', '');
        if (rest.length) setzen(rest, rest, lief ? (x) => halten(sicht(x, zst(x)))(x) : undefined);
        if (dazu) { const g = [...new Set([...(gezeigt(aktiv).length ? gezeigt(aktiv) : [aktiv]), id])]; const z = sicht(aktiv, zst(aktiv)); setzen(g, g, spielt(z) ? halten(z) : undefined); }
        else { setzen([id], []); if (aktiv === id && rest.length) steuer.activeEntityId = rest[0]; }
        zeigen(karte); offen++;
        kette = kette.then(async () => {
          try {
            await Promise.race([warte(20000), dazu ? ha().callService('media_player', 'join', { entity_id: glieder(aktiv)[0] ?? aktiv, group_members: [id] }) : loesen(id, rest, lief)]);
          } catch (f) { console.warn('Musik-Player: Koppeln', f); }
          offen--;
          /* Erst wieder den echten Zustand zeigen, wenn er 0,8 s lang zum Ziel passt (höchstens 8 s, dann zeigt die Karte, was wirklich ist) */
          for (let i = 0, ruhe = 0; !offen && i < 80 && ruhe < 8; i++) { ruhe = stimmt() ? ruhe + 1 : 0; await warte(100); }
          if (!offen) {
            const a = steuer.activeEntityId; const fuehrt = glieder(a)[0]; if (fuehrt && fuehrt !== a) steuer.activeEntityId = fuehrt;
            await steuer.ActivePlayer?.setCanGroupWith?.(); if (!steuer.ActivePlayer?.canGroupWith?.length) { await warte(1000); await steuer.ActivePlayer?.setCanGroupWith?.(); } if (!offen) { soll.clear(); zeigen(karte); liste.requestUpdate('regler', true); }
          }
          this.removeAttribute('data-wartet');
        });
      };
    }
    const frei = soll.has(this.player_entity?.entity_id) && !this.joined; this.toggleAttribute('data-frei', frei);
    this.toggleAttribute('data-verbunden', !!this.joined); return alt.call(this);
  };
});
/* Lautstärke in der Lautsprecherliste: Regler je verbundenem Lautsprecher und "Alle zusammen" statt des Menüs im Player */
Promise.all(['mpc-player-row', 'mpc-players-card', 'mpc-grouped-player-menu', 'ha-control-slider'].map((n) => customElements.whenDefined(n))).then(() => {
  if (window.__musikRegler) return; window.__musikRegler = true;
  const hass = () => document.querySelector('home-assistant').hass;
  const dienst = (d, s, daten) => hass().callService(d, s, daten).catch((f) => console.warn('Musik-Player: Lautstärke', f));
  const gruppe = (id) => window.__musikGruppe?.(id) ?? [];
  /* Nach dem Loslassen bleibt der eigene Wert stehen, bis der Lautsprecher ihn meldet (höchstens 4 s), sonst springt der Regler zurück */
  const regler = (id, name, setzen) => {
    const el = document.createElement('div'); el.id = id; const s = document.createElement('ha-control-slider'); const wert = document.createElement('span'); wert.className = 'wert';
    Object.assign(s, { min: 0, max: 100, step: 1, unit: '%', label: name }); let ziel; let zieht = false; let uhr; let echt = 0;
    const text = (v, stumm) => { wert.textContent = stumm ? 'Stumm' : Math.round(v) + ' %'; };
    s.addEventListener('slider-moved', (e) => { e.stopPropagation(); const v = e.detail.value; zieht = v !== undefined; if (zieht) text(v); });
    s.addEventListener('value-changed', (e) => { e.stopPropagation(); zieht = false; const v = e.detail.value; if (v === undefined) return; ziel = v; s.value = v; text(v); clearTimeout(uhr); uhr = setTimeout(() => { ziel = undefined; el.zeigen(echt); }, 4000); setzen(v); });
    el.addEventListener('click', (e) => e.stopPropagation());
    el.append(s, wert);
    el.zeigen = (v, stumm) => { echt = v; if (zieht) return; if (ziel !== undefined) { if (Math.abs(v - ziel) > 1.5) return; ziel = undefined; clearTimeout(uhr); } s.value = Math.round(v); text(v, stumm); };
    return el;
  };
  const Z = customElements.get('mpc-player-row').prototype; const altZ = Z.updated;
  Z.updated = function (...w) {
    altZ?.apply(this, w);
    const id = this.player_entity?.entity_id; const g = id ? gruppe(id) : []; const an = !!this.joined && g.length > 1;
    this.toggleAttribute('data-regler', an); this.toggleAttribute('data-gewaehlt', !!this.selected); this.toggleAttribute('data-fuehrt', an && g[0] === id);
    let el = this.shadowRoot.querySelector('#regler');
    if (!an) { el?.remove(); return; }
    const zustand = () => { const k = this.getRootNode().host?.config?.entities?.find((e) => e.entity_id === id); return hass().states[k?.volume_entity_id] ?? hass().states[id]; };
    if (!el) { el = regler('regler', 'Lautstärke ' + (this.playerName ?? ''), (v) => { const z = zustand(); if (z.attributes.is_volume_muted) dienst('media_player', 'volume_mute', { entity_id: z.entity_id, is_volume_muted: false }); dienst('media_player', 'volume_set', { entity_id: z.entity_id, volume_level: v / 100 }); }); this.shadowRoot.append(el); }
    const a = zustand()?.attributes ?? {}; el.zeigen((a.volume_level ?? 0) * 100, a.is_volume_muted);
  };
  const L = customElements.get('mpc-players-card').prototype; const altL = L.updated;
  L.updated = function (...w) {
    altL?.apply(this, w);
    const liste = this.shadowRoot?.querySelector('.list'); const g = gruppe(this.activePlayerEntity?.entity_id); let el = liste?.querySelector(':scope > #gruppe');
    if (!liste || !g.length) { el?.remove(); return; }
    if (!el) {
      el = regler('gruppe', 'Lautstärke alle zusammen', (v) => { const p = this.controller?.ActivePlayer; p?.setActiveGroupVolume(v)?.catch?.((f) => console.warn('Musik-Player: Lautstärke', f)); });
      const kopf = document.createElement('div'); kopf.className = 'kopf'; kopf.innerHTML = '<span class="kreis"><ha-icon icon="mdi:volume-high"></ha-icon></span><span class="name">Alle zusammen<small></small></span>'; el.prepend(kopf); liste.prepend(el);
    }
    const n = g.length + ' Lautsprecher'; const k = el.querySelector('small'); if (k.textContent !== n) k.textContent = n;
    const v = g.map((id) => hass().states[id]?.attributes.volume_level).filter((x) => x !== undefined && x !== null); el.zeigen(v.length ? v.reduce((a, b) => a + b, 0) / v.length * 100 : 0);
  };
  /* Das Symbol oben rechts im Player öffnet die Lautsprecherliste statt des alten Menüs */
  const M = customElements.get('mpc-grouped-player-menu').prototype; const altM = M.updated;
  M.updated = function (...w) {
    altM?.apply(this, w); if (this.__zurListe) return; this.__zurListe = true;
    for (const n of ['pointerdown', 'pointerup', 'click']) this.addEventListener(n, (e) => {
      e.stopPropagation(); e.preventDefault(); if (n !== 'click') return;
      let k = this; while (k && k.localName !== 'mass-player-card') k = k.getRootNode().host; [...(k?.shadowRoot.querySelector('mpc-navbar-expressive')?.shadowRoot.querySelectorAll('a.player-tabs') ?? [])].at(-1)?.click();
    }, true);
  };
  const neu = (w) => { for (const x of w.querySelectorAll('*')) { if (/^mpc-(player-row|players-card|grouped-player-menu)$/.test(x.localName)) x.requestUpdate('regler', true); if (x.shadowRoot) neu(x.shadowRoot); } }; neu(document);
});
/* Ruhiges Öffnen: Fortschrittsbalken, Tasten und Leiste der Karte laden ihr Grundgerüst (beercss) bei jedem Öffnen aus dem Internet nach und springen, sobald es da ist. Hier liegt es schon vor dem ersten Bild bereit */
(() => {
  if (window.__musikRuhe) return; window.__musikRuhe = true;
  const url = 'https://cdn.jsdelivr.net/npm/beercss@4.0.20/dist/cdn/beer.min.css'; const fach = 'musik-beercss-4.0.20'; const blatt = new CSSStyleSheet();
  let text; try { text = localStorage.getItem(fach); } catch (f) { /* ohne Speicher wird jedes Mal geladen */ }
  if (text) blatt.replaceSync(text); else fetch(url).then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); }).then((t) => { blatt.replaceSync(t); try { localStorage.setItem(fach, t); } catch (f) { /* kein Platz */ } }).catch((f) => console.warn('Musik-Player: Grundgerüst', f));
  const dazu = (w) => { if (w?.adoptedStyleSheets && !w.adoptedStyleSheets.includes(blatt)) w.adoptedStyleSheets = [blatt, ...w.adoptedStyleSheets]; return w; };
  const suchen = (e, n) => { for (const x of e.querySelectorAll('*')) { if (x.localName === n) dazu(x.shadowRoot); if (x.shadowRoot) suchen(x.shadowRoot, n); } };
  for (const n of ['mpc-progress-bar', 'mpc-player-controls-expressive', 'mpc-navbar-expressive', 'mpc-browser-cards']) customElements.whenDefined(n).then(() => {
    const P = customElements.get(n).prototype; const alt = P.createRenderRoot;
    P.createRenderRoot = function () { return dazu(alt.call(this)); }; suchen(document, n);
  });
  /* Cover: Sobald die übrigen Cover nachgeladen sind, springt das Karussell auf sein erstes Bild und erst danach zurück zum laufenden Titel. Hier beginnt es gleich beim laufenden Titel */
  customElements.whenDefined('mpc-player-artwork').then(() => {
    const P = customElements.get('mpc-player-artwork').prototype; const altU = P.updated;
    P.updated = function (...w) {
      altU?.apply(this, w); const k = this.carouselElement; if (!k?.initializeSlides || k.__ruhe) return; k.__ruhe = true; const alt = k.initializeSlides;
      k.initializeSlides = (...x) => { const i = [...this.carouselItems ?? []].findIndex((s) => s.id === 'active-slide'); if (i >= 0 && !this._touchActive) k.activeSlide = i; return alt.apply(k, x); };
    };
  });
})();
/* Filter der Mediathek: Reiter über den Covern wie TV und Musik statt des Menüs. In Unterseiten steht oben deren Name statt "Recents" */
customElements.whenDefined('mpc-media-browser').then(() => {
  if (window.__musikReiter) return; window.__musikReiter = true;
  const P = customElements.get('mpc-media-browser').prototype; const alt = P.updated; const titel = P.renderTitle;
  const NAMEN = { favorites: 'Favoriten', recents: 'Zuletzt', recommendations: 'Empfehlungen' }; const ARTEN = { album: 'Album', artist: 'Künstler', playlist: 'Playlist', podcast: 'Podcast' };
  P.renderTitle = function () {
    const r = titel.call(this); const { activeSection: s, activeSubSection: u } = this; if (!r?.values?.length) return r;
    const name = u === 'main' ? (NAMEN[s] ? 'Mediathek' : undefined) : u === 'collection' ? ARTEN[this.activeCollectionData?.type] : this.cards?.[s]?.main?.find((k) => k.data?.section === u)?.title;
    return name ? { ...r, values: [name] } : r;
  };
  const zeigen = (el) => {
    /* Feste Liste statt der Einträge des Menüs: Beim Wechsel des Lautsprechers lädt die Karte alles neu, das Menü ist dann kurz leer und die Reiter wären weg */
    const liste = [['favorites', 'HEART'], ['recents', 'RECENTS'], ['recommendations', 'SUGGESTIONS']].filter(([o]) => el.config?.[o]?.enabled !== false).map(([option, i]) => ({ option, icon: el.Icons?.[i], title: NAMEN[option] })); const an = el.activeSubSection === 'main' && !!NAMEN[el.activeSection] && liste.length > 1;
    el.toggleAttribute('data-reiter', an); el.cardsElement?.toggleAttribute('data-reiter', an); if (!an) return;
    let leiste = el.shadowRoot.querySelector('#reiter');
    if (!leiste) { leiste = document.createElement('div'); leiste.id = 'reiter'; leiste.setAttribute('role', 'tablist'); el.shadowRoot.append(leiste); }
    const key = liste.map((i) => i.option).join();
    if (leiste.dataset.key !== key) {
      leiste.dataset.key = key;
      leiste.replaceChildren(...liste.map((i) => {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.wert = i.option; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', i.title);
        const s = document.createElement('ha-svg-icon'); s.path = i.icon; const t = document.createElement('span'); t.textContent = NAMEN[i.option] ?? i.title; b.append(s, t);
        /* "Zurück" wirkt schon beim Loslassen, der Klick danach trifft am Touchscreen den Reiter, der dort gerade erschienen ist: nur Tipps zählen, die auch auf dem Reiter begonnen haben */
        b.addEventListener('pointerdown', () => { b.__getippt = true; });
        b.addEventListener('click', (e) => { const echt = b.__getippt || !e.detail; for (const x of leiste.children) x.__getippt = false; if (!echt || el.activeSection === i.option) return; el.onFilterType({ detail: { option: i.option } }); el.scrollCardsToTop(); el.requestUpdate('reiter', true); });
        return b;
      }));
    }
    for (const b of leiste.children) b.setAttribute('aria-selected', String(b.dataset.wert === el.activeSection));
  };
  /* Suche: wonach gesucht wird, steht als Reiter unter dem Suchfeld statt im Menü, im Feld bleibt nur "eigene Mediathek" */
  const SUCHARTEN = { track: 'Titel', artist: 'Künstler', album: 'Alben', playlist: 'Playlists', radio: 'Radio', podcast: 'Podcasts', audiobook: 'Hörbücher' };
  const EIGENE = 'M20,2H8A2,2 0 0,0 6,4V16A2,2 0 0,0 8,18H20A2,2 0 0,0 22,16V4A2,2 0 0,0 20,2M18,7H15V12.5A2.5,2.5 0 0,1 12.5,15A2.5,2.5 0 0,1 10,12.5A2.5,2.5 0 0,1 12.5,10C13.07,10 13.58,10.19 14,10.5V5H18M4,6H2V20A2,2 0 0,0 4,22H18V20H4';
  const suche = (el) => {
    const an = el.activeSection === 'search'; el.toggleAttribute('data-suche', an); el.cardsElement?.toggleAttribute('data-suche', an);
    const feld = el.shadowRoot.querySelector('#search-input sl-input'); const text = el.searchLibrary ? 'Mediathek durchsuchen' : 'Suchen'; if (feld && feld.placeholder !== text) feld.placeholder = text;
    const eigene = el.shadowRoot.querySelector('#search-favorite-button');
    if (eigene) { if (!eigene.__hoert) { eigene.__hoert = true; eigene.addEventListener('pointerup', () => setTimeout(() => el.requestUpdate('reiter', true), 0)); } eigene.toggleAttribute('data-an', !!el.searchLibrary); eigene.title = el.searchLibrary ? 'Nur eigene Mediathek' : 'Überall suchen'; const i = eigene.querySelector('ha-svg-icon'); if (i && i.path !== EIGENE) i.path = EIGENE; }
    if (!an) return;
    const arten = el.shadowRoot.querySelector('#search-media-type-menu')?.items ?? []; let leiste = el.shadowRoot.querySelector('#sucharten');
    if (!leiste && arten.length) {
      leiste = document.createElement('div'); leiste.id = 'sucharten'; leiste.setAttribute('role', 'tablist'); el.shadowRoot.append(leiste);
      leiste.append(...Object.keys(SUCHARTEN).map((o) => arten.find((a) => a.option === o)).filter(Boolean).map((a) => {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.wert = a.option; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', SUCHARTEN[a.option]);
        const s = document.createElement('ha-svg-icon'); s.path = a.icon; const t = document.createElement('span'); t.textContent = SUCHARTEN[a.option]; b.append(s, t);
        b.addEventListener('click', () => { if (el.searchMediaType === a.option) return; el.onSearchMediaTypeSelect({ detail: { option: a.option } }); el.scrollCardsToTop(); el.requestUpdate('reiter', true); });
        return b;
      }));
    }
    for (const b of leiste?.children ?? []) { const w = String(b.dataset.wert === el.searchMediaType); if (b.getAttribute('aria-selected') === w) continue; b.setAttribute('aria-selected', w); if (w === 'true') { const z = b.offsetLeft - (leiste.clientWidth - b.offsetWidth) / 2; leiste.scrollTo({ left: z, behavior: 'smooth' }); } }
  };
  P.updated = function (...w) { alt?.apply(this, w); try { zeigen(this); suche(this); } catch (f) { console.warn('Musik-Player: Reiter', f); } };
});
/* Titelzeilen: die Karte fragt das Cover manchmal zu früh ab und zeigt dann dauerhaft eine Note, deshalb nachholen */
customElements.whenDefined('mpc-collection-track-row').then(() => {
  if (window.__musikZeilen) return; window.__musikZeilen = true;
  const P = customElements.get('mpc-collection-track-row').prototype; const alt = P.updated;
  P.updated = function (...w) {
    alt?.apply(this, w);
    if (this.defaultImageURL || !this.track || !this.hass || !this.cardConfig || this.__cover === this.track) return;
    this.__cover = this.track; this.getTrackImage?.()?.catch?.(() => {});
  };
});
/* Leere Warteschlange kenntlich machen */
customElements.whenDefined('mpc-queue-card').then(() => {
  if (window.__musikLeer) return; window.__musikLeer = true;
  const P = customElements.get('mpc-queue-card').prototype; const alt = P.updated;
  P.updated = function (...w) { alt?.apply(this, w); this.toggleAttribute('data-leer', !this.queue?.length); const q = this.queue?.[0]; this.toggleAttribute('data-fremd', q?.queue_item_id === 'fremd'); if (q?.queue_item_id === 'fremd') window.__musikApp?.(this, q); const v = this.shadowRoot?.querySelector('lit-virtualizer'); /* Nicht während die Fläche fährt: sonst misst die Liste am falschen Ort, wirft Zeilen weg und baut sie danach alle neu */ if (v) setTimeout(() => { if (!this.hasAttribute('data-blatt')) v.dispatchEvent(new Event('scroll')); }, 150); };
});
/* Musik aus einer anderen App: Hinweis und Link in der Warteschlange. Bei AirPlay nennt der Lautsprecher die App meist nicht, dann Apple Music */
window.__musikApp ??= (karte, q) => {
  const liste = karte.shadowRoot?.querySelector('.list'); if (!liste) return;
  let h = liste.querySelector('#fremd-hinweis');
  if (!h) { h = document.createElement('div'); h.id = 'fremd-hinweis'; h.innerHTML = '<span></span><a target="_blank" rel="noreferrer"><ha-icon></ha-icon><b style="font-weight: 500"></b></a>'; liste.append(h); }
  const id = String(q.media_content_id ?? ''); const text = [q.app, q.quelle, id].join(' ').toLowerCase();
  const apps = [[/spotify/, 'Spotify', 'https://open.spotify.com/', 'mdi:spotify'], [/youtube.?music/, 'YouTube Music', 'https://music.youtube.com/', 'mdi:youtube'], [/youtube/, 'YouTube', 'https://www.youtube.com/', 'mdi:youtube'], [/deezer/, 'Deezer', 'https://www.deezer.com/', 'mdi:music'], [/tidal/, 'TIDAL', 'https://tidal.com/', 'mdi:music'], [/amazon/, 'Amazon Music', 'https://music.amazon.de/', 'mdi:music'], [/soundcloud/, 'SoundCloud', 'https://soundcloud.com/', 'mdi:soundcloud'], [/audible/, 'Audible', 'https://www.audible.de/', 'mdi:book-music'], [/podcast/, 'Podcasts', 'https://podcasts.apple.com/', 'mdi:podcast'], [/air.?play|apple.?music/, 'Apple Music', 'https://music.apple.com/', 'mdi:apple']];
  const app = apps.find(([r]) => r.test(text)); const titel = /^spotify:(track|episode):(\w+)$/.exec(id);
  h.firstChild.textContent = 'Läuft direkt über ' + (q.quelle || app?.[1] || 'eine andere App') + '. Die weiteren Titel siehst du nur dort.';
  const a = h.lastChild; a.hidden = !app; if (!app) return;
  a.href = titel ? 'https://open.spotify.com/' + titel[1] + '/' + titel[2] : app[2]; a.firstChild.icon = app[3]; a.lastChild.textContent = app[1] + ' öffnen';
};
})();
