// The screenshot scenes behind ?shot=start|play|talk|end. Each one plays the real rules
// forward from a fresh game — taking the oil can, winding the clock, talking to Bram,
// lighting the lantern — by calling the same arriveAt/combine the player uses, only
// teleporting Mira instead of making her walk. So every frame is what a short game
// really looks like, and the same seed always gives the same frame. Every shot shows
// the painted scene with Mira and Bram, the hotspot glints, a dialogue line, and the
// inventory strip with at least two objects in it.
import { HOTSPOTS } from './config.js';

function hotspotById(id) {
  return HOTSPOTS.find((hotspot) => hotspot.id === id);
}

/** Walk to a hotspot at once and do what it does, the way a click would. */
function doHotspot(game, world, id, selected) {
  const hotspot = hotspotById(id);
  world.teleport(hotspot.walkTo.x);
  if (selected) game.state.selectedItem = selected;
  return game.arriveAt(id);
}

/** Clear whatever dialogue is showing, so the next line staged is the one seen. */
function clearDialogue(game) {
  while (game.advanceDialogue()) { /* advance until nobody is speaking */ }
}

/**
 * Set `game` to the named scene (start, play, talk or end; any other name is start).
 * The title banner is hidden in every staged shot, so the room itself is the cover.
 */
export function stageShot(name, game, world) {
  game.state.screen = 'play';
  if (name === 'start') {
    game.startGame();
    // Bram's introduction is the cover's dialogue line; the oil can is already in
    // Mira's pocket, so the strip shows three objects from the first frame.
    game.state.flags.oilTaken = true;
    game.gain('oilcan');
    world.teleport(1080);
    world.hoverHotspot = hotspotById('lantern');
    return { screen: 'play' };
  }

  game.startGame();
  clearDialogue(game);

  // The mid-game chain, played for real: oil can, wick, oil the drawer, take the key.
  doHotspot(game, world, 'shelf');
  clearDialogue(game);
  doHotspot(game, world, 'wick');
  clearDialogue(game);
  doHotspot(game, world, 'drawer', 'oilcan');
  clearDialogue(game);

  if (name === 'play') {
    // Wind the clock: the chime line is showing, Mira stands by the lantern.
    doHotspot(game, world, 'clock', 'key');
    world.teleport(1060);
    world.hoverHotspot = hotspotById('lantern');
    return { screen: 'play' };
  }

  doHotspot(game, world, 'clock', 'key');
  clearDialogue(game);

  if (name === 'talk') {
    // Bram remembers the wound clock and hands over his matches.
    doHotspot(game, world, 'bram');
    world.teleport(1060);
    world.hoverHotspot = hotspotById('bram');
    return { screen: 'play' };
  }

  // The end: Bram's matches, the oiled wick, and the match that lights the lantern.
  doHotspot(game, world, 'bram');
  clearDialogue(game);
  game.state.selectedItem = null;
  game.combine('wick', 'oilcan');
  clearDialogue(game);
  doHotspot(game, world, 'lantern', 'oiledwick');
  clearDialogue(game);
  doHotspot(game, world, 'lantern', 'matchbox');
  world.teleport(1060);
  world.hoverHotspot = hotspotById('lantern');
  return { screen: 'won' };
}
