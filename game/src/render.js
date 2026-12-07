// Everything the eye sees, painted on one canvas with plain 2D calls — no images, no
// fonts from the network, no library. One warm dusk palette (amber, teal, ink), a clear
// focal point in the Great Lantern, and characters who read by silhouette: Mira's red
// scarf, Bram's grey beard and blue coat. Hotspots the player can use carry a small
// pulsing glint, so a first-time player can see what answers back.
import { FIELD, HOTSPOTS, MIRA, PALETTE } from './config.js';

const TAU = Math.PI * 2;

/** A four-point sparkle, the "this answers back" mark on a usable hotspot. */
function drawGlint(ctx, x, y, size, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = PALETTE.hotspot;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
  ctx.restore();
}

function drawWallAndFloor(ctx) {
  // Plank wall, darker toward the edges so the lantern holds the eye.
  const wall = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
  wall.addColorStop(0, '#43352b');
  wall.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 64; y < FIELD.groundY; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }
  for (let x = 160; x < FIELD.width; x += 320) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, FIELD.groundY);
    ctx.stroke();
  }
  // Floor boards.
  const floor = ctx.createLinearGradient(0, FIELD.groundY, 0, FIELD.height);
  floor.addColorStop(0, PALETTE.floorLight);
  floor.addColorStop(1, '#33241a');
  ctx.fillStyle = floor;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let x = 0; x < FIELD.width; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, FIELD.groundY);
    ctx.lineTo(x - 24, FIELD.height);
    ctx.stroke();
  }
  // Woven rug, the room's warm centre.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.ellipse(640, 636, 300, 26, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 636, 262, 19, 0, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 636, 120, 9, 0, 0, TAU);
  ctx.stroke();
}

function drawWindow(ctx, now, drops) {
  const cx = 174;
  const cy = 168;
  // Dusk sky through the round window, amber at the horizon.
  const sky = ctx.createRadialGradient(cx, cy + 70, 10, cx, cy, 112);
  sky.addColorStop(0, PALETTE.skyGlow);
  sky.addColorStop(0.55, '#7a5a44');
  sky.addColorStop(1, PALETTE.sky);
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.arc(cx, cy, 104, 0, TAU);
  ctx.fill();
  // Rooftops and a far steeple, dark against the dusk.
  ctx.fillStyle = '#232c3d';
  ctx.beginPath();
  ctx.moveTo(84, 240);
  ctx.lineTo(120, 196);
  ctx.lineTo(156, 240);
  ctx.lineTo(196, 200);
  ctx.lineTo(232, 240);
  ctx.lineTo(268, 214);
  ctx.lineTo(268, 258);
  ctx.lineTo(84, 258);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(238, 168, 8, 52);
  ctx.beginPath();
  ctx.moveTo(234, 168);
  ctx.lineTo(242, 150);
  ctx.lineTo(250, 168);
  ctx.closePath();
  ctx.fill();
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(220, 235, 255, 0.45)';
  ctx.lineWidth = 1.5;
  for (const drop of drops) {
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x - 2, drop.y + drop.len);
    ctx.stroke();
  }
  // Brass ring and crossbars.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 106, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 104, 0, TAU);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 104, cy);
  ctx.lineTo(cx + 104, cy);
  ctx.moveTo(cx, cy - 104);
  ctx.lineTo(cx, cy + 104);
  ctx.stroke();
  void now;
}

