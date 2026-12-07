// Logic tests for The Last Lantern: the pure rules in game/src/state.js, run in Node
// with no browser. Run: node tests/logic-test.mjs   (from the entry dir)
import { createGame } from '../game/src/state.js';

let passed = 0;
let failed = 0;
function check(name, condition) {
  if (condition) { passed += 1; console.log(`  ok  ${name}`); }
  else { failed += 1; console.log(`FAIL  ${name}`); }
}

function freshGame() {
  const game = createGame();
  game.startGame();
  while (game.advanceDialogue()) { /* skip the introduction */ }
  return game;
}

console.log('start');
{
  const game = freshGame();
  check('starts with notebook and locket', game.state.inventory.join(',') === 'notebook,locket');
  check('objective asks to wind the clock', game.objective().includes('Wind the old clock'));
  check('clock starts unwound, lantern dark', !game.state.flags.clockWound && !game.state.flags.lanternLit);
}

console.log('guards: wrong order does nothing useful');
{
  const game = freshGame();
  game.state.selectedItem = 'key';
  const noKey = game.arriveAt('clock');
  check('clock without the key stays stopped', !game.state.flags.clockWound && game.currentLine().text.includes('Ten to six'));
  const noWick = game.arriveAt('lantern');
  check('lantern without a wick stays dark', !game.state.flags.lanternLit);
  game.state.selectedItem = 'matchbox';
  const noMatch = game.arriveAt('lantern');
  check('no matchbox yet: lantern still dark', !game.state.flags.lanternLit && game.currentLine().text.includes('fresh wick'));
  const bad = game.combine('notebook', 'locket');
  check('notebook + locket do not combine', game.state.inventory.join(',') === 'notebook,locket' && game.currentLine().text.includes('don’t belong together'));
  const stuck = game.arriveAt('drawer');
  check('drawer without oil stays stuck, no key', !game.state.flags.drawerOiled && !game.has('key') && game.currentLine().text.includes('Stuck fast'));
}

console.log('Bram remembers what you did');
{
  const game = freshGame();
  const before = game.arriveAt('bram');
  check('before the clock, Bram asks for winding and gives no matches', !game.has('matchbox') && game.currentLine().text.includes('The clock, Mira'));
  game.state.flags.clockWound = true;
  const after = game.arriveAt('bram');
  check('after the clock, Bram hands over his matches', game.has('matchbox') && game.currentLine().text.includes('There she sings'));
  const again = game.arriveAt('bram');
  check('a second talk gives no second matchbox', game.state.inventory.filter((i) => i === 'matchbox').length === 1 && game.currentLine().text.includes('Wind the clock'));
}

console.log('full win chain, played the way a player plays it');
{
  const game = freshGame();
  let r = game.arriveAt('shelf');
  check('take the oil can', game.has('oilcan') && r.sound === 'take');
  r = game.arriveAt('wick');
  check('take the wick', game.has('wick'));
  game.state.selectedItem = 'oilcan';
  r = game.arriveAt('drawer');
  check('oil frees the drawer and yields the key', game.state.flags.drawerOiled && game.has('key') && r.sound === 'chime');
  game.state.selectedItem = 'key';
  r = game.arriveAt('clock');
  check('the key winds the clock', game.state.flags.clockWound && r.sound === 'strike');
  check('objective now points at Bram', game.objective().includes('Ask Bram'));
  r = game.arriveAt('bram');
  check('Bram gives the matches', game.has('matchbox'));
  r = game.combine('wick', 'oilcan');
  check('wick + oil becomes an oiled wick', game.has('oiledwick') && !game.has('wick') && !game.has('oilcan'));
  game.state.selectedItem = 'oiledwick';
  r = game.arriveAt('lantern');
  check('the oiled wick goes into the lantern', game.state.flags.wickPlaced && !game.has('oiledwick'));
  game.state.selectedItem = 'matchbox';
  r = game.arriveAt('lantern');
  check('the match lights the lantern and wins', game.state.flags.lanternLit && game.state.screen === 'won' && r.won && r.sound === 'win');
  check('win dialogue plays', game.state.dialogue[0].text.includes('Great Lantern burns again'));
  check('objective celebrates', game.objective().includes('festival is ours'));
}

console.log('examine and dialogue');
{
  const game = freshGame();
  const look = game.lookAtItem('locket');
  check('the locket has a story', game.currentLine().text.includes('Mother'));
  game.arriveAt('window');
  const first = game.currentLine();
  check('looking at the window speaks a line', first && first.text.includes('Rain on the glass'));
  game.advanceDialogue();
  check('advancing clears the line', game.currentLine() === null);
  check('steps count the actions', game.state.steps >= 2);
}

console.log(`\nlogic: ${passed} passed, ${failed} failed`);
process.exitCode = failed === 0 ? 0 : 1;
