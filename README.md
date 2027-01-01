# mass-player-card-addon

Aussehen und Verbesserungen für die [mass-player-card](https://github.com/droans/mass-player-card) in Home Assistant. Die Karte selbst bleibt unverändert, das Addon ergänzt sie beim Laden.

![Player links, Warteschlange rechts](images/uebersicht.webp)

## Was es ändert

### Player

Farben und Schrift kommen vom Theme statt vom Cover, Cover sind eckig. Unter dem Namen des Lautsprechers steht, wo gerade Musik läuft. Auch Musik, die direkt aus Spotify oder über AirPlay kommt, erscheint im Player.

|                                Ohne Addon                                 |                             Mit Addon                             |
| :-----------------------------------------------------------------------: | :---------------------------------------------------------------: |
| <img src="images/player-vorher.webp" width="300" alt="Player ohne Addon"> | <img src="images/player.webp" width="300" alt="Player mit Addon"> |

### Lautsprecher

Jeder verbundene Lautsprecher hat seine eigene Lautstärke, dazu gibt es einen Regler für alle zusammen, den auch der Player zeigt. Unter jedem Namen steht, was dort läuft. Koppeln und Entkoppeln zeigt sofort das Ziel, statt mehrere Sekunden zwischen Zwischenständen zu springen. Auch der führende Lautsprecher lässt sich aus der Gruppe nehmen. Leuchten aus Plugins wie „Hue Lights Sync“ stehen unter den Lautsprechern und lassen sich dort zur Musik dazuschalten.

|                                      Ohne Addon                                       |                                   Mit Addon                                   |
| :-----------------------------------------------------------------------------------: | :---------------------------------------------------------------------------: |
| <img src="images/lautsprecher-vorher.webp" width="300" alt="Lautsprecher ohne Addon"> | <img src="images/lautsprecher.webp" width="300" alt="Lautsprecher mit Addon"> |

### Warteschlange und Mediathek

Beide fahren als Fläche über den Player. Nach Shuffle und Umsortieren zeigt die Warteschlange sofort die Reihenfolge, die wirklich gespielt wird. Ab 640 px Breite steht der Player links, die andere Ansicht rechts. Die Mediathek hat Reiter statt eines Filtermenüs. Sie wird höchstens alle fünf Minuten neu geladen statt bei jedem Öffnen, und Cover kommen in passender Größe. Cover eigener Dateien erscheinen auch über https und unterwegs. Listen laden beim Scrollen weiter, statt nach den ersten 25 Einträgen zu enden. Mediathek und Suche lassen sich auf einen oder mehrere Anbieter eingrenzen. Die Auswahl gilt je Benutzer auf allen Geräten, bis sie geändert wird.

|                             Warteschlange                             |                           Mediathek                           |
| :-------------------------------------------------------------------: | :-----------------------------------------------------------: |
| <img src="images/warteschlange.webp" width="300" alt="Warteschlange"> | <img src="images/mediathek.webp" width="300" alt="Mediathek"> |

### Suche und Künstler

Die Suche hat Reiter für Titel, Künstler, Alben und so weiter. Sie zeigt zuerst die Treffer aus der eigenen Mediathek und hängt die Online-Treffer an. Künstlerseiten zeigen Titel, auch wenn Music Assistant keine liefert.

|                         Suche                         |                             Künstler                              |
| :---------------------------------------------------: | :---------------------------------------------------------------: |
| <img src="images/suche.webp" width="300" alt="Suche"> | <img src="images/kuenstler.webp" width="300" alt="Künstlerseite"> |

### Breiter Player für das Dashboard

![Breiter Player mit Cover, Tasten und Lautstärke](images/banner.webp)

Eine eigene Karte zeigt den Lautsprecher, der gerade spielt, zum Beispiel oben auf einem Tablet. Die Lautstärke gilt für alle verbundenen Lautsprecher. Siehe [Einstellungen](#einstellungen).

Die Bilder zeigen erfundene Musik und das Theme [HA Clean](https://github.com/Sierra0098/ha-clean-theme). Mit einem anderen Theme sehen die Farben entsprechend anders aus.

## Voraussetzungen

- mass-player-card 2.9.2. Das Addon greift in das Innere der Karte ein. Nach einem Update der Karte kann deshalb etwas nicht mehr passen.
- In der Karte ist `expressive: true` gesetzt.

## Installation

1. In HACS oben rechts auf die drei Punkte und dann auf „Benutzerdefinierte Repositories“ tippen.
2. Die Adresse dieses Repositorys eintragen und als Typ „Dashboard“ wählen.
3. „Music Assistant Player Card Addon“ öffnen und herunterladen.
4. Die Seite neu laden.

Zum Entfernen genügt es, das Addon in HACS zu löschen und die Seite neu zu laden.

## Einstellungen

Alles ist freiwillig.

**Höhe.** Die Karte ist 720 px hoch. Eine andere Höhe setzt du über eine CSS-Variable auf der Karte oder einem Element darum herum:

```yaml
--media-popup-height: min(809px, calc(100dvh - 148px))
```

**Popup.** Liegt die Karte in einem Popup mit dem Hash `#media-popup`, wählt das Addon bei jedem Öffnen den Lautsprecher, der gerade spielt.

**Breiter Player.** Ein Tipp auf die Karte öffnet `navigation_path`, falls angegeben:

```yaml
type: custom:music-banner-card
navigation_path: '#media-popup'
entities:
  - entity_id: media_player.kueche
    name: Küche
  - entity_id: media_player.bad
    name: Bad
```

**Ladeansicht.** Geräte an einer Fernbedienung wie Harmony brauchen oft lange, bis Home Assistant sie als eingeschaltet meldet. Eine `button-card` mit `start_screen` verdeckt so lange den `vertical-stack`, in dem sie liegt, und weitere Tipps lösen nichts aus. `until` nennt den Zustand oder die Zustände, auf die gewartet wird:

```yaml
type: custom:button-card
name: Fernseher
tap_action:
  action: perform-action
  perform_action: select.select_option
  target:
    entity_id: select.fernbedienung
  data:
    option: Fernsehen
start_screen:
  title: Fernseher startet
  icon: mdi:television
  until: Fernsehen
```

**Bestimmter Lautsprecher.** Eine Taste im Dashboard kann vorgeben, welcher Lautsprecher beim Öffnen erscheint:

```js
(window.massPlayerCardAddon ??= {}).nextSpeaker = 'media_player.kueche';
```

**Sender.** Ein Abschnitt mit dem Namen „Sender“ erscheint auch auf der Startseite der Mediathek. Radiosender, die dein Musikdienst gerade empfiehlt, kommen von selbst dazu:

```yaml
media_browser:
  sections:
    - name: Sender
      image: https://example.com/sender.jpg
      items:
        - name: Mein Sender
          image: https://example.com/mein-sender.jpg
          media_content_id: library://radio/1
          media_content_type: radio
```

**Benutzer.** Mit der Option `user` der Karte sieht und spielt jeder die Musik aus seinem eigenen Konto in Music Assistant, auch bei den Empfehlungen. Jeder Benutzer von Home Assistant, der die Karte öffnet, braucht einen Eintrag:

```yaml
user:
  - hass_user_id: 0123456789abcdef0123456789abcdef
    mass_username: anna
```

Wer welches Konto sieht, legst du in Music Assistant beim Zugriff der jeweiligen Musikquelle fest. Die Empfehlungen eines Kontos, das der Benutzer der Integration nicht sieht, brauchen beim allerersten Laden einige Sekunden länger. Danach zeigt die Karte sofort die Empfehlungen vom letzten Mal und erneuert sie im Hintergrund.

## Entwicklung

Der Quelltext liegt in `src/`: je Funktion eine Datei in `features/`, je Baustein der Karte eine Datei in `styles/`. `mass-player-card-addon.js` wird daraus gebaut und nicht von Hand geändert.

```sh
npm install
npm run lint
npm run build
```
