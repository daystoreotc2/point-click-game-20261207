// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), the renderer paints what is there,
// and the DOM panels (dialogue, inventory, objective, win) follow the state. The game
// moves between three screens: title, play and won.
//
// ?seed=N fixes the room's dust and rain. ?shot=start|play|talk|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY, FIELD, ITEMS, LINES, STEP } from './config.js';
import { createRandom } from './random.js';
import { createGame, SOUND_CHIME, SOUND_CLICK, SOUND_IGNITE, SOUND_STRIKE, SOUND_TAKE, SOUND_WIN } from './state.js';
import { createWorld } from './world.js';
import { drawScene } from './render.js';
import { createInput } from './input.js';
import { ensureAudio, isMuted, playChime, playClick, playClockStrike, playIgnite, playStep, playTake, playWinMelody, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const objectiveEl = document.getElementById('objective');
const titleEl = document.getElementById('title');
const dialogueEl = document.getElementById('dialogue');
const speakerEl = document.getElementById('speaker');
const lineEl = document.getElementById('line');
const inventoryEl = document.getElementById('inventory');
const toastEl = document.getElementById('toast');
const cursorEl = document.getElementById('cursor');
const winEl = document.getElementById('win');
const winStatsEl = document.getElementById('winstats');
const bestEl = document.getElementById('best');
const muteButton = document.getElementById('mute');
const againButton = document.getElementById('again');

const ctx = canvas.getContext('2d');
const game = createGame();
const world = createWorld(game, createRandom(seed));
// For the play tests and the screenshot staging, which drive the real game.
window.__game = game;
window.__world = world;

let toastTimer = 0;

/** Small inline SVG icons for the inventory slots, drawn, never emoji. */
function itemGlyph(id) {
  const strokes = 'stroke="#ffd98a" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  const shapes = {
    book: `<rect x="12" y="8" width="26" height="34" rx="3" ${strokes}/><line x1="25" y1="8" x2="25" y2="42" ${strokes}/><line x1="16" y1="16" x2="21" y2="16" ${strokes}/><line x1="29" y1="16" x2="34" y2="16" ${strokes}/><line x1="16" y1="24" x2="21" y2="24" ${strokes}/><line x1="29" y1="24" x2="34" y2="24" ${strokes}/>`,
    locket: `<circle cx="25" cy="14" r="5" ${strokes}/><path d="M20 12 L14 4 M30 12 L36 4" ${strokes}/><circle cx="25" cy="31" r="11" ${strokes}/><circle cx="25" cy="31" r="4" fill="#ffd98a" stroke="none"/>`,
    oilcan: `<rect x="12" y="22" width="22" height="18" rx="4" ${strokes}/><path d="M12 28 L5 22 L5 27 L12 33" ${strokes}/><rect x="22" y="15" width="8" height="7" ${strokes}/>`,
    wick: `<rect x="17" y="10" width="16" height="30" rx="3" ${strokes}/><ellipse cx="25" cy="18" rx="10" ry="5" ${strokes}/><ellipse cx="25" cy="32" rx="10" ry="5" ${strokes}/>`,
    key: `<circle cx="17" cy="25" r="8" ${strokes}/><line x1="24" y1="25" x2="42" y2="25" ${strokes}/><line x1="36" y1="25" x2="36" y2="32" ${strokes}/><line x1="42" y1="25" x2="42" y2="31" ${strokes}/>`,
    matchbox: `<rect x="10" y="16" width="30" height="20" rx="3" ${strokes}/><line x1="10" y1="24" x2="40" y2="24" ${strokes}/><line x1="16" y1="30" x2="24" y2="30" ${strokes}/>`,
    oiledwick: `<rect x="17" y="10" width="16" height="30" rx="3" ${strokes}/><path d="M40 36 q5 7 0 10 q-5 -3 0 -10" fill="#ffd98a" stroke="none"/>`,
  };
  return `<svg viewBox="0 0 50 50" width="26" height="26" aria-hidden="true">${shapes[id] ?? shapes.book}</svg>`;
}

