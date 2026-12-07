// Mothlight Market entry point: input, walking, and the render loop.
// Click a labelled hotspot and Nia walks over and uses it; click the ground
// to walk there; select an inventory item, then click where it belongs.

import { createStoryState, giveItem, say } from './story-state.js';
import { HOTSPOTS, paintScene } from './scene-painting.js';
import { hintFor, interactWithHotspot, turnDial } from './interactions.js';
import { playChime, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

let state = createStoryState();
const view = { heroX: 712, targetX: 712, facing: -1, walking: false, hoverId: null, hoverLabel: '' };
let pendingHotspot = null;

function announce() {
  status.textContent = `${state.speaker}: ${state.line}`;
}

function applyScreenshotState(name) {
  // Deterministic poses so the entry screenshots are real renders of play.
  const f = state.flags;
  if (name === 'cover') {
    f.metMira = true;
    f.catDroppedKey = true;
    giveItem(state, 'key');
    view.heroX = view.targetX = 762;
    say(state, 'Mira', 'Biscuit had my brass key all along. The spice drawer is yours, Nia.');
    view.hoverId = 'clock';
    view.hoverLabel = 'Examine the moon-clock';
  } else if (name === 'drawer') {
    f.metMira = true;
    f.catDroppedKey = true;
    f.drawerOpen = true;
    giveItem(state, 'key');
    giveItem(state, 'petal');
    giveItem(state, 'matches');
    view.heroX = view.targetX = 560;
    say(state, 'Nia', 'The key turns. Inside: a moonpetal and a box of matches.');
    view.hoverId = 'stove';
    view.hoverLabel = 'Use the stove';
  } else if (name === 'dials') {
    f.metMira = true;
    f.catDroppedKey = true;
    f.drawerOpen = true;
    f.stoveLit = true;
    f.teaBrewed = true;
    f.miraWarmed = true;
    f.crankFitted = true;
    state.inventory = ['key', 'matches'];
    state.dials = [1, 2, 0];
    state.dialPanelOpen = true;
    view.heroX = view.targetX = 980;
    say(state, 'Nia', 'Moth, Star… one dial left. The clock is listening.');
  } else if (name === 'dawn') {
    f.metMira = true;
    f.catDroppedKey = true;
    f.drawerOpen = true;
    f.stoveLit = true;
    f.teaBrewed = true;
    f.miraWarmed = true;
    f.crankFitted = true;
    f.clockRunning = true;
    f.ferryCalled = true;
    f.ended = true;
    state.dials = [1, 2, 3];
    state.inventory = ['key', 'matches'];
    view.heroX = view.targetX = 770;
    say(state, 'Mira', 'There she is, lanterns and all. You mended the night, Nia.');
  }
  announce();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyScreenshotState(shot);
announce();

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

function hotspotAt(point) {
  return HOTSPOTS.find((spot) =>
    point.x >= spot.x && point.x <= spot.x + spot.w &&
    point.y >= spot.y && point.y <= spot.y + spot.h) ?? null;
}

function inventoryItemAt(point) {
  if (point.y < 664 || point.y > 710) return null;
  const index = Math.floor((point.x - 24) / 132);
  if (index < 0 || index > 5 || point.x - 24 - index * 132 > 120) return null;
  return state.inventory[index] ?? null;
}

function walkTo(x, hotspotId = null) {
  view.targetX = Math.max(90, Math.min(1190, x));
  view.facing = view.targetX >= view.heroX ? 1 : -1;
  pendingHotspot = hotspotId;
}

function runInteraction(hotspotId) {
  playChime(interactWithHotspot(state, hotspotId));
  announce();
}

canvas.addEventListener('pointermove', (event) => {
  const point = canvasPoint(event);
  const spot = state.dialPanelOpen ? null : hotspotAt(point);
  view.hoverId = spot?.id ?? null;
  view.hoverLabel = spot ? spot.verb : '';
  canvas.style.cursor = spot || inventoryItemAt(point) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const point = canvasPoint(event);
  if (state.dialPanelOpen) {
    const index = [460, 640, 820].findIndex((x) => Math.hypot(point.x - x, point.y - 300) <= 76);
    if (index >= 0) {
      playChime(turnDial(state, index));
      announce();
    } else if (point.x < 330 || point.x > 950 || point.y < 118 || point.y > 448) {
      state.dialPanelOpen = false;
    }
    return;
  }
  const item = inventoryItemAt(point);
  if (item) {
    state.selectedItem = state.selectedItem === item ? null : item;
    playChime('click');
    return;
  }
  const spot = hotspotAt(point);
  if (spot) {
    if (Math.abs(view.heroX - spot.walkX) < 26) runInteraction(spot.id);
    else walkTo(spot.walkX, spot.id);
    return;
  }
  if (point.y < 548) walkTo(point.x);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'arrowleft' || key === 'a') walkTo(view.heroX - 90);
  else if (key === 'arrowright' || key === 'd') walkTo(view.heroX + 90);
  else if (key === 'enter' || key === ' ') {
    const nearest = [...HOTSPOTS].sort((a, b) =>
      Math.abs(a.walkX - view.heroX) - Math.abs(b.walkX - view.heroX))[0];
    if (Math.abs(nearest.walkX - view.heroX) < 60) runInteraction(nearest.id);
    else walkTo(nearest.walkX, nearest.id);
    event.preventDefault();
  } else if (key === 'h') {
    say(state, 'Nia', hintFor(state));
    announce();
  } else if (key === 'm') {
    say(state, 'Nia', toggleMute() ? 'Quiet now. The lanterns hum instead.' : 'Sound on. The market chimes again.');
    announce();
  } else if (key === 'escape') state.dialPanelOpen = false;
  else if (key === 'r' && state.flags.ended) {
    state = createStoryState();
    view.heroX = view.targetX = 712;
    announce();
  } else if (/^[1-6]$/.test(key)) {
    const item = state.inventory[Number(key) - 1];
    if (item) state.selectedItem = state.selectedItem === item ? null : item;
  }
});

let lastTime = performance.now();
function frame(now) {
  const seconds = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const distance = view.targetX - view.heroX;
  view.walking = Math.abs(distance) > 4;
  if (view.walking) {
    const step = Math.sign(distance) * Math.min(Math.abs(distance), 330 * seconds);
    view.heroX += step;
    view.facing = Math.sign(distance);
  } else if (pendingHotspot) {
    const hotspotId = pendingHotspot;
    pendingHotspot = null;
    runInteraction(hotspotId);
  }
  paintScene(ctx, state, view, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