function drawShelf(ctx, flags) {
  // Two shelves, top-left, with jars, books and — until taken — the oil can.
  ctx.fillStyle = '#5d4433';
  ctx.fillRect(330, 150, 240, 12);
  ctx.fillRect(330, 96, 240, 10);
  ctx.fillStyle = '#6d4f38';
  ctx.fillRect(330, 150, 240, 4);
  // Jars and books.
  ctx.fillStyle = '#4fa8a0';
  ctx.fillRect(348, 118, 26, 32);
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(384, 122, 22, 28);
  ctx.fillStyle = '#d9a441';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(470 + i * 12, 112 + i * 2, 9, 38 - i * 2);
  ctx.fillStyle = '#8a6a3f';
  ctx.fillRect(528, 116, 30, 34);
  if (!flags.oilTaken) {
    // The oil can: squat, brass, a spout pointing left, catching the light.
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.roundRect(420, 118, 34, 32, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(420, 128);
    ctx.lineTo(402, 118);
    ctx.lineTo(402, 126);
    ctx.lineTo(420, 136);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(432, 110, 12, 8);
  }
}

function drawClock(ctx, flags, now) {
  const cx = 660;
  const cy = 150;
  // Brass case and cream face.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 66, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#f3e9d2';
  ctx.beginPath();
  ctx.arc(cx, cy, 58, 0, TAU);
  ctx.fill();
  // Tick marks.
  ctx.strokeStyle = '#3a2f28';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * TAU;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * 50, cy - Math.cos(a) * 50);
    ctx.lineTo(cx + Math.sin(a) * 56, cy - Math.cos(a) * 56);
    ctx.stroke();
  }
  // Hands: ten to six while stopped, six o'clock once wound.
  const hourAngle = flags.clockWound ? Math.PI : ((5 + 50 / 60) / 12) * TAU;
  const minuteAngle = flags.clockWound ? 0 : (50 / 60) * TAU;
  ctx.strokeStyle = '#2b211c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(hourAngle) * 28, cy - Math.cos(hourAngle) * 28);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(minuteAngle) * 44, cy - Math.cos(minuteAngle) * 44);
  ctx.stroke();
  // Pendulum, swinging under the face.
  const swing = Math.sin(now * 1.6) * 0.22;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 58);
  ctx.lineTo(cx + Math.sin(swing) * 44, cy + 58 + Math.cos(swing) * 44);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(cx + Math.sin(swing) * 44, cy + 58 + Math.cos(swing) * 44, 10, 0, TAU);
  ctx.fill();
  // Winding hole, empty until the key turns it.
  ctx.fillStyle = '#2b211c';
  ctx.beginPath();
  ctx.arc(cx, cy + 34, 4, 0, TAU);
  ctx.fill();
}

