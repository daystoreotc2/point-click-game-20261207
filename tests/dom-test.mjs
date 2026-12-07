// DOM tests for The Last Lantern: the real game in real Chromium (Playwright headless
// shell), clicking the canvas the way a player does. Run: node tests/dom-test.mjs
// (from the entry dir; serves game/ on :8092 itself)
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire('/home/hatch/workspace/makefun/.pw/node_modules/playwright-core/package.json');
const { chromium } = require('playwright-core');

const SHELL = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';

let passed = 0;
let failed = 0;
function check(name, condition) {
  if (condition) { passed += 1; console.log(`  ok  ${name}`); }
  else { failed += 1; console.log(`FAIL  ${name}`); }
}

const server = spawn('node', ['serve.ts', '--port', '8092'], { cwd: process.cwd(), stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));
const browser = await chromium.launch({ executablePath: SHELL, args: ['--no-sandbox'] });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', (err) => errors.push(String(err)));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });

  await page.goto('http://localhost:8092/index.html?seed=7');
  await page.waitForTimeout(500);
  check('title banner shows', await page.locator('#title h1').isVisible());
  check('objective line shows', (await page.locator('#objective').textContent()).includes('Light the Great Lantern'));
  check('inventory starts with two objects', await page.locator('#inventory .slot:not(.empty)').count() === 2);

  // Click anywhere to begin: Bram's introduction should speak.
  await page.mouse.click(640, 400);
  await page.waitForTimeout(300);
  check('intro dialogue shows', await page.locator('#dialogue').isVisible());
  check('intro line is Bram', (await page.locator('#speaker').textContent()) === 'Bram');
  // Advance the three intro lines.
  for (let i = 0; i < 3; i += 1) {
    await page.mouse.click(640, 600);
    await page.waitForTimeout(150);
  }
  check('intro clears after three advances', await page.locator('#dialogue').isHidden());

  // Canvas is letterboxed: logical 1280x720 at scale 1, offset 40px down.
  const clickLogical = async (x, y) => page.mouse.click(x, y + 40);
  // Walk to the shelf (logical centre 450,139) and take the oil can.
  await clickLogical(450, 139);
  await page.waitForFunction(() => window.__game.state.inventory.includes('oilcan'), null, { timeout: 8000 });
  check('oil can taken after walking to the shelf', true);
  await page.waitForTimeout(400);
  check('take line shows', (await page.locator('#line').textContent()).includes('oil can'));
  check('inventory now holds three objects', await page.locator('#inventory .slot:not(.empty)').count() === 3);
  await page.mouse.click(640, 600);
  await page.waitForTimeout(150);

  // Select the oil can (keyboard 3) and use it on the drawer (logical 208,566).
  await page.keyboard.press('3');
  await page.waitForTimeout(200);
  check('oil can selected', await page.locator('#inventory .slot.selected').count() === 1);
  await clickLogical(208, 526);
  await page.waitForFunction(() => window.__game.state.flags.drawerOiled, null, { timeout: 8000 });
  check('drawer oiled and key gained', await page.evaluate(() => window.__game.state.inventory.includes('key')));
  await page.mouse.click(640, 600);
  await page.waitForTimeout(150);

  // Hovering the clock shows the Use verb in the cursor tag.
  await page.mouse.move(660, 150 + 40);
  await page.waitForTimeout(200);
  check('cursor tag names the clock', (await page.locator('#cursor').textContent()).includes('The old clock'));

  // All four shot scenes stage without errors.
  for (const shot of ['start', 'play', 'talk', 'end']) {
    await page.goto(`http://localhost:8092/index.html?shot=${shot}&seed=7`);
    await page.waitForFunction(() => window.__shotReady, null, { timeout: 10000 });
    check(`shot ${shot} stages`, true);
  }
  await page.goto('http://localhost:8092/index.html?shot=end&seed=7');
  await page.waitForFunction(() => window.__shotReady, null, { timeout: 10000 });
  check('end shot has the lantern lit', await page.evaluate(() => window.__game.state.flags.lanternLit));
  check('end shot shows a win line', (await page.locator('#line').textContent()).includes('Great Lantern burns again'));
  check('end shot inventory holds objects', (await page.locator('#inventory .slot:not(.empty)').count()) >= 2);

  check('no page errors', errors.length === 0);
  if (errors.length > 0) console.log('  errors:', errors.slice(0, 5));
} finally {
  await browser.close();
  server.kill();
}

console.log(`\ndom: ${passed} passed, ${failed} failed`);
process.exitCode = failed === 0 ? 0 : 1;
