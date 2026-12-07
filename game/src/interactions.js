// Puzzle interactions for Mothlight Market. Each hotspot answers from the
// story state, so Mira and Biscuit remember what the player already did.

import {
  DIAL_SOLUTION, ITEM_NAMES, giveItem, miraDialogue, removeItem, say,
} from './story-state.js';

export function hintFor(state) {
  const f = state.flags;
  if (f.ended) return 'Press R if you would like to walk the market again.';
  if (f.clockRunning) return 'The bell post is beside the star chart. Ring it.';
  if (f.crankFitted) return 'Click the moon-clock and set Moth, Star, River.';
  if (f.miraWarmed) return 'Fit the winding crank into the socket under the clock face.';
  if (f.teaBrewed) return 'Mira is shivering behind the counter. Give her the tea.';
  if (f.drawerOpen) return 'Select the moonpetal or matches, then use the stove. Or just click the stove.';
  if (f.catDroppedKey) return 'The brass key fits the spice drawer in the counter.';
  if (f.metMira) return 'Something brass glints between Biscuit\u2019s paws on the awning.';
  return 'Start by talking to Mira behind the counter.';
}

function useMira(state) {
  const f = state.flags;
  if (f.teaBrewed && !f.miraWarmed) {
    f.miraWarmed = true;
    removeItem(state, 'tea');
    giveItem(state, 'crank');
    say(state, 'Mira', 'Moonpetal tea! Warm hands at last. Take my winding crank — and remember: Moth, Star, River.');
    return 'brew';
  }
  if (!f.metMira) {
    f.metMira = true;
    say(state, 'Mira', miraDialogue(state));
    return 'click';
  }
  say(state, 'Mira', miraDialogue(state));
  return 'click';
}

function useCat(state) {
  const f = state.flags;
  if (!f.catDroppedKey) {
    f.catDroppedKey = true;
    giveItem(state, 'key');
    say(state, 'Biscuit', 'Mrrp! The brass key clatters down from the awning. Nia catches it.');
    return 'pickup';
  }
  say(state, 'Biscuit', 'Biscuit slow-blinks, innocent of all future crimes.');
  return 'click';
}

function useDrawer(state) {
  const f = state.flags;
  if (f.drawerOpen) {
    say(state, 'Nia', 'Cinnamon, star anise, and an empty moonpetal tin. It smells wonderful.');
    return 'click';
  }
  if (state.inventory.includes('key')) {
    f.drawerOpen = true;
    giveItem(state, 'petal');
    giveItem(state, 'matches');
    say(state, 'Nia', 'The key turns. Inside: a moonpetal and a box of matches.');
    return 'unlock';
  }
  say(state, 'Nia', 'Locked. The keyhole is shaped like a tiny crescent moon.');
  return 'fail';
}

function useStove(state) {
  const f = state.flags;
  if (f.teaBrewed) {
    say(state, 'Nia', 'The kettle hums a contented little tune.');
    return 'click';
  }
  if (state.inventory.includes('petal') && state.inventory.includes('matches')) {
    f.stoveLit = true;
    f.teaBrewed = true;
    removeItem(state, 'petal');
    removeItem(state, 'cup');
    giveItem(state, 'tea');
    say(state, 'Nia', 'Petal, rainwater, one brave match — the tea glows like bottled moonlight.');
    return 'brew';
  }
  if (!f.stoveLit) {
    say(state, 'Nia', 'A cold stove and a patient kettle. It wants a flame and something worth brewing.');
    return 'fail';
  }
  say(state, 'Nia', 'Hot water, ready and waiting.');
  return 'click';
}

function useChart(state) {
  state.flags.sawChart = true;
  say(state, 'Nia', 'The chart is clear: for the third chime, set the dials to Moth, then Star, then River.');
  return 'click';
}

function useClock(state) {
  const f = state.flags;
  if (f.clockRunning) {
    say(state, 'Nia', 'It ticks in three-quarter time, proud as a parade.');
    return 'clock';
  }
  if (f.crankFitted) {
    state.dialPanelOpen = true;
    say(state, 'Nia', 'Three dials, three pictures. Moth, Star, River.');
    return 'click';
  }
  if (state.inventory.includes('crank')) {
    f.crankFitted = true;
    removeItem(state, 'crank');
    state.dialPanelOpen = true;
    say(state, 'Nia', 'The crank clicks into its socket. Now the dials: Moth, Star, River.');
    return 'unlock';
  }
  say(state, 'Nia', 'Stopped at midnight. There is an empty crank socket under the face.');
  return 'fail';
}

function useBell(state) {
  const f = state.flags;
  if (f.ended) {
    say(state, 'Mira', miraDialogue(state));
    return 'bell';
  }
  if (!f.clockRunning) {
    say(state, 'Nia', 'The ferry answers the clock\u2019s third chime, not a hopeful clang.');
    return 'fail';
  }
  f.ferryCalled = true;
  f.ended = true;
  say(state, 'Mira', 'There she is, lanterns and all. You mended the night, Nia.');
  return 'bell';
}

const HOTSPOT_ACTIONS = {
  mira: useMira,
  cat: useCat,
  drawer: useDrawer,
  stove: useStove,
  chart: useChart,
  clock: useClock,
  bell: useBell,
};

// Which selected item makes sense on which hotspot; anything else gets a
// story-flavoured refusal instead of a silent nothing.
const ITEM_FITS = {
  key: ['drawer'],
  petal: ['stove'],
  matches: ['stove'],
  cup: ['stove'],
  tea: ['mira'],
  crank: ['clock'],
};

export function interactWithHotspot(state, hotspotId) {
  const selected = state.selectedItem;
  if (selected && !(ITEM_FITS[selected] ?? []).includes(hotspotId)) {
    say(state, 'Nia', `The ${ITEM_NAMES[selected].toLowerCase()} does not belong there.`);
    return 'fail';
  }
  state.selectedItem = null;
  return HOTSPOT_ACTIONS[hotspotId](state);
}

export function turnDial(state, index) {
  state.dials[index] = (state.dials[index] + 1) % 4;
  const solved = state.dials.every((dial, i) => dial === DIAL_SOLUTION[i]);
  if (solved) {
    state.flags.clockRunning = true;
    state.dialPanelOpen = false;
    say(state, 'Mira', 'Moth, Star, River — that is the third chime! Ring the ferry bell!');
    return 'clock';
  }
  say(state, 'Nia', 'A soft click. The clock is still listening.');
  return 'click';
}
