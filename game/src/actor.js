// Pip, the night post carrier: walking, facing and the hurry rule. Clicking
// answers at once — Pip sets off immediately, and a second click on the same
// errand makes him hurry, so pacing never leaves the player waiting.

import { FLOOR_MAX_Y, FLOOR_MIN_Y, HURRY_MULTIPLIER, WALK_SPEED, clamp } from './config.js';

export function createActor() {
  return {
    x: 420,
    y: 548,
    targetX: null,
    targetY: null,
    facing: 1,
    walkPhase: 0,
    moving: false,
    hurry: false,
    pending: null,
  };
}

export function walkTo(actor, x, y, pending = null) {
  const tx = clamp(x, 60, 1220);
  const ty = clamp(y, FLOOR_MIN_Y, FLOOR_MAX_Y);
  const sameErrand = actor.moving && actor.targetX !== null
    && Math.abs(actor.targetX - tx) < 24 && Math.abs(actor.targetY - ty) < 24;
  actor.hurry = sameErrand;
  actor.targetX = tx;
  actor.targetY = ty;
  actor.pending = pending;
  actor.moving = true;
  if (tx !== actor.x) actor.facing = tx > actor.x ? 1 : -1;
}

export function stopActor(actor) {
  actor.targetX = null;
  actor.targetY = null;
  actor.moving = false;
  actor.hurry = false;
  actor.pending = null;
}

export function nudgeActor(actor, dx, dy, dt) {
  stopActor(actor);
  actor.x = clamp(actor.x + dx * WALK_SPEED * dt, 60, 1220);
  actor.y = clamp(actor.y + dy * WALK_SPEED * 0.55 * dt, FLOOR_MIN_Y, FLOOR_MAX_Y);
  if (dx !== 0) actor.facing = dx > 0 ? 1 : -1;
  actor.walkPhase += dt * 11;
  actor.moving = dx !== 0 || dy !== 0;
}

export function updateActor(actor, dt) {
  if (!actor.moving || actor.targetX === null) return null;
  const dx = actor.targetX - actor.x;
  const dy = actor.targetY - actor.y;
  const dist = Math.hypot(dx, dy);
  const speed = WALK_SPEED * (actor.hurry ? HURRY_MULTIPLIER : 1);
  actor.walkPhase += dt * (actor.hurry ? 17 : 11);
  if (dist <= Math.max(4, speed * dt)) {
    actor.x = actor.targetX;
    actor.y = actor.targetY;
    actor.moving = false;
    actor.hurry = false;
    const pending = actor.pending;
    actor.pending = null;
    actor.targetX = null;
    actor.targetY = null;
    return pending;
  }
  actor.x += (dx / dist) * speed * dt;
  actor.y += (dy / dist) * speed * dt;
  if (dx !== 0) actor.facing = dx > 0 ? 1 : -1;
  return null;
}

export function actorDistanceTo(actor, x, y) {
  return Math.hypot(actor.x - x, actor.y - y);
}

export function actorScale(actor) {
  return 0.82 + ((actor.y - FLOOR_MIN_Y) / (FLOOR_MAX_Y - FLOOR_MIN_Y)) * 0.3;
}
