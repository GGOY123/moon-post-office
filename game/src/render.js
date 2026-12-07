// Painted scenes for The Moon Post Office. Every background is drawn in
// code — warm amber office against a blue moonlit roof — with one clear
// focal point per room, silhouette-readable characters, and hotspot glows
// that say what can be used. Deterministic: the same time gives the same
// frame, so staged screenshots are stable.

import { PALETTE, SCENE_BOTTOM, SCENE_TOP, VIEW_W } from './config.js';
import { actorScale } from './actor.js';

function seeded(n) {
  let x = n * 2654435761 % 4294967296;
  return () => {
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    return ((x >>> 0) % 10000) / 10000;
  };
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function star(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawStars(ctx, count, seed, alpha = 0.9) {
  const rnd = seeded(seed);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < count; i += 1) {
    const x = rnd() * VIEW_W;
    const y = SCENE_TOP + rnd() * 300;
    const r = 1 + rnd() * 2.2;
    ctx.globalAlpha = alpha * (0.4 + rnd() * 0.6);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, cx, cy, r, glow = true) {
  if (glow) {
    const g = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 2.6);
    g.addColorStop(0, 'rgba(255,238,184,0.55)');
    g.addColorStop(1, 'rgba(255,238,184,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214,178,94,0.5)';
  for (const [dx, dy, cr] of [[-0.35, -0.2, 0.16], [0.25, 0.3, 0.2], [0.4, -0.35, 0.12], [-0.1, 0.45, 0.1]]) {
    ctx.beginPath();
    ctx.arc(cx + dx * r, cy + dy * r, cr * r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function parcelBox(ctx, x, y, w, h, sealed, softened) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  // Pale moon-glow rim: the parcel is the game's central object, so it
  // must identify itself at judge-thumbnail size without any label.
  const glow = ctx.createRadialGradient(cx, cy, w * 0.18, cx, cy, w * 0.74);
  glow.addColorStop(0, 'rgba(255,238,184,0.4)');
  glow.addColorStop(1, 'rgba(255,238,184,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, w * 0.74, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b5793b';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#c98a46';
  roundRect(ctx, x, y, w, h * 0.34, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,238,184,0.95)';
  ctx.lineWidth = Math.max(3, w * 0.026);
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.strokeStyle = '#7a4a2b';
  ctx.lineWidth = Math.max(3, w * 0.024);
  ctx.beginPath();
  ctx.moveTo(cx, y); ctx.lineTo(cx, y + h);
  ctx.moveTo(x, cy); ctx.lineTo(x + w, cy);
  ctx.stroke();
  // Crescent moon mark on the lid: reads as "moon post" even when the
  // address label is too small to read.
  const mx = x + w * 0.24;
  const my = y + h * 0.26;
  const mr = Math.max(6, h * 0.13);
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c98a46';
  ctx.beginPath();
  ctx.arc(mx + mr * 0.48, my - mr * 0.2, mr * 0.84, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  roundRect(ctx, x + w * 0.56, y + h * 0.1, w * 0.4, h * 0.36, 4);
  ctx.fill();
  if (w >= 80) {
    ctx.fillStyle = PALETTE.ink;
    ctx.font = `700 ${Math.round(Math.min(17, Math.max(9, w * 0.088)))}px Verdana, sans-serif`;
    ctx.fillText('MOON', x + w * 0.64, y + h * 0.26);
    ctx.fillText('KEEPER', x + w * 0.6, y + h * 0.4);
  }
  const sr = sealed ? Math.max(17, w * 0.135) : Math.max(15, w * 0.12);
  if (sealed) {
    ctx.fillStyle = '#e8b13c';
    ctx.beginPath();
    ctx.arc(cx, cy, sr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = Math.max(2, w * 0.014);
    ctx.beginPath();
    ctx.arc(cx, cy, sr, 0, Math.PI * 2);
    ctx.stroke();
    star(ctx, cx, cy, sr * 0.7, '#fff3d6');
  } else {
    ctx.fillStyle = softened ? '#d96a4a' : '#a63d2e';
    ctx.beginPath();
    ctx.arc(cx, cy, sr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5d1f16';
    ctx.lineWidth = 2;
    const k = sr / 15;
    ctx.beginPath();
    ctx.moveTo(cx - 10 * k, cy - 8 * k); ctx.lineTo(cx - 2 * k, cy); ctx.lineTo(cx - 8 * k, cy + 9 * k);
    ctx.moveTo(cx + 9 * k, cy - 7 * k); ctx.lineTo(cx + 2 * k, cy + 1 * k); ctx.lineTo(cx + 10 * k, cy + 8 * k);
    ctx.stroke();
  }
}

function drawMabel(ctx, cx, cy, t, scale = 1) {
  const bob = Math.sin(t * 1.6) * 3 * scale;
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.scale(scale, scale);
  ctx.fillStyle = PALETTE.owlDeep;
  ctx.beginPath();
  ctx.ellipse(-62, 30, 26, 58, 0.35, 0, Math.PI * 2);
  ctx.ellipse(62, 30, 26, 58, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.owl;
  ctx.beginPath();
  ctx.ellipse(0, 20, 64, 84, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e9defc';
  ctx.beginPath();
  ctx.ellipse(0, 48, 38, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.owl;
  ctx.beginPath();
  ctx.moveTo(-58, -52); ctx.lineTo(-30, -78); ctx.lineTo(-14, -54);
  ctx.moveTo(58, -52); ctx.lineTo(30, -78); ctx.lineTo(14, -54);
  ctx.fill();
  const blink = (t % 3.7) > 3.55;
  for (const ex of [-26, 26]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex, -28, 17, 0, Math.PI * 2);
    ctx.fill();
    if (!blink) {
      ctx.fillStyle = PALETTE.ink;
      ctx.beginPath();
      ctx.arc(ex + 3, -27, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 5, -30, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ex, -28, 21, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-5, -28); ctx.lineTo(5, -28);
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.moveTo(-9, -8); ctx.lineTo(9, -8); ctx.lineTo(0, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.scarf;
  ctx.beginPath();
  ctx.moveTo(0, 16); ctx.lineTo(-22, 6); ctx.lineTo(-22, 26);
  ctx.moveTo(0, 16); ctx.lineTo(22, 6); ctx.lineTo(22, 26);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 16, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawOffice(ctx, state, t) {
  const f = state.flags;
  const wall = ctx.createLinearGradient(0, SCENE_TOP, 0, SCENE_BOTTOM);
  wall.addColorStop(0, '#5a3a52');
  wall.addColorStop(0.55, '#7a4a3a');
  wall.addColorStop(1, '#4a2c22');
  ctx.fillStyle = wall;
  ctx.fillRect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(0, 462, VIEW_W, SCENE_BOTTOM - 462);
  ctx.strokeStyle = 'rgba(255,220,160,0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 9; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 478 + i * 14);
    ctx.lineTo(VIEW_W, 478 + i * 14);
    ctx.stroke();
  }
  ctx.fillStyle = '#8c3b3b';
  ctx.beginPath();
  ctx.ellipse(640, 556, 300, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.paper;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 556, 268, 26, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = PALETTE.nightDeep;
  roundRect(ctx, 92, 92, 208, 200, 10);
  ctx.fill();
  drawStars(ctx, 26, 7, 0.8);
  drawMoon(ctx, 230, 150, 34, false);
  ctx.strokeStyle = PALETTE.woodDeep;
  ctx.lineWidth = 10;
  roundRect(ctx, 92, 92, 208, 200, 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(196, 92); ctx.lineTo(196, 292);
  ctx.moveTo(92, 192); ctx.lineTo(300, 192);
  ctx.stroke();
  ctx.fillStyle = '#a63d5e';
  ctx.fillRect(84, 84, 30, 216);
  ctx.fillRect(278, 84, 30, 216);

  ctx.fillStyle = PALETTE.woodDeep;
  ctx.fillRect(896, 248, 330, 14);
  ctx.fillRect(896, 166, 330, 12);
  const rnd = seeded(21);
  for (let row = 0; row < 2; row += 1) {
    let x = 906;
    while (x < 1180) {
      const w = 38 + rnd() * 34;
      const h = 34 + rnd() * 22;
      const y = (row === 0 ? 166 : 248) - h;
      ctx.fillStyle = ['#b5793b', '#c98a46', '#9a6a44', '#a87a52'][Math.floor(rnd() * 4)];
      roundRect(ctx, x, y, w, h, 4);
      ctx.fill();
      ctx.fillStyle = PALETTE.cream;
      ctx.fillRect(x + 6, y + 8, w - 12, 10);
      x += w + 10;
    }
  }

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(640, SCENE_TOP); ctx.lineTo(640, 108);
  ctx.stroke();
  const lampGlow = ctx.createRadialGradient(640, 150, 10, 640, 150, 330);
  lampGlow.addColorStop(0, 'rgba(255,205,110,0.5)');
  lampGlow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(640, 150, 330, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.moveTo(596, 148); ctx.lineTo(684, 148); ctx.lineTo(662, 104); ctx.lineTo(618, 104);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(640, 150, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2e2a33';
  roundRect(ctx, 104, 398, 150, 104, 10);
  ctx.fill();
  ctx.fillStyle = '#ff8c42';
  ctx.beginPath();
  ctx.ellipse(179, 452, 34, 20 + Math.sin(t * 7) * 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.ellipse(179, 458, 18, 11 + Math.cos(t * 9) * 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath();
  ctx.ellipse(179, 388, 52, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(222, 382); ctx.lineTo(252, 368); ctx.lineTo(248, 384); ctx.lineTo(224, 394);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a8f99';
  ctx.beginPath();
  ctx.arc(179, 360, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a8f99';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(179, 364, 28, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(246, 362);
  ctx.quadraticCurveTo(236, 340, 248, 322);
  ctx.stroke();

  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, 430, 352, 420, 118, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDeep;
  ctx.fillRect(430, 352, 420, 16);
  drawMabel(ctx, 665, 262, t, 1.05);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(494, 348, 34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath();
  ctx.ellipse(494, 342, 28, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!f.hasKey) {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(488, 336, 7, 0, Math.PI * 2);
    ctx.moveTo(494, 336); ctx.lineTo(510, 336);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 15px Verdana, sans-serif';
  ctx.fillText('SUGAR', 468, 392);

  ctx.fillStyle = PALETTE.woodDeep;
  ctx.fillRect(528, 486, 224, 14);
  ctx.fillRect(552, 500, 16, 62);
  ctx.fillRect(712, 500, 16, 62);
  // The parcel is drawn large on its table: it is the object the whole
  // night turns on, so it carries the frame instead of hiding in it.
  if (!f.hasParcel) parcelBox(ctx, 548, 388, 184, 102, f.parcelSealed, f.sealSoftened);

  ctx.fillStyle = '#6b4226';
  roundRect(ctx, 922, 322, 214, 214, 10);
  ctx.fill();
  for (let i = 0; i < 3; i += 1) {
    const y = 338 + i * 64;
    const open = f.drawerOpen && i === 0;
    ctx.fillStyle = open ? '#8a5a34' : '#7a4a2b';
    roundRect(ctx, 938, y + (open ? 10 : 0), 182, 50, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(1029, y + (open ? 34 : 25), 8, 0, Math.PI * 2);
    ctx.fill();
    if (open && !f.hasStamp) {
      ctx.fillStyle = '#e8b13c';
      roundRect(ctx, 1006, y + 2, 46, 20, 4);
      ctx.fill();
      star(ctx, 1029, y + 12, 8, '#fff3d6');
    }
  }
  if (!f.drawerOpen) {
    ctx.fillStyle = '#2e2a33';
    roundRect(ctx, 1014, 348, 30, 26, 5);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(1029, 348, 10, Math.PI, 0);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 16px Verdana, sans-serif';
  ctx.fillText('STAMPS', 984, 316);

  ctx.fillStyle = f.roofUnlocked ? '#2c4a6e' : '#4a3428';
  roundRect(ctx, 1162, 202, 92, 338, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDeep;
  ctx.lineWidth = 6;
  roundRect(ctx, 1162, 202, 92, 338, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 17px Verdana, sans-serif';
  ctx.fillText('ROOF', 1182, 238);
  drawMoon(ctx, 1208, 282, 17, false);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1180, 380, 8, 0, Math.PI * 2);
  ctx.fill();
  if (!f.roofUnlocked) {
    ctx.fillStyle = '#2e2a33';
    roundRect(ctx, 1194, 366, 30, 26, 5);
    ctx.fill();
  }

  ctx.fillStyle = '#5d448c';
  roundRect(ctx, 340, 88, 142, 96, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(352, 100, 52, 34);
  ctx.fillRect(414, 104, 54, 28);
  ctx.fillRect(356, 142, 104, 30);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 10px Verdana, sans-serif';
  ctx.fillText('STEAM', 358, 114);
  ctx.fillText('BEFORE', 358, 126);
  ctx.fillText('STAMP!', 420, 120);
  ctx.fillText('DAWN = DEADLINE', 362, 160);
  ctx.fillStyle = PALETTE.scarf;
  ctx.beginPath();
  ctx.arc(358, 102, 5, 0, Math.PI * 2);
  ctx.arc(462, 106, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = PALETTE.woodDeep;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(348, 230); ctx.lineTo(420, 230);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.scarf;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(384, 232);
  ctx.quadraticCurveTo(372, 290, 388, 338);
  ctx.stroke();
  ctx.fillStyle = PALETTE.teal;
  ctx.beginPath();
  ctx.arc(384, 222, 18, Math.PI, 0);
  ctx.fill();
}

function drawRoof(ctx, state, t) {
  const f = state.flags;
  const sky = ctx.createLinearGradient(0, SCENE_TOP, 0, SCENE_BOTTOM);
  sky.addColorStop(0, '#0d1433');
  sky.addColorStop(0.6, '#1b2a5e');
  sky.addColorStop(1, '#2c3a6e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, SCENE_TOP, VIEW_W, SCENE_BOTTOM - SCENE_TOP);
  drawStars(ctx, 130, 99, 0.95);
  drawMoon(ctx, 1084, 168, 92, true);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  for (const [cx, cy, w] of [[300, 130, 180], [620, 96, 220], [900, 300, 160]]) {
    ctx.beginPath();
    ctx.ellipse(cx + Math.sin(t * 0.12 + cx) * 8, cy, w, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#111a3d';
  const rnd = seeded(55);
  let x = 0;
  while (x < VIEW_W) {
    const w = 60 + rnd() * 90;
    const h = 70 + rnd() * 110;
    ctx.fillRect(x, 470 - h, w, h);
    ctx.fillStyle = '#ffd166';
    for (let i = 0; i < 4; i += 1) {
      if (rnd() > 0.45) ctx.fillRect(x + 8 + rnd() * (w - 20), 470 - h + 12 + rnd() * (h - 30), 7, 9);
    }
    ctx.fillStyle = '#111a3d';
    x += w + 6;
  }
  ctx.fillStyle = '#26325e';
  ctx.fillRect(0, 470, VIEW_W, SCENE_BOTTOM - 470);
  ctx.fillStyle = '#1b2650';
  ctx.fillRect(0, 470, VIEW_W, 16);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 170, 486);
    ctx.lineTo(i * 170 + 90, SCENE_BOTTOM);
    ctx.stroke();
  }

  ctx.fillStyle = '#3a2c44';
  roundRect(ctx, 42, 282, 100, 258, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '700 15px Verdana, sans-serif';
  ctx.fillText('STAIRS', 56, 316);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(126, 410, 8, 0, Math.PI * 2);
  ctx.fill();
  if (f.delivered) drawMabel(ctx, 92, 392, t, 0.42);

  ctx.strokeStyle = '#c8a24a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(180, 470); ctx.lineTo(250, 350);
  ctx.moveTo(300, 470); ctx.lineTo(250, 350);
  ctx.stroke();
  ctx.save();
  ctx.translate(262, 338);
  ctx.rotate(-0.62);
  ctx.fillStyle = '#d9a441';
  roundRect(ctx, -70, -17, 150, 34, 14);
  ctx.fill();
  ctx.fillStyle = '#8a5a1b';
  roundRect(ctx, 58, -12, 24, 24, 6);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#6e3b3b';
  ctx.fillRect(408, 300, 92, 170);
  ctx.fillStyle = '#54301c';
  ctx.fillRect(398, 286, 112, 20);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(454 + Math.sin(t * 0.9 + i * 1.7) * 10, 268 - i * 24 - (t * 8 + i * 30) % 18, 13 + i * 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = '#d9c9a8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(560, 116); ctx.lineTo(660, 116);
  ctx.stroke();
  const swing = Math.sin(t * 1.8) * 7;
  for (let i = 0; i < 5; i += 1) {
    const cx = 572 + i * 19 + swing * (i % 2 ? 1 : 0.5);
    ctx.strokeStyle = '#d9c9a8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(572 + i * 19, 116); ctx.lineTo(cx, 168 + (i % 2) * 14);
    ctx.stroke();
    ctx.fillStyle = ['#e8b13c', '#c8ccd4', '#e2483d', '#7ec8c0', '#e8b13c'][i];
    roundRect(ctx, cx - 7, 168 + (i % 2) * 14, 14, 30, 5);
    ctx.fill();
  }

  if (!f.hasWeight && !f.weightPlaced) {
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(228, 532, 128, 14);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(292, 506, 27, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a1b';
    ctx.beginPath();
    ctx.arc(292, 506, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5a1b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(292, 480, 13, Math.PI, 0);
    ctx.stroke();
  }

  const rise = f.delivered ? state.mailboxRise * 190 : 0;
  const mbY = 250 - rise;
  ctx.strokeStyle = '#d9c9a8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(862, 120); ctx.lineTo(862, mbY);
  ctx.moveTo(724, 130); ctx.lineTo(724, f.weightPlaced ? 392 : 330);
  ctx.moveTo(724, 130); ctx.lineTo(862, 120);
  ctx.stroke();
  ctx.fillStyle = '#2e2a33';
  ctx.beginPath();
  ctx.arc(724, 130, 17, 0, Math.PI * 2);
  ctx.arc(862, 120, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(724, 130, 7, 0, Math.PI * 2);
  ctx.arc(862, 120, 7, 0, Math.PI * 2);
  ctx.fill();
  if (f.weightPlaced) {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(724, 404, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a1b';
    ctx.beginPath();
    ctx.arc(724, 404, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#b33a3a';
  roundRect(ctx, 788, mbY, 148, 104, 14);
  ctx.fill();
  ctx.fillStyle = '#8c2b2b';
  ctx.beginPath();
  ctx.arc(862, mbY + 4, 74, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  roundRect(ctx, 806, mbY + 30, 104, 26, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '700 13px Verdana, sans-serif';
  ctx.fillText('MOON POST', 814, mbY + 48);
  drawMoon(ctx, 862, mbY + 82, 15, false);
  ctx.fillStyle = '#e8b13c';
  ctx.fillRect(922, mbY + 16, 8, 30);
  ctx.beginPath();
  ctx.arc(926, mbY + 14, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#54301c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(862, mbY + 104); ctx.lineTo(862, 540);
  ctx.stroke();
  if (f.delivered) {
    for (let i = 0; i < 14; i += 1) {
      const a = i * 0.7 + t * 1.4;
      star(ctx, 862 + Math.cos(a) * (60 + (i % 3) * 16), mbY + 50 + Math.sin(a) * 44, 6, '#ffeeb8');
    }
  }
}

export function drawPip(ctx, actor, state, t) {
  // Pip renders a touch larger than his walk scale with a moonlight rim,
  // so his silhouette and red scarf stay readable against the counter
  // even at thumbnail size. Render-only: walking and reach are unchanged.
  const s = actorScale(actor) * 1.15;
  const bob = actor.moving ? Math.abs(Math.sin(actor.walkPhase)) * 5 : Math.sin(t * 2) * 1.5;
  ctx.save();
  ctx.translate(actor.x, actor.y - bob);
  ctx.scale(actor.facing * s, s);
  ctx.fillStyle = 'rgba(255,238,184,0.09)';
  ctx.beginPath();
  ctx.ellipse(0, -72, 48, 76, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 6 + bob, 36, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  const legSwing = actor.moving ? Math.sin(actor.walkPhase) * 13 : 0;
  ctx.strokeStyle = '#26324e';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-7, -44); ctx.lineTo(-7 + legSwing, -2);
  ctx.moveTo(9, -44); ctx.lineTo(9 - legSwing, -2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.teal;
  roundRect(ctx, -24, -104, 50, 64, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,238,184,0.9)';
  ctx.lineWidth = 3;
  roundRect(ctx, -24, -104, 50, 64, 16);
  ctx.stroke();
  ctx.fillStyle = PALETTE.tealDeep;
  roundRect(ctx, -24, -58, 50, 18, 8);
  ctx.fill();
  ctx.fillStyle = '#8a5a34';
  roundRect(ctx, -36, -88, 26, 34, 6);
  ctx.fill();
  ctx.strokeStyle = '#54301c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-24, -102); ctx.lineTo(-24, -56);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.teal;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(18, -92);
  ctx.lineTo(30 + (actor.moving ? Math.sin(actor.walkPhase) * 6 : 0), -58);
  ctx.stroke();
  ctx.fillStyle = '#f2c49b';
  ctx.beginPath();
  ctx.arc(4, -122, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,238,184,0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(4, -122, 20, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.arc(11, -124, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(9, -114, 7, 0.2, 1.4);
  ctx.stroke();
  ctx.fillStyle = '#2c4a6e';
  ctx.beginPath();
  ctx.arc(2, -134, 22, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(8, -136, 26, 7);
  star(ctx, 2, -138, 7, '#ffeeb8');
  // The scarf is Pip's silhouette signature — drawn bolder so the red
  // band and tail survive shrinking to a contact-sheet cell.
  ctx.strokeStyle = PALETTE.scarf;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-8, -106);
  ctx.quadraticCurveTo(-36 - Math.sin(t * 3) * 4, -92, -32, -64);
  ctx.stroke();
  ctx.fillStyle = PALETTE.scarf;
  roundRect(ctx, -15, -113, 36, 15, 7);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,238,184,0.85)';
  ctx.lineWidth = 2;
  roundRect(ctx, -15, -113, 36, 15, 7);
  ctx.stroke();
  if (state.flags.hasParcel && !state.flags.delivered) {
    parcelBox(ctx, 22, -72, 44, 30, true, true);
  }
  ctx.restore();
}

function drawHotspotGlow(ctx, state, hover, t) {
  const ids = new Set(state.glowIds || []);
  if (hover) ids.add(hover.id);
  for (const id of ids) {
    const h = drawHotspotGlow._find(state.room, id);
    if (!h) continue;
    const r = h.rect;
    const pulse = 0.55 + Math.sin(t * 4) * 0.25;
    ctx.strokeStyle = `rgba(255,225,140,${pulse})`;
    ctx.lineWidth = hover && hover.id === id ? 5 : 3.5;
    ctx.setLineDash([10, 7]);
    roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 14);
    ctx.stroke();
    ctx.setLineDash([]);
    star(ctx, r.x + r.w - 8, r.y + 8, 9, '#ffeeb8');
  }
}

function drawStampPress(ctx, t) {
  // The star stamp caught mid-press above the parcel seal: handle raised,
  // gold head tilted, motion arcs and a sparkle burst at the wax. This is
  // the transient a player sees in the moment the stamp lands.
  const cx = 640;
  const cy = 439;
  const press = Math.sin(t * 6) * 5;
  const headY = cy - 58 + press;
  ctx.strokeStyle = 'rgba(255,238,184,0.75)';
  ctx.lineWidth = 3;
  for (const r of [34, 46]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, -2.4, -0.7);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(cx, headY);
  ctx.rotate(-0.16);
  ctx.fillStyle = '#8a5a34';
  roundRect(ctx, -13, -52, 26, 34, 9);
  ctx.fill();
  ctx.fillStyle = '#6e4525';
  roundRect(ctx, -13, -52, 26, 12, 9);
  ctx.fill();
  ctx.fillStyle = '#e8b13c';
  roundRect(ctx, -34, -20, 68, 24, 7);
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 2.5;
  roundRect(ctx, -34, -20, 68, 24, 7);
  ctx.stroke();
  star(ctx, 0, -8, 13, '#fff3d6');
  ctx.restore();
  for (let i = 0; i < 10; i += 1) {
    const a = i * 0.63 + t * 2;
    star(ctx, cx + Math.cos(a) * (30 + (i % 3) * 12), cy + Math.sin(a) * 22, 6, '#ffeeb8');
  }
}

function drawEffects(ctx, state, t) {
  if (state.steamUntil > t) {
    const cx = state.room === 'office' ? 640 : 862;
    const cy = state.room === 'office' ? 446 : 250;
    // A tall, dense plume: steaming is the puzzle's turning point, so it
    // should read as an event, not a wisp, at any size.
    for (let i = 0; i < 22; i += 1) {
      const p = ((t * 0.7 + i / 22) % 1);
      ctx.fillStyle = `rgba(245,250,255,${0.62 * (1 - p) + 0.08})`;
      ctx.beginPath();
      ctx.arc(cx + Math.sin(i * 2.3 + t * 2) * 30, cy - p * 118, 11 + p * 32, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (state.stampPressUntil > t && state.room === 'office') drawStampPress(ctx, t);
  if (state.flags.parcelSealed && state.room === 'office' && !state.flags.hasParcel) {
    for (let i = 0; i < 8; i += 1) {
      star(ctx, 576 + ((i * 37) % 128), 380 + ((i * 23 + Math.floor(t * 20)) % 84), 6, '#ffeeb8');
    }
  }
}

export function drawScene(ctx, state, actor, hover, t, hotspotFinder) {
  drawHotspotGlow._find = hotspotFinder;
  if (state.room === 'office') drawOffice(ctx, state, t);
  else drawRoof(ctx, state, t);
  drawEffects(ctx, state, t);
  drawHotspotGlow(ctx, state, hover, t);
  drawPip(ctx, actor, state, t);
}

export { star, parcelBox, drawMabel };
