// The Last Lantern's rules and state, with no drawing and no browser in it: the flags
// Bram remembers, the inventory, the dialogue queue, and every puzzle step. Each action
// returns what happened — dialogue lines, a sound name, items gained or lost, whether the
// lantern is lit — so the caller can react without the state knowing about screens or
// sound. Nothing here touches the DOM, which is what lets the logic tests import it
// straight into Node.
//
// The puzzle chain, in story order (never combine-everything-with-everything):
//   1. Bram asks you to wind the clock.   2. Oil frees the stuck drawer -> brass key.
//   3. The key winds the clock -> Bram, who remembers, hands you his matches.
//   4. Wick + oil can -> oiled wick.      5. Oiled wick into the lantern.
//   6. A struck match lights it -> the festival begins.
import { DIALOGUE, ITEMS, LINES, START_INVENTORY } from './config.js';

/** The sound each kind of moment asks for; the caller plays it, or plays nothing. */
export const SOUND_TAKE = 'take';
export const SOUND_CHIME = 'chime';
export const SOUND_STRIKE = 'strike';
export const SOUND_IGNITE = 'ignite';
export const SOUND_WIN = 'win';
export const SOUND_CLICK = 'click';

function emptyResult() {
  return { dialogue: [], sound: null, gained: [], lost: [], won: false };
}

