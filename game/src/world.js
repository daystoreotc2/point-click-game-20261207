// The room in motion: Mira walking to what you clicked, the hotspot under the cursor,
// and the room's quiet life — dust motes, rain on the window, the lantern's glow.
// Walking is the game's answer to a click: one click walks Mira there and uses it,
// so nothing ever makes you wait for a second click.
import { FIELD, HOTSPOTS, MIRA } from './config.js';

/** How close, in logical pixels, Mira must get before the walk counts as arrived. */
const ARRIVE_DISTANCE = 6;

/** Dust motes drifting in the lantern light. */
const MOTES = 26;

/** Rain streaks on the round window. */
const DROPS = 34;

export function createWorld(game, random) {
  const mira = {
    x: 640, y: FIELD.groundY,
    targetX: 640, walking: false, facing: -1,
    bob: 0, stepTimer: 0, stepAlternate: false,
  };
  let pendingHotspot = null;
  let hoverHotspot = null;

  const motes = [];
  for (let i = 0; i < MOTES; i += 1) {
    motes.push({
      x: 120 + random() * 1040, y: 120 + random() * 480,
      r: 1 + random() * 2.2, speed: 4 + random() * 10, phase: random() * Math.PI * 2,
    });
  }
  const drops = [];
  for (let i = 0; i < DROPS; i += 1) {
    drops.push({ x: 84 + random() * 180, y: 78 + random() * 180, len: 8 + random() * 16, speed: 60 + random() * 90 });
  }

  /** The hotspot whose rectangle holds logical point (x, y), or null. */
  function hotspotAt(x, y) {
    for (const hotspot of HOTSPOTS) {
      const r = hotspot.rect;
      if (x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height) return hotspot;
    }
    return null;
  }

  /** The hotspot Mira is walking toward, for the renderer's "she's on her way" cue. */
  function walkingTo() { return pendingHotspot; }

  /**
   * Click a hotspot: Mira walks to its walk-to point and, on arrival, the game does
   * what the hotspot does. Clicking another hotspot mid-walk re-targets her at once.
   * Returns false when the game is not in a state that takes clicks (dialogue open
   * is handled by the caller, which advances the line instead).
   */
  function clickHotspot(hotspot) {
    pendingHotspot = hotspot;
    mira.targetX = hotspot.walkTo.x;
    mira.walking = true;
    mira.facing = mira.targetX < mira.x ? -1 : 1;
    return true;
  }

  /** Click empty floor: Mira walks there and does nothing when she arrives. */
  function clickFloor(x) {
    pendingHotspot = null;
    mira.targetX = Math.max(60, Math.min(FIELD.width - 60, x));
    mira.walking = true;
    mira.facing = mira.targetX < mira.x ? -1 : 1;
  }

  /** Put Mira somewhere at once (screenshot staging only — never used in live play). */
  function teleport(x) {
    mira.x = x;
    mira.targetX = x;
    mira.walking = false;
    pendingHotspot = null;
  }

  /**
   * Advance one fixed step. Returns the game action's result when Mira arrives at a
   * hotspot, or null while she is still walking. The caller plays its sound and shows
   * its dialogue.
   */
  function step(dt, onStep) {
    // The room breathes whether or not Mira moves.
    for (const mote of motes) {
      mote.y -= mote.speed * dt;
      mote.phase += dt;
      if (mote.y < 100) { mote.y = 560; mote.x = 120 + random() * 1040; }
    }
    for (const drop of drops) {
      drop.y += drop.speed * dt;
      if (drop.y > 258) { drop.y = 78; drop.x = 84 + random() * 180; }
    }
    if (!mira.walking) return null;
    const dx = mira.targetX - mira.x;
    const distance = Math.abs(dx);
    const move = MIRA.speed * dt;
    if (distance <= Math.max(move, ARRIVE_DISTANCE)) {
      mira.x = mira.targetX;
      mira.walking = false;
      mira.bob = 0;
      const hotspot = pendingHotspot;
      pendingHotspot = null;
      if (hotspot) return game.arriveAt(hotspot.id);
      return null;
    }
    mira.x += Math.sign(dx) * move;
    mira.facing = Math.sign(dx);
    mira.bob += dt * 10;
    mira.stepTimer += dt;
    if (mira.stepTimer > 0.34) {
      mira.stepTimer = 0;
      mira.stepAlternate = !mira.stepAlternate;
      if (onStep) onStep(mira.stepAlternate);
    }
    return null;
  }

  return {
    mira,
    motes,
    drops,
    hotspotAt,
    walkingTo,
    clickHotspot,
    clickFloor,
    teleport,
    step,
    get hoverHotspot() { return hoverHotspot; },
    set hoverHotspot(value) { hoverHotspot = value; },
  };
}
