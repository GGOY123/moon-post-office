// Input and the speaking cursor: hover says what will answer back
// ("Talk to Mabel", "Use Star Stamp on Moon Parcel", "Walk here"), a click
// answers at once, right-click looks, and the keyboard can drive Pip too.

import { INVENTORY_TOP, SCENE_BOTTOM, VIEW_H, VIEW_W } from './config.js';
import { ROOMS, itemName } from './story.js';

export function createInput() {
  return {
    mouseX: VIEW_W / 2,
    mouseY: VIEW_H / 2,
    hoverHotspot: null,
    hoverItem: null,
    hoverChoice: null,
    keys: new Set(),
    ripples: [],
  };
}

export function toGameCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_W,
    y: ((clientY - rect.top) / rect.height) * VIEW_H,
  };
}

export function hotspotAt(state, x, y) {
  const room = ROOMS[state.room];
  if (!room) return null;
  let best = null;
  let bestArea = Infinity;
  for (const h of room.hotspots) {
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      const area = r.w * r.h;
      if (area < bestArea) { best = h; bestArea = area; }
    }
  }
  return best;
}

export function inventorySlotAt(state, x, y) {
  if (y < INVENTORY_TOP) return null;
  const slotW = 150;
  const startX = 24;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = startX + i * (slotW + 10);
    if (x >= sx && x <= sx + slotW && y >= INVENTORY_TOP + 8 && y <= VIEW_H - 8) {
      return state.inventory[i];
    }
  }
  return null;
}

export function cursorLabel(state, input) {
  if (input.hoverItem) {
    return state.selectedItem === input.hoverItem
      ? `${itemName(input.hoverItem)} — click a hotspot to use`
      : `${itemName(input.hoverItem)} — click to select, right-click to examine`;
  }
  if (input.hoverHotspot) {
    if (state.selectedItem) return `Use ${itemName(state.selectedItem)} on ${input.hoverHotspot.name}`;
    return `${input.hoverHotspot.verb} ${input.hoverHotspot.name}`;
  }
  if (input.mouseY >= INVENTORY_TOP) return 'Inventory';
  if (input.mouseY <= SCENE_BOTTOM) return state.selectedItem ? `Use ${itemName(state.selectedItem)} here?` : 'Walk here';
  return '';
}

export function addRipple(input, x, y) {
  input.ripples.push({ x, y, age: 0 });
}

export function updateInput(input, dt) {
  for (const r of input.ripples) r.age += dt;
  input.ripples = input.ripples.filter((r) => r.age < 0.5);
}

export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

export function nearestHotspot(state, actor, maxDist = 260) {
  const room = ROOMS[state.room];
  if (!room) return null;
  let best = null;
  let bestDist = maxDist;
  for (const h of room.hotspots) {
    const cx = h.rect.x + h.rect.w / 2;
    const cy = h.rect.y + h.rect.h / 2;
    const d = Math.hypot(cx - actor.x, cy - actor.y);
    if (d < bestDist) { best = h; bestDist = d; }
  }
  return best;
}