/** A short-lived note above the inventory ("Selected: Oil can"). */
function showToast(text) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2200);
}

/** The inventory strip: one slot per carried item, six slots at most, the rest empty. */
function syncInventory() {
  const selected = game.state.selectedItem;
  inventoryEl.innerHTML = '';
  const items = game.state.inventory;
  for (let i = 0; i < 6; i += 1) {
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'slot';
    const id = items[i];
    if (!id) {
      slot.classList.add('empty');
      slot.setAttribute('aria-label', 'Empty inventory slot');
      slot.disabled = true;
      inventoryEl.appendChild(slot);
      continue;
    }
    const def = ITEMS[id];
    slot.innerHTML = `<span class="glyph">${itemGlyph(id)}</span><span>${def.name}</span>`;
    slot.setAttribute('aria-label', `${def.name}. Click to select, right-click to look at it.`);
    if (selected === id) slot.classList.add('selected');
    slot.addEventListener('click', () => {
      ensureAudio();
      if (game.state.dialogue.length > 0) return;
      if (selected === id) {
        game.state.selectedItem = null;
        showToast(`${def.name} put away.`);
      } else if (selected) {
        handleResult(game.combine(selected, id));
      } else {
        game.state.selectedItem = id;
        showToast(`Selected: ${def.name} — click something in the room to use it.`);
      }
      syncInventory();
    });
    slot.addEventListener('contextmenu', (event) => {
      event.preventDefault();
      if (game.state.dialogue.length > 0) return;
      handleResult(game.lookAtItem(id));
    });
    inventoryEl.appendChild(slot);
  }
}

/** The dialogue box follows the state's first line; empty means nobody is speaking. */
function syncDialogue() {
  const line = game.currentLine();
  if (!line) {
    dialogueEl.hidden = true;
    if (game.state.screen === 'won') showWin();
    return;
  }
  dialogueEl.hidden = false;
  speakerEl.textContent = line.who;
  lineEl.textContent = line.text;
  status.textContent = line.who ? `${line.who}: ${line.text}` : line.text;
}

function syncObjective() {
  objectiveEl.textContent = game.state.screen === 'title'
    ? 'Light the Great Lantern before the festival bell rings at six.'
    : game.objective();
}

function playSound(name) {
  if (name === SOUND_TAKE) playTake();
  else if (name === SOUND_CHIME) playChime();
  else if (name === SOUND_STRIKE) playClockStrike();
  else if (name === SOUND_IGNITE) playIgnite();
  else if (name === SOUND_WIN) { playIgnite(); playWinMelody(); }
  else if (name === SOUND_CLICK) playClick();
}

/** One game action's result, applied the same way in live play and in screenshots. */
function handleResult(result) {
  if (!result) return;
  if (result.sound) playSound(result.sound);
  syncInventory();
  syncObjective();
  syncDialogue();
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60);
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

function showWin() {
  const seconds = Math.max(1, Math.round((Date.now() - game.state.startedAt) / 1000));
  const best = readBest();
  if (best === 0 || seconds < best) saveBest(seconds);
  winStatsEl.textContent = `Finished in ${formatTime(seconds)} · ${game.state.steps} steps · Bram remembers: you wound the clock.`;
  const newBest = readBest();
  bestEl.textContent = newBest === seconds ? 'Your fastest lighting yet!' : `Your fastest lighting: ${formatTime(newBest)}.`;
  winEl.hidden = false;
}

function startGame() {
  ensureAudio();
  titleEl.hidden = true;
  game.startGame();
  syncObjective();
  syncInventory();
  syncDialogue();
  playClick();
}