export function createGame() {
  const state = {
    screen: 'title',
    flags: {
      metBram: false,
      oilTaken: false,
      wickTaken: false,
      drawerOiled: false,
      clockWound: false,
      gotMatches: false,
      wickPlaced: false,
      lanternLit: false,
    },
    inventory: [...START_INVENTORY],
    selectedItem: null,
    dialogue: [],
    steps: 0,
    elapsed: 0,
    startedAt: 0,
  };

  function has(item) { return state.inventory.includes(item); }

  function gain(item) {
    if (!has(item)) {
      state.inventory.push(item);
      return true;
    }
    return false;
  }

  function lose(item) {
    const at = state.inventory.indexOf(item);
    if (at >= 0) state.inventory.splice(at, 1);
  }

  function say(lines) {
    state.dialogue = [...lines];
  }

  /** The first dialogue line showing, or null when nobody is speaking. */
  function currentLine() {
    return state.dialogue.length > 0 ? state.dialogue[0] : null;
  }

  /** Move to the next line; returns the line now showing, or null when done. */
  function advanceDialogue() {
    if (state.dialogue.length > 0) state.dialogue.shift();
    return currentLine();
  }

  /** Begin the game: the title lifts and Bram's introduction plays. */
  function startGame() {
    state.screen = 'play';
    state.startedAt = Date.now();
    say(DIALOGUE.intro);
    state.flags.metBram = true;
    return emptyResult();
  }

  /** Bram's talk lines, picked by what he remembers you doing. */
  function talkToBram() {
    const result = emptyResult();
    const flags = state.flags;
    if (flags.lanternLit) {
      say(DIALOGUE.bramAfterLantern);
    } else if (flags.clockWound && !flags.gotMatches) {
      flags.gotMatches = true;
      gain('matchbox');
      result.gained.push('matchbox');
      result.sound = SOUND_TAKE;
      say(DIALOGUE.bramAfterClock);
    } else if (flags.clockWound) {
      say(DIALOGUE.bramIdle);
    } else {
      say(DIALOGUE.bramBeforeClock);
    }
    return result;
  }

  /** What an inventory item does when used on a hotspot, by the story, not by brute force. */
  function useItemOn(item, hotspot) {
    const result = emptyResult();
    const flags = state.flags;
    if (hotspot === 'drawer') {
      if (item === 'oilcan') {
        if (flags.drawerOiled) {
          say([LINES.oilDrawerAgain]);
        } else {
          flags.drawerOiled = true;
          gain('key');
          result.gained.push('key');
          result.sound = SOUND_CHIME;
          say([LINES.oilDrawer]);
        }
      } else if (item === 'key') say([LINES.wrongKeyDrawer]);
      else say([LINES.wrongGeneric]);
      return result;
    }
    if (hotspot === 'clock') {
      if (item === 'key') {
        if (flags.clockWound) say([LINES.windClockAgain]);
        else {
          flags.clockWound = true;
          result.sound = SOUND_STRIKE;
          say([LINES.windClock]);
        }
      } else if (item === 'oilcan') say([LINES.wrongOilClock]);
      else if (item === 'matchbox') say([LINES.wrongMatchClock]);
      else say([LINES.wrongGeneric]);
      return result;
    }
    if (hotspot === 'lantern') {
      if (item === 'oiledwick') {
        if (flags.wickPlaced) say([LINES.lookLanternWicked]);
        else {
          flags.wickPlaced = true;
          lose('oiledwick');
          result.lost.push('oiledwick');
          result.sound = SOUND_TAKE;
          say([LINES.placeWick]);
        }
      } else if (item === 'matchbox') {
        if (!flags.wickPlaced) say([LINES.needWick]);
        else if (flags.lanternLit) say([LINES.lookLanternWicked]);
        else {
          flags.lanternLit = true;
          state.screen = 'won';
          result.won = true;
          result.sound = SOUND_WIN;
          say(DIALOGUE.win);
        }
      } else if (item === 'oilcan') say([LINES.wrongOilLantern]);
      else if (item === 'key') say([LINES.wrongKeyLantern]);
      else say([LINES.wrongGeneric]);
      return result;
    }
    say([LINES.wrongGeneric]);
    return result;
  }

  /**
   * Mira has walked up to a hotspot: do what it does. When an inventory item is
   * selected, it is used on the hotspot; otherwise the hotspot acts on its own.
   */
  function arriveAt(hotspot) {
    const result = emptyResult();
    const flags = state.flags;
    const selected = state.selectedItem;
    state.steps += 1;
    if (selected && has(selected)) {
      // An item you actually carry is used on the hotspot; anything else is put away
      // and the hotspot acts on its own.
      state.selectedItem = null;
      return useItemOn(selected, hotspot);
    }
    state.selectedItem = null;
    if (hotspot === 'bram') return talkToBram();
    if (hotspot === 'shelf') {
      if (flags.oilTaken) say([LINES.takeOilcanAgain]);
      else {
        flags.oilTaken = true;
        gain('oilcan');
        result.gained.push('oilcan');
        result.sound = SOUND_TAKE;
        say([LINES.takeOilcan]);
      }
      return result;
    }
    if (hotspot === 'wick') {
      if (flags.wickTaken) say([LINES.takeWickAgain]);
      else {
        flags.wickTaken = true;
        gain('wick');
        result.gained.push('wick');
        result.sound = SOUND_TAKE;
        say([LINES.takeWick]);
      }
      return result;
    }
    if (hotspot === 'drawer') {
      say([flags.drawerOiled ? LINES.lookDrawerOpen : LINES.lookDrawerStuck]);
      return result;
    }
    if (hotspot === 'clock') {
      say([flags.clockWound ? LINES.lookClockWound : LINES.lookClockStopped]);
      if (!flags.clockWound) result.sound = SOUND_CLICK;
      return result;
    }
    if (hotspot === 'lantern') {
      if (flags.lanternLit) say([LINES.lookLanternLit]);
      else say([flags.wickPlaced ? LINES.lookLanternWicked : LINES.lookLanternDark]);
      return result;
    }
    if (hotspot === 'window') { say([LINES.lookWindow]); return result; }
    if (hotspot === 'door') { say([LINES.lookDoor]); return result; }
    say([LINES.wrongGeneric]);
    return result;
  }

  /** Combine two inventory items. Only the wick and the oil belong together. */
  function combine(first, second) {
    const result = emptyResult();
    state.steps += 1;
    const pair = [first, second].sort().join('+');
    if (pair === 'oilcan+wick' && has('oilcan') && has('wick')) {
      lose('oilcan');
      lose('wick');
      gain('oiledwick');
      result.lost.push('oilcan', 'wick');
      result.gained.push('oiledwick');
      result.sound = SOUND_CHIME;
      say([LINES.combineWickOil]);
    } else {
      say([LINES.combineOther]);
    }
    state.selectedItem = null;
    return result;
  }

  /** Examine an inventory item: its blurb, in Mira's voice. */
  function lookAtItem(item) {
    const result = emptyResult();
    state.steps += 1;
    const def = ITEMS[item];
    if (def) say([{ who: 'Mira', text: def.blurb }]);
    return result;
  }

  /** The objective line the top of the screen shows, from the flags. */
  function objective() {
    const flags = state.flags;
    if (flags.lanternLit) return 'The Great Lantern burns — ring the bell, the festival is ours!';
    if (flags.wickPlaced) return 'The wick is ready. Find a flame — Bram keeps the matches.';
    if (flags.clockWound) return 'The clock sings again. Ask Bram what comes next.';
    if (flags.drawerOiled) return 'The clock key is yours. Wind the old clock.';
    if (flags.oilTaken) return 'Oil in hand. Free the stuck drawer under the bench.';
    return 'Wind the old clock before six — start by talking to Bram.';
  }

  return {
    state,
    has,
    gain,
    lose,
    currentLine,
    advanceDialogue,
    startGame,
    talkToBram,
    arriveAt,
    combine,
    lookAtItem,
    objective,
  };
}
