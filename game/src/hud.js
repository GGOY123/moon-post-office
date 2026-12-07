// The HUD: objective strip, dialogue bar with choices, inventory strip with
// labelled item icons, the speaking cursor, and the title and win screens.
// Everything is drawn on the canvas so screenshots show the whole game.

import {
  DIALOGUE_H, DIALOGUE_TOP, FONT_BODY, FONT_HEAD, FONT_LABEL, FONT_SMALL,
  FONT_TITLE, INVENTORY_TOP, OBJECTIVE_H, PALETTE, VIEW_H, VIEW_W,
} from './config.js';
import { currentLine, showChoices, visibleText } from './dialogue.js';
import { countLooks, elapsedSeconds, objectiveFor } from './state.js';
import { itemName } from './story.js';
import { parcelBox, roundRect, star } from './render.js';

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function drawObjective(ctx, state) {
  ctx.fillStyle = 'rgba(13,16,38,0.92)';
  ctx.fillRect(0, 0, VIEW_W, OBJECTIVE_H);
  ctx.fillStyle = PALETTE.moon;
  star(ctx, 30, 23, 11, PALETTE.moon);
  ctx.font = FONT_HEAD;
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(objectiveFor(state), 52, 32);
  ctx.font = FONT_SMALL;
  ctx.fillStyle = '#cfd6ff';
  const roomName = state.room === 'office' ? 'Night Post Office' : 'Rooftop';
  const label = `${roomName}   ·   H hint   ·   M ${'sound'}`;
  ctx.fillText(label, VIEW_W - ctx.measureText(label).width - 18, 30);
}

