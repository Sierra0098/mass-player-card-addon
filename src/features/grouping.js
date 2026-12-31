import { addStateFilter, onCard, refreshStates, shownState } from '../lib/card.js';
import { hostOf, wait } from '../lib/dom.js';
import { callService, getState } from '../lib/home-assistant.js';
import { warn } from '../lib/log.js';
import { afterUpdate, refresh, whenDefined } from '../lib/patch.js';
import { groupOf, playsFromMusicAssistant } from '../lib/speakers.js';

const POLL_INTERVAL = 100;
const SERVICE_TIMEOUT = 20_000;

/**
 * Speakers that are being regrouped: id -> { group, playback }. `group` is the group the speaker
 * will end up in, `playback` the state to show meanwhile (undefined: the real one).
 */
const targets = new Map();

/** Speakers list -> selected speaker and group for which it knows the speakers that can join. */
const joinableFor = new WeakMap();

let queue = Promise.resolve();
let openRequests = 0;

export const isRegrouping = (entityId) => targets.has(entityId);

/** Group of a speaker as the card shows it. */
export const shownGroup = (entityId) => groupOf(shownState(entityId), entityId);

const realGroup = (entityId) => groupOf(getState(entityId), entityId);

/**
 * While Music Assistant rebuilds a group it reports changing intermediate states for several
 * seconds. The card therefore shows the target right away and keeps it until reality matches. The
 * tapped speaker shows a spinner meanwhile. Several taps are carried out one after the other.
 */
export function installGrouping() {
  addStateFilter(showTarget);
  onCard('grouping', askLeaderForJoinable);
  afterUpdate('mpc-players-card', 'grouping', keepJoinableCurrent);
  whenDefined('mpc-player-row', (prototype) => {
    replaceJoinButton(prototype);
    allowRemovingLeader(prototype);
  });
}

/** Music Assistant names the speakers that can join only for the leader of a group. */
function askLeaderForJoinable(card) {
  const player = card._controller.ActivePlayer;
  const { playerCanGroupWith } = player;
  player.playerCanGroupWith = (entityId = player.activeEntityID) =>
    playerCanGroupWith.call(player, realGroup(entityId)[0] ?? entityId);
}

/** The card asks only when another speaker is selected, but the group can also change elsewhere. */
async function keepJoinableCurrent(list) {
  const { activeEntityId, ActivePlayer: player } = list.controller ?? {};
  if (!activeEntityId || !player || targets.size) return;
  const current = [activeEntityId, ...realGroup(activeEntityId)].join();
  if (joinableFor.get(list) === current) return;
  joinableFor.set(list, current);
  try {
    await player.setCanGroupWith();
    refresh(list);
  } catch (error) {
    warn('grouping', error);
  }
}

function showTarget(entityId, state) {
  const target = targets.get(entityId);
  if (!target || !state) return state;
  const { volume_level, is_volume_muted } = state.attributes;
  const shown = target.playback ?? state;
  return {
    ...state,
    state: shown.state,
    attributes: {
      ...shown.attributes,
      volume_level,
      is_volume_muted,
      group_members: target.group,
    },
  };
}

function replaceJoinButton(prototype) {
  const { render } = prototype;
  prototype.render = function () {
    this.onJoinPressed = (event) => {
      event.stopPropagation();
      toggleSpeaker(this);
    };
    this.toggleAttribute('data-joined', !!this.joined);
    return render.call(this);
  };
}

/** The card offers no button for the selected speaker. Draw it as if another one was selected. */
function allowRemovingLeader(prototype) {
  const { renderActionButtons } = prototype;
  const couldJoin = new WeakMap();

  prototype.renderActionButtons = function () {
    const isBusy = targets.size > 0;
    if (!isBusy) couldJoin.set(this, !!this.canGroup);
    const canJoin = isBusy ? !this.selected : couldJoin.get(this);
    const canLeave = !!this.joined && isRemovable(this.player_entity?.entity_id);

    this.toggleAttribute('data-button', canLeave || (!this.selected && canJoin));
    if (!canLeave && !isBusy) return renderActionButtons.call(this);
    return renderActionButtons.call(
      Object.create(this, {
        selected: { value: canLeave ? false : this.selected },
        canGroup: { value: canLeave || canJoin },
      }),
    );
  };
}

/** Removing a leader that plays from another app would stop the music on all speakers. */
export function isRemovable(entityId) {
  const group = shownGroup(entityId);
  const state = getState(entityId);
  const leadsOtherApp =
    group[0] === entityId && state.state === 'playing' && !playsFromMusicAssistant(state);
  return group.length > 0 && !leadsOtherApp;
}

function toggleSpeaker(row) {
  const entityId = row.player_entity?.entity_id;
  const list = hostOf(row);
  const controller = list?.controller;
  if (!entityId || !controller || row.hasAttribute('data-pending')) return;

  row.setAttribute('data-pending', '');
  const change = row.joined
    ? showRemoval(entityId, controller)
    : showAddition(entityId, controller.activeEntityId);
  refreshStates(hostOf(list));

  openRequests++;
  queue = queue.then(async () => {
    try {
      await Promise.race([change(), wait(SERVICE_TIMEOUT)]);
    } catch (error) {
      warn('grouping', error);
    }
    openRequests--;
    await settle(list, controller);
    row.removeAttribute('data-pending');
  });
}

