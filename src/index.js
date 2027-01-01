import { defineMusicBanner } from './cards/music-banner.js';
import { installActiveSpeaker } from './features/active-speaker.js';
import { installArtistTracks } from './features/artist-tracks.js';
import { installCovers } from './features/covers.js';
import { installExternalSource } from './features/external-source.js';
import { installGrouping } from './features/grouping.js';
import { installGroupingHint } from './features/grouping-hint.js';
import { installLibraryLoading } from './features/library-loading.js';
import { installLibraryPaging } from './features/library-paging.js';
import { installLibraryTabs } from './features/library-tabs.js';
import { installLightSync } from './features/light-sync.js';
import { installLocalCovers } from './features/local-covers.js';
import { installPlayFromTrack } from './features/play-from-track.js';
import { installPlayMenu } from './features/play-menu.js';
import { installPrerender } from './features/prerender.js';
import { installQueue } from './features/queue.js';
import { installQueueEditing } from './features/queue-editing.js';
import { installQueueOrder } from './features/queue-order.js';
import { installQueueScroll } from './features/queue-scroll.js';
import { installSearch } from './features/search.js';
import { installSheetNavigation } from './features/sheet-navigation.js';
import { installSourceFilter } from './features/source-filter.js';
import { installSpeakerStatus } from './features/speaker-status.js';
import { installStableStartup } from './features/stable-startup.js';
import { installStartNotice } from './features/start-notice.js';
import { installStartScreen } from './features/start-screen.js';
import { installStations } from './features/stations.js';
import { installThemeColors } from './features/theme-colors.js';
import { installUserAccount } from './features/user-account.js';
import { installVolume } from './features/volume.js';
import { installStyles } from './styles.js';

const addon = (window.massPlayerCardAddon ??= {});

if (!addon.version) {
  addon.version = __VERSION__;
  console.info(`mass-player-card-addon ${__VERSION__}`);

  installStyles();
  installThemeColors();
  installStableStartup();
  installPrerender();
  installCovers();
  installLocalCovers();

  // Grouping comes first: the other features work with the group it shows.
  installGrouping();
  installExternalSource();
  installSpeakerStatus();
  installStartNotice();
  installVolume();
  installGroupingHint();
  installLightSync();

  installActiveSpeaker();
  installQueue();
  installQueueEditing();
  installQueueOrder();
  installQueueScroll();
  installSheetNavigation();

  installUserAccount();
  installSourceFilter();
  installLibraryLoading();
  installLibraryPaging();
  installLibraryTabs();
  installSearch();
  installStations();
  installArtistTracks();
  installPlayMenu();
  installPlayFromTrack();

  installStartScreen();
  defineMusicBanner();
}