export function drawItemIcon(ctx, itemId, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (itemId === 'brass-key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(-16, 0, 13, 0, Math.PI * 2);
    ctx.moveTo(-4, 0); ctx.lineTo(30, 0);
    ctx.moveTo(20, 0); ctx.lineTo(20, 12);
    ctx.moveTo(30, 0); ctx.lineTo(30, 9);
    ctx.stroke();
  } else if (itemId === 'star-stamp') {
    ctx.fillStyle = '#8a5a34';
    roundRect(ctx, -10, -26, 20, 22, 7);
    ctx.fill();
    ctx.fillStyle = '#e8b13c';
    roundRect(ctx, -26, -4, 52, 22, 6);
    ctx.fill();
    star(ctx, 0, 7, 10, '#fff3d6');
  } else if (itemId === 'sealed-parcel') {
    parcelBox(ctx, -32, -22, 64, 44, true, true);
  } else if (itemId === 'brass-weight') {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(0, 6, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a1b';
    ctx.beginPath();
    ctx.arc(0, 6, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a5a1b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, -14, 11, Math.PI, 0);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawInventory(ctx, state, hoverItem) {
  ctx.fillStyle = 'rgba(20,16,38,0.96)';
  ctx.fillRect(0, INVENTORY_TOP, VIEW_W, VIEW_H - INVENTORY_TOP);
  ctx.strokeStyle = 'rgba(255,238,184,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, INVENTORY_TOP);
  ctx.lineTo(VIEW_W, INVENTORY_TOP);
  ctx.stroke();
  ctx.font = FONT_LABEL;
  ctx.fillStyle = PALETTE.cream;
  if (state.inventory.length === 0) {
    ctx.fillText('Satchel: empty — click things to pick them up', 24, INVENTORY_TOP + 40);
  }
  const slotW = 150;
  state.inventory.forEach((itemId, i) => {
    const x = 24 + i * (slotW + 10);
    const y = INVENTORY_TOP + 8;
    const selected = state.selectedItem === itemId;
    const hovered = hoverItem === itemId;
    ctx.fillStyle = selected ? '#5a4a1e' : hovered ? '#33305e' : '#232144';
    roundRect(ctx, x, y, slotW, 48, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.moon : 'rgba(255,243,214,0.4)';
    ctx.lineWidth = selected ? 3.5 : 2;
    roundRect(ctx, x, y, slotW, 48, 10);
    ctx.stroke();
    drawItemIcon(ctx, itemId, x + 34, y + 24, 0.78);
    ctx.font = FONT_LABEL;
    ctx.fillStyle = PALETTE.cream;
    const name = itemName(itemId);
    const words = name.split(' ');
    ctx.fillText(words[0], x + 66, y + 22);
    if (words[1]) ctx.fillText(words.slice(1).join(' '), x + 66, y + 40);
  });
  ctx.font = FONT_SMALL;
  ctx.fillStyle = '#cfd6ff';
  const help = 'Click: use / walk   ·   Right-click: look   ·   WASD + E works too';
  ctx.fillText(help, VIEW_W - ctx.measureText(help).width - 18, INVENTORY_TOP + 40);
}

export function choiceRects(dialogue) {
  if (!showChoices(dialogue)) return [];
  const choices = dialogue.choices || [];
  const w = 250;
  const total = choices.length * w + (choices.length - 1) * 12;
  let x = (VIEW_W - total) / 2;
  return choices.map((choice) => {
    const rect = { choice, x, y: DIALOGUE_TOP - 52, w, h: 42 };
    x += w + 12;
    return rect;
  });
}

export function drawDialogue(ctx, dialogue) {
  const current = currentLine(dialogue);
  if (!current) return;
  ctx.fillStyle = 'rgba(13,16,38,0.94)';
  roundRect(ctx, 90, DIALOGUE_TOP - 6, VIEW_W - 180, DIALOGUE_H + 4, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.moon;
  ctx.lineWidth = 2.5;
  roundRect(ctx, 90, DIALOGUE_TOP - 6, VIEW_W - 180, DIALOGUE_H + 4, 14);
  ctx.stroke();
  const isMabel = current.speaker === 'Mabel';
  ctx.fillStyle = isMabel ? PALETTE.owl : PALETTE.teal;
  roundRect(ctx, 108, DIALOGUE_TOP + 6, 104, 30, 8);
  ctx.fill();
  ctx.font = FONT_LABEL;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(current.speaker || 'Pip', 122, DIALOGUE_TOP + 27);
  ctx.font = FONT_BODY;
  ctx.fillStyle = PALETTE.cream;
  const lines = wrapText(ctx, visibleText(dialogue), VIEW_W - 360);
  lines.slice(0, 2).forEach((text, i) => {
    ctx.fillText(text, 228, DIALOGUE_TOP + 27 + i * 26);
  });
  ctx.font = FONT_SMALL;
  ctx.fillStyle = '#cfd6ff';
  ctx.fillText('click >', VIEW_W - 168, DIALOGUE_TOP + 50);
  for (const rect of choiceRects(dialogue)) {
    ctx.fillStyle = '#33305e';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.moon;
    ctx.lineWidth = 2;
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 10);
    ctx.stroke();
    ctx.font = '700 18px Verdana, Geneva, sans-serif';
    ctx.fillStyle = PALETTE.cream;
    const label = rect.choice.label;
    ctx.fillText(label, rect.x + (rect.w - ctx.measureText(label).width) / 2, rect.y + 28);
  }
}

export function drawCursor(ctx, input, label) {
  const { mouseX: x, mouseY: y } = input;
  ctx.fillStyle = PALETTE.cream;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 16, y + 16);
  ctx.lineTo(x + 9, y + 17);
  ctx.lineTo(x + 12, y + 26);
  ctx.lineTo(x + 7, y + 28);
  ctx.lineTo(x + 4, y + 19);
  ctx.lineTo(x, y + 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (!label) return;
  ctx.font = FONT_LABEL;
  const w = ctx.measureText(label).width + 22;
  const bx = Math.min(x + 20, VIEW_W - w - 8);
  const by = Math.max(52, y - 38);
  ctx.fillStyle = 'rgba(13,16,38,0.92)';
  roundRect(ctx, bx, by, w, 30, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.moon;
  ctx.lineWidth = 1.8;
  roundRect(ctx, bx, by, w, 30, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(label, bx + 11, by + 20);
}

export function drawRipples(ctx, input) {
  for (const r of input.ripples) {
    ctx.strokeStyle = `rgba(255,238,184,${0.8 * (1 - r.age / 0.5)})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, 8 + r.age * 46, 4 + r.age * 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(9,12,30,0.78)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawMoonTitle(ctx, t);
  ctx.textAlign = 'center';
  ctx.font = FONT_TITLE;
  ctx.fillStyle = PALETTE.moon;
  ctx.fillText('The Moon Post Office', VIEW_W / 2, 250);
  ctx.font = FONT_HEAD;
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('Seal the parcel. Beat the dawn. Mind Mabel.', VIEW_W / 2, 296);
  ctx.font = FONT_BODY;
  ctx.fillText('Click to walk and use · Right-click to look · Select an item, then click a hotspot', VIEW_W / 2, 344);
  ctx.fillText('Steam the wax, stamp the parcel, deliver it by moon mailbox.', VIEW_W / 2, 378);
  const pulse = 0.65 + Math.sin(t * 3) * 0.35;
  ctx.fillStyle = `rgba(255,238,184,${pulse})`;
  roundRect(ctx, VIEW_W / 2 - 150, 424, 300, 54, 14);
  ctx.fill();
  ctx.font = FONT_HEAD;
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('Start the night shift', VIEW_W / 2, 459);
  ctx.textAlign = 'left';
}

function drawMoonTitle(ctx, t) {
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, 150, 52 + Math.sin(t * 1.4) * 2, 0, Math.PI * 2);
  ctx.fill();
  star(ctx, VIEW_W / 2 - 130, 120, 12, PALETTE.cream);
  star(ctx, VIEW_W / 2 + 140, 100, 9, PALETTE.cream);
  star(ctx, VIEW_W / 2 + 90, 180, 7, PALETTE.cream);
}

export function drawWin(ctx, state, nowMs) {
  if (!state.flags.delivered) return;
  const bx = 176;
  const by = 352;
  const bw = 620;
  const bh = 176;
  const cx = bx + bw / 2;
  ctx.fillStyle = 'rgba(13,16,38,0.9)';
  roundRect(ctx, bx, by, bw, bh, 20);
  ctx.fill();
  ctx.strokeStyle = PALETTE.moon;
  ctx.lineWidth = 3;
  roundRect(ctx, bx, by, bw, bh, 20);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = FONT_TITLE;
  ctx.fillStyle = PALETTE.moon;
  ctx.fillText('Delivered!', cx, by + 58);
  ctx.font = FONT_HEAD;
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('Postmarked by moonlight, before dawn.', cx, by + 96);
  ctx.font = FONT_BODY;
  const secs = elapsedSeconds(state, nowMs);
  const looks = countLooks(state);
  ctx.fillText(`Time ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} · Hints ${state.hintsUsed} · Looks ${looks}`, cx, by + 130);
  ctx.font = FONT_LABEL;
  ctx.fillStyle = '#cfd6ff';
  ctx.fillText('Click to play again', cx, by + 158);
  ctx.textAlign = 'left';
}