/** Shows the group with the new speaker. Returns the function that really adds it. */
function showAddition(entityId, activeId) {
  const previousGroup = shownGroup(entityId).filter((id) => id !== entityId);
  setTarget(previousGroup, playbackOf);

  const activeGroup = shownGroup(activeId);
  const group = [...new Set([...(activeGroup.length ? activeGroup : [activeId]), entityId])];
  const playback = playbackOf(activeId);
  setTarget(group, (id) => playback && withNameOf(id, playback));

  return () =>
    callService('media_player', 'join', {
      entity_id: realGroup(activeId)[0] ?? activeId,
      group_members: [entityId],
    });
}

/** Shows the group without the speaker. Returns the function that really removes it. */
function showRemoval(entityId, controller) {
  const remaining = shownGroup(entityId).filter((id) => id !== entityId);
  const wasPlaying = playsFromMusicAssistant(shownState(entityId));
  setTarget(remaining, playbackOf);
  setTarget([entityId]);
  if (controller.activeEntityId === entityId && remaining.length) {
    controller.activeEntityId = remaining[0];
  }
  return () => removeFromGroup(entityId, remaining, wasPlaying);
}

function setTarget(entityIds, getPlayback) {
  const group = entityIds.length > 1 ? entityIds : [];
  const playbacks = entityIds.map((id) => getPlayback?.(id));
  entityIds.forEach((id, index) => targets.set(id, { group, playback: playbacks[index] }));
}

/** What to keep showing while the group is rebuilt. Only needed while music plays. */
function playbackOf(entityId) {
  const state = shownState(entityId);
  return playsFromMusicAssistant(state) ? state : undefined;
}

const withNameOf = (entityId, state) => ({
  ...state,
  attributes: {
    ...state.attributes,
    friendly_name: getState(entityId)?.attributes.friendly_name,
  },
});

/**
 * If music plays, Music Assistant rebuilds the remaining group itself. Otherwise it dissolves the
 * whole group, so join the remaining speakers again once all of them are on their own.
 */
async function removeFromGroup(entityId, remaining, wasPlaying) {
  if (realGroup(entityId).length) {
    await callService('media_player', 'unjoin', { entity_id: [entityId] });
  }
  const isRemoved = () => !realGroup(entityId).some((id) => remaining.includes(id));
  await waitUntilStable(isRemoved, { stableFor: 500, timeout: 8000 });
  if (remaining.length < 2 || !isRemoved()) return;

  const [leader, ...others] = remaining;
  const isTogether = () => remaining.every((id) => realGroup(leader).includes(id));
  const isDissolved = () => remaining.every((id) => !realGroup(id).length);
  await waitUntilStable(isDissolved, {
    stableFor: wasPlaying ? 5000 : 600,
    timeout: wasPlaying ? 10_000 : 3000,
    stopWhen: isTogether,
  });
  if (!isTogether()) {
    await callService('media_player', 'join', { entity_id: leader, group_members: others });
  }
}

/** Returns to the real states once they match the target, or after 8 seconds at the latest. */
async function settle(list, controller) {
  const isIdle = () => openRequests === 0;
  if (!isIdle()) return;
  await waitUntilStable(hasReachedTargets, {
    stableFor: 800,
    timeout: 8000,
    stopWhen: () => !isIdle(),
  });
  if (!isIdle()) return;

  const [leader] = realGroup(controller.activeEntityId);
  if (leader && leader !== controller.activeEntityId) controller.activeEntityId = leader;
  await updateJoinableSpeakers(controller);
  if (!isIdle()) return;

  targets.clear();
  refreshStates(hostOf(list));
  refresh(list);
}

const hasReachedTargets = () =>
  [...targets].every(([entityId, { group }]) => {
    const members = realGroup(entityId);
    return members.length === group.length && group.every((id) => members.includes(id));
  });

/** Right after a change Music Assistant sometimes answers with an empty list. */
async function updateJoinableSpeakers(controller) {
  await controller.ActivePlayer?.setCanGroupWith?.();
  if (controller.ActivePlayer?.canGroupWith?.length) return;
  await wait(1000);
  await controller.ActivePlayer?.setCanGroupWith?.();
}

/** Waits until `condition` has held for `stableFor` ms, `stopWhen` holds or time is up. */
async function waitUntilStable(condition, { stableFor, timeout, stopWhen = () => false }) {
  let stable = 0;
  for (let waited = 0; waited < timeout && stable < stableFor; waited += POLL_INTERVAL) {
    if (stopWhen()) return;
    stable = condition() ? stable + POLL_INTERVAL : 0;
    await wait(POLL_INTERVAL);
  }
}
