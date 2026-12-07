// Regenerate the 4 dossier screenshots from the real rendered game.
// Run: node tests/shots.mjs   (from the entry dir; serves game/ on :8093 itself)
// 1280x800 JPEG, seed 7, waits for window.__shotReady. Fails if any shot >256 KiB.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { statSync } from 'node:fs';
const require = createRequire('/home/hatch/workspace/makefun/.pw/node_modules/playwright-core/package.json');
const { chromium } = require('playwright-core');

const SHELL = '/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell';
const SHOTS = [
  ['1-start.jpg', '?shot=start&seed=7'],
  ['2-play.jpg', '?shot=play&seed=7'],
  ['3-talk.jpg', '?shot=talk&seed=7'],
  ['4-end.jpg', '?shot=end&seed=7'],
];
const server = spawn('node', ['serve.ts', '--port', '8093'], { cwd: process.cwd(), stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));
const browser = await chromium.launch({ executablePath: SHELL, args: ['--no-sandbox'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('pageerror', (err) => console.log('pageerror:', String(err)));
  for (const [name, query] of SHOTS) {
    await page.goto(`http://localhost:8093/index.html${query}`);
    await page.waitForFunction(() => window.__shotReady, null, { timeout: 10000 });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `screenshots/${name}`, type: 'jpeg', quality: 80 });
    const bytes = statSync(`screenshots/${name}`).size;
    console.log(`${name}: ${bytes} bytes${bytes > 262144 ? '  OVER 256 KiB!' : ''}`);
    if (bytes > 262144) process.exitCode = 1;
  }
} finally {
  await browser.close();
  server.kill();
}
