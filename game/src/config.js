// Tuning for The Moon Post Office: canvas geometry, palette and pacing.
// One place for every number the other files share, so the painted scenes,
// the HUD and the staged screenshots all agree on where things sit.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const OBJECTIVE_H = 46;
export const SCENE_TOP = OBJECTIVE_H;
export const SCENE_BOTTOM = 592;
export const DIALOGUE_TOP = 592;
export const DIALOGUE_H = 64;
export const INVENTORY_TOP = 656;
export const INVENTORY_H = VIEW_H - INVENTORY_TOP;

export const WALK_SPEED = 460;
export const HURRY_MULTIPLIER = 2.6;
export const FLOOR_MIN_Y = 486;
export const FLOOR_MAX_Y = 584;

export const TYPE_CHARS_PER_SEC = 90;
export const CLICK_RIPPLE_SEC = 0.45;
export const SHOT_FREEZE_TIME = 4.2;
export const STAMP_PRESS_SEC = 1.6;
export const MAILBOX_RISE_PER_SEC = 0.35;

export const PALETTE = {
  ink: '#1d1830',
  cream: '#fff3d6',
  paper: '#f7e3b0',
  amber: '#ffb347',
  amberDeep: '#c46a1b',
  teal: '#1f7a7d',
  tealDeep: '#14565e',
  scarf: '#e2483d',
  night: '#141b3d',
  nightDeep: '#0b1029',
  moon: '#ffeeb8',
  brass: '#d9a441',
  wood: '#7a4a2b',
  woodDeep: '#54301c',
  owl: '#8a6bb8',
  owlDeep: '#5d448c',
};

export const FONT_TITLE = '700 44px Georgia, "Times New Roman", serif';
export const FONT_HEAD = '700 24px Georgia, "Times New Roman", serif';
export const FONT_BODY = '22px Georgia, "Times New Roman", serif';
export const FONT_SMALL = '700 16px Verdana, Geneva, sans-serif';
export const FONT_LABEL = '700 17px Verdana, Geneva, sans-serif';

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
