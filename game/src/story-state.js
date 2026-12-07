// Story state for Mothlight Market: flags, inventory, objectives and dialogue.
// The puzzle chain is: cat drops the brass key -> key opens the spice drawer
// (moonpetal + matches) -> brew glowing tea in the copper cup on the stove ->
// Mira trades the winding crank for the tea -> crank plus the star-chart order
// (Moth, Star, River) restarts the moon-clock -> ring the ferry bell.

export const ITEM_NAMES = {
  cup: 'Copper Cup',
  key: 'Brass Key',
  petal: 'Moonpetal',
  matches: 'Matches',
  tea: 'Glowing Tea',
  crank: 'Winding Crank',
};

export const DIAL_SYMBOLS = ['Moon', 'Moth', 'Star', 'River'];
export const DIAL_SOLUTION = [1, 2, 3]; // Moth, Star, River, as the star chart shows.

export function createStoryState() {
  return {
    flags: {
      metMira: false,
      sawChart: false,
      catDroppedKey: false,
      drawerOpen: false,
      stoveLit: false,
      teaBrewed: false,
      miraWarmed: false,
      crankFitted: false,
      clockRunning: false,
      ferryCalled: false,
      ended: false,
    },
    inventory: ['cup'],
    selectedItem: null,
    dials: [0, 0, 0],
    dialPanelOpen: false,
    speaker: 'Nia',
    line: 'The moon-clock has stopped, and the dawn ferry only answers its third chime.',
  };
}

export function say(state, speaker, line) {
  state.speaker = speaker;
  state.line = line;
}

export function giveItem(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
}

export function removeItem(state, item) {
  state.inventory = state.inventory.filter((held) => held !== item);
  if (state.selectedItem === item) state.selectedItem = null;
}

export function currentObjective(state) {
  const f = state.flags;
  if (f.ended) return 'The ferry is coming. Thank you for playing.';
  if (f.clockRunning) return 'Objective: ring the ferry bell.';
  if (f.crankFitted) return 'Objective: set the dials — Moth, Star, River.';
  if (f.miraWarmed) return 'Objective: fit the crank to the moon-clock.';
  if (f.teaBrewed) return 'Objective: give the glowing tea to Mira.';
  if (f.drawerOpen) return 'Objective: brew moonpetal tea on the stove.';
  if (f.catDroppedKey) return 'Objective: unlock the spice drawer.';
  if (f.metMira) return 'Objective: find the brass key Mira lost.';
  return 'Objective: ask Mira about the stopped clock.';
}

export function miraDialogue(state) {
  const f = state.flags;
  if (f.ended) return 'There she is. You mended the night, Nia.';
  if (f.clockRunning) return 'That is the third chime! Ring the ferry bell, quick.';
  if (f.miraWarmed) return 'Warm hands, warm memory. Crank first, then Moth, Star, River.';
  if (f.teaBrewed) return 'Is that moonpetal I smell? Oh, you remembered.';
  if (f.drawerOpen) return 'Petal in the cup, cup on the stove. Mind the matches.';
  if (f.catDroppedKey) return 'Biscuit had my key all along. The drawer is yours.';
  if (f.metMira) return 'My brass key vanished near the awning. Biscuit looks guilty.';
  return 'Nia! The clock stopped at midnight and my hands are too cold to think.';
}