/** Right-click looks at a hotspot without walking to it. */
function lookAtHotspot(hotspot) {
  const flags = game.state.flags;
  const lines = {
    window: LINES.lookWindow,
    door: LINES.lookDoor,
    clock: flags.clockWound ? LINES.lookClockWound : LINES.lookClockStopped,
    lantern: flags.lanternLit ? LINES.lookLanternLit : (flags.wickPlaced ? LINES.lookLanternWicked : LINES.lookLanternDark),
    drawer: flags.drawerOiled ? LINES.lookDrawerOpen : LINES.lookDrawerStuck,
    bram: LINES.lookBram,
    shelf: flags.oilTaken ? LINES.takeOilcanAgain : { who: 'Mira', text: 'An oil can on the shelf, and jars of everything else. The can is what I need.' },
    wick: flags.wickTaken ? LINES.takeWickAgain : { who: 'Mira', text: 'A spool of fresh wick on the bench. Bram winds them himself, every spring.' },
  };
  const line = lines[hotspot.id] ?? LINES.wrongGeneric;
  game.state.dialogue = [line];
  syncDialogue();
}

const handlers = {
  selectedItem: () => {
    const id = game.state.selectedItem;
    return id ? { id, name: ITEMS[id].name } : null;
  },
  dialogueOpen: () => game.state.dialogue.length > 0,
  isTitle: () => game.state.screen === 'title',
  onHoverHotspot: () => {},
  onClickHotspot: (hotspot) => {
    ensureAudio();
    world.clickHotspot(hotspot);
  },
  onClickFloor: (x) => {
    ensureAudio();
    world.clickFloor(x);
  },
  onAdvanceDialogue: () => {
    game.advanceDialogue();
    syncDialogue();
  },
  onStart: () => startGame(),
  onSelectItem: (index) => {
    const id = game.state.inventory[index];
    if (!id || game.state.dialogue.length > 0) return;
    if (game.state.selectedItem === id) game.state.selectedItem = null;
    else if (game.state.selectedItem) handleResult(game.combine(game.state.selectedItem, id));
    else {
      game.state.selectedItem = id;
      showToast(`Selected: ${ITEMS[id].name} — click something in the room to use it.`);
    }
    syncInventory();
  },
  onLookHotspot: (hotspot) => {
    if (game.state.dialogue.length > 0) return;
    lookAtHotspot(hotspot);
  },
  onToggleMute: () => {
    const nowMuted = toggleMute();
    muteButton.classList.toggle('off', nowMuted);
    muteButton.textContent = nowMuted ? '♪̶' : '♪';
    showToast(nowMuted ? 'Sound off.' : 'Sound on.');
  },
  onDeselectItem: () => {
    if (game.state.selectedItem) {
      game.state.selectedItem = null;
      syncInventory();
    }
  },
};

createInput(canvas, world, handlers, cursorEl);

dialogueEl.addEventListener('click', () => {
  game.advanceDialogue();
  syncDialogue();
});
muteButton.addEventListener('click', () => handlers.onToggleMute());
againButton.addEventListener('click', () => window.location.reload());

/** Size the canvas to the window and letterbox the 1280x720 field inside it. */
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(canvas.clientWidth * dpr);
  canvas.height = Math.round(canvas.clientHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function frameTransform() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  const offsetX = (canvas.width - FIELD.width * scale) / 2;
  const offsetY = (canvas.height - FIELD.height * scale) / 2;
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  void dpr;
}

function runShot(name) {
  const scene = stageShot(name, game, world);
  void scene;
  titleEl.hidden = true; // staged shots show the room, not the banner
  syncObjective();
  syncInventory();
  syncDialogue();
  let painted = 0;
  function paint() {
    frameTransform();
    drawScene(ctx, game, world, 4.2);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let accumulator = 0;
  let last = performance.now();
  let now = 0;
  function frame(time) {
    const elapsed = Math.min((time - last) / 1000, MAX_FRAME);
    last = time;
    now += elapsed;
    accumulator += elapsed;
    let guard = 0;
    while (accumulator >= STEP && guard < 8) {
      const result = world.step(STEP, (alternate) => playStep(alternate));
      if (result) handleResult(result);
      accumulator -= STEP;
      guard += 1;
    }
    if (guard === 8) accumulator = 0;
    frameTransform();
    drawScene(ctx, game, world, now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

syncObjective();
syncInventory();
if (shot) runShot(shot);
else runGame();