function drawBench(ctx, flags) {
  // The workbench, left, with the wick spool and the stuck drawer beneath.
  ctx.fillStyle = '#6d4f38';
  ctx.fillRect(70, 392, 380, 18);
  ctx.fillStyle = '#54382a';
  ctx.fillRect(84, 410, 14, 182);
  ctx.fillRect(422, 410, 14, 182);
  // Tools on the bench: a hammer, a rag, a small brass gear.
  ctx.fillStyle = '#8a6a3f';
  ctx.fillRect(120, 380, 34, 8);
  ctx.fillRect(132, 376, 8, 16);
  ctx.fillStyle = '#4fa8a0';
  ctx.beginPath();
  ctx.ellipse(210, 388, 26, 8, 0.2, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(400, 384, 12, 0, TAU);
  ctx.stroke();
  // The wick spool, until taken.
  if (!flags.wickTaken) {
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.arc(347, 380, 16, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#8a6a3f';
    ctx.fillRect(340, 362, 14, 36);
    ctx.strokeStyle = '#e8dcc0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(347, 380, 20, 0.4, 2.4);
    ctx.stroke();
  }
  // The drawer: shut and swollen, or open with its key gone.
  ctx.fillStyle = flags.drawerOiled ? '#7a5a44' : '#5d4433';
  ctx.fillRect(118, 472, 180, 92);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(118, 472, 180, 92);
  if (flags.drawerOiled) {
    ctx.fillStyle = '#2b211c';
    ctx.fillRect(126, 480, 164, 76);
    ctx.fillStyle = '#3a2f28';
    ctx.fillRect(126, 480, 164, 10);
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(208, 518, 8, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(208, 518, 3, 0, TAU);
  ctx.fill();
}

function drawDoor(ctx) {
  ctx.fillStyle = '#54382a';
  ctx.fillRect(1092, 196, 140, 396);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(1092, 196, 140, 396);
  ctx.beginPath();
  ctx.moveTo(1092, 320);
  ctx.lineTo(1232, 320);
  ctx.moveTo(1092, 480);
  ctx.lineTo(1232, 480);
  ctx.stroke();
  // A small round window in the door, showing the waiting square.
  ctx.fillStyle = PALETTE.sky;
  ctx.beginPath();
  ctx.arc(1162, 258, 26, 0, TAU);
  ctx.fill();
  ctx.fillStyle = PALETTE.skyGlow;
  ctx.beginPath();
  ctx.arc(1162, 268, 18, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1162, 258, 28, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1214, 430, 8, 0, TAU);
  ctx.fill();
}

function drawLantern(ctx, flags, now) {
  const cx = 925;
  const topY = 96;
  const bodyY = 210;
  // Chain from the ceiling.
  ctx.strokeStyle = '#6d5a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, topY);
  ctx.stroke();
  // The glow, while lit: a warm halo that spills across the wall and floor.
  if (flags.lanternLit) {
    const flicker = 0.85 + Math.sin(now * 7) * 0.05 + Math.sin(now * 13.7) * 0.04;
    const glow = ctx.createRadialGradient(cx, bodyY, 20, cx, bodyY, 340 * flicker);
    glow.addColorStop(0, 'rgba(255, 190, 90, 0.55)');
    glow.addColorStop(0.5, 'rgba(255, 150, 60, 0.18)');
    glow.addColorStop(1, 'rgba(255, 150, 60, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 360, bodyY - 360, 720, 720);
  }
  // Brass cap, glass body, brass base.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(cx - 34, topY + 26);
  ctx.lineTo(cx + 34, topY + 26);
  ctx.lineTo(cx + 22, topY + 52);
  ctx.lineTo(cx - 22, topY + 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = flags.lanternLit ? PALETTE.lanternGlass : '#3d4a55';
  ctx.beginPath();
  ctx.roundRect(cx - 52, topY + 52, 104, 150, 10);
  ctx.fill();
  if (flags.lanternLit) {
    // The flame, a teardrop of light, and the wick beneath it.
    const flame = 0.9 + Math.sin(now * 9) * 0.1;
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(cx, bodyY + 28, 12 * flame, 26 * flame, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = PALETTE.ember;
    ctx.beginPath();
    ctx.ellipse(cx, bodyY + 34, 7, 16, 0, 0, TAU);
    ctx.fill();
  } else if (flags.wickPlaced) {
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(cx - 3, bodyY + 40, 6, 26);
  }
  // Brass ribs and base.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx - 52, topY + 52);
  ctx.lineTo(cx - 52, topY + 202);
  ctx.moveTo(cx + 52, topY + 52);
  ctx.lineTo(cx + 52, topY + 202);
  ctx.moveTo(cx, topY + 52);
  ctx.lineTo(cx, topY + 202);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.roundRect(cx - 58, topY + 202, 116, 18, 6);
  ctx.fill();
  // A pool of light on the floorboards, once lit.
  if (flags.lanternLit) {
    ctx.fillStyle = 'rgba(255, 200, 110, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, FIELD.groundY + 34, 150, 20, 0, 0, TAU);
    ctx.fill();
  }
}

/** Bram, the keeper: tall, blue coat, grey beard, flat cap, idle sway. */
function drawBram(ctx, now) {
  const x = 512;
  const ground = FIELD.groundY;
  const sway = Math.sin(now * 0.8) * 2;
  ctx.save();
  ctx.translate(x + sway, ground);
  // Coat.
  ctx.fillStyle = PALETTE.coat;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-20, -118);
  ctx.quadraticCurveTo(0, -132, 20, -118);
  ctx.lineTo(26, 0);
  ctx.closePath();
  ctx.fill();
  // Belt and buttons.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-24, -52, 48, 6);
  ctx.fillStyle = PALETTE.brass;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(0, -100 + i * 18, 3, 0, TAU);
    ctx.fill();
  }
  // Head, beard and cap.
  ctx.fillStyle = '#d9b48f';
  ctx.beginPath();
  ctx.arc(0, -146, 17, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.moveTo(-14, -140);
  ctx.quadraticCurveTo(0, -108, 14, -140);
  ctx.quadraticCurveTo(8, -128, 0, -130);
  ctx.quadraticCurveTo(-8, -128, -14, -140);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2f4a63';
  ctx.beginPath();
  ctx.arc(0, -158, 17, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-19, -160, 38, 5);
  // One arm, holding a polishing rag.
  ctx.strokeStyle = PALETTE.coat;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(18, -108);
  ctx.lineTo(34, -78);
  ctx.stroke();
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath();
  ctx.arc(36, -74, 7, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** Mira: a small figure who reads by silhouette — dark hair, blue coat, red scarf. */
function drawMira(ctx, mira, now) {
  const x = mira.x;
  const ground = FIELD.groundY;
  const walk = mira.walking ? Math.sin(mira.bob) : 0;
  const lift = mira.walking ? Math.abs(Math.sin(mira.bob)) * 3 : 0;
  ctx.save();
  ctx.translate(x, ground - lift);
  ctx.scale(mira.facing, 1);
  // Legs, stepping while she walks.
  ctx.strokeStyle = '#2b211c';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + walk * 8, 0);
  ctx.moveTo(6, -52);
  ctx.lineTo(6 - walk * 8, 0);
  ctx.stroke();
  // Coat.
  ctx.fillStyle = '#5a7a99';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-13, -58);
  ctx.quadraticCurveTo(0, -66, 13, -58);
  ctx.lineTo(16, 0);
  ctx.closePath();
  ctx.fill();
  // The red scarf, trailing behind her as she walks.
  ctx.fillStyle = PALETTE.scarf;
  const flutter = Math.sin(now * 6) * 3 + (mira.walking ? -6 : 0);
  ctx.beginPath();
  ctx.moveTo(-8, -58);
  ctx.quadraticCurveTo(-26, -52 + flutter, -34, -40 + flutter);
  ctx.quadraticCurveTo(-24, -36, -14, -48);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -60, 12, 6, 0, 0, TAU);
  ctx.fill();
  // Head and hair bun.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(4, -76, 12, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#2b211c';
  ctx.beginPath();
  ctx.arc(2, -80, 12, Math.PI * 0.9, Math.PI * 1.95);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-8, -88, 5, 0, TAU);
  ctx.fill();
  // Arm, reaching slightly toward where she is headed.
  ctx.strokeStyle = '#5a7a99';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(10, -50);
  ctx.lineTo(20, -34 + walk * 3);
  ctx.stroke();
  ctx.restore();
}

/** The hotspot glints: only the ones that still have something to do. */
function drawGlints(ctx, flags, now) {
  const active = (id) => {
    if (id === 'shelf') return !flags.oilTaken;
    if (id === 'wick') return !flags.wickTaken;
    if (id === 'drawer') return !flags.drawerOiled;
    if (id === 'clock') return !flags.clockWound;
    if (id === 'lantern') return !flags.lanternLit;
    return true;
  };
  for (const hotspot of HOTSPOTS) {
    if (!active(hotspot.id)) continue;
    const cx = hotspot.rect.x + hotspot.rect.width / 2;
    const cy = hotspot.rect.y + hotspot.rect.height / 2;
    const pulse = 0.45 + Math.sin(now * 2.4 + cx) * 0.3;
    drawGlint(ctx, cx, cy, 7, pulse);
    drawGlint(ctx, cx - 18, cy + 14, 4, pulse * 0.7);
  }
}

/** The hover ring: a dashed gold outline around the hotspot under the cursor. */
function drawHover(ctx, hotspot) {
  if (!hotspot) return;
  const r = hotspot.rect;
  ctx.save();
  ctx.strokeStyle = PALETTE.hotspot;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.roundRect(r.x - 6, r.y - 6, r.width + 12, r.height + 12, 14);
  ctx.stroke();
  ctx.restore();
}

function drawMotes(ctx, motes, now) {
  ctx.fillStyle = 'rgba(255, 220, 150, 0.5)';
  for (const mote of motes) {
    const twinkle = 0.3 + Math.abs(Math.sin(now + mote.phase)) * 0.5;
    ctx.globalAlpha = twinkle;
    ctx.beginPath();
    ctx.arc(mote.x + Math.sin(now * 0.5 + mote.phase) * 6, mote.y, mote.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawVignette(ctx) {
  const shade = ctx.createRadialGradient(640, 360, 300, 640, 360, 780);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(10,6,4,0.5)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

/** Paint the whole scene: background, things, people, light, then the hover ring. */
export function drawScene(ctx, game, world, now) {
  const flags = game.state.flags;
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawWallAndFloor(ctx);
  drawWindow(ctx, now, world.drops);
  drawShelf(ctx, flags);
  drawClock(ctx, flags, now);
  drawDoor(ctx);
  drawBench(ctx, flags);
  drawLantern(ctx, flags, now);
  drawBram(ctx, now);
  drawMira(ctx, world.mira, now);
  drawMotes(ctx, world.motes, now);
  drawGlints(ctx, flags, now);
  drawHover(ctx, world.hoverHotspot);
  if (flags.lanternLit) {
    // A golden wash over everything, once the lantern burns.
    ctx.fillStyle = 'rgba(255, 190, 90, 0.07)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
  drawVignette(ctx);
}
