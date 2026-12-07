// Boot and game loop for The Moon Post Office: wires input to the puzzle
// rules, walks Pip to each errand, and renders the painted scenes with the
// HUD. Staged screenshot scenes (?shot=...) run through shots.js.

import { createActor, nudgeActor, updateActor, walkTo } from './actor.js';
import { isMuted, playSound, setMuted } from './audio.js';
import { MAILBOX_RISE_PER_SEC, SHOT_FREEZE_TIME, STAMP_PRESS_SEC, VIEW_H, VIEW_W } from './config.js';
import { advanceDialogue, chooseDialogue, createDialogue, say, showChoices, updateDialogue } from './dialogue.js';
import { choiceRects, drawCursor, drawDialogue, drawInventory, drawObjective, drawRipples, drawTitle, drawWin } from './hud.js';
import { addRipple, createInput, cursorLabel, hotspotAt, inventorySlotAt, nearestHotspot, toGameCoords, updateInput } from './input.js';
import { applyInteract, applyLook, applyUse, examineItem, mabelChoice } from './puzzles.js';
import { drawScene } from './render.js';
import { stageShot } from './shots.js';
import { createState, hintFor } from './state.js';
import { hotspotById } from './story.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const game = {
  state: createState(),
  actor: createActor(),
  dialogue: createDialogue(),
  input: createInput(),
  screen: 'title',
  shotMode: false,
  time: 0,
};
game.state.startedAt = performance.now();

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function runResult(result) {
  if (!result) return;
  if (result.sound) playSound(result.sound);
  if (result.effect === 'steam') game.state.steamUntil = game.time + 2.2;
  if (result.effect === 'sparkle') game.state.stampPressUntil = game.time + STAMP_PRESS_SEC;
  if (result.effect === 'deliver') {
    game.state.deliveredAt = performance.now();
    game.state.mailboxRise = 0;
  }
  if (result.effect === 'room') {
    game.actor.x = game.state.room === 'roof' ? 150 : 1140;
    game.actor.y = 548;
  }
  if (result.lines && result.lines.length > 0) {
    const onChoice = result.choices
      ? (choiceId) => runResult(mabelChoice(game.state, choiceId))
      : null;
    say(game.dialogue, result.lines, result.choices, onChoice);
    announce(result.lines[result.lines.length - 1].text);
  }
}

function doInteract(hotspot) {
  runResult(applyInteract(game.state, hotspot.id));
}

function doUse(itemId, hotspot) {
  runResult(applyUse(game.state, itemId, hotspot.id));
}

function doLook(hotspot) {
  runResult(applyLook(game.state, hotspot.id));
}

function goToHotspot(hotspot, action) {
  const pending = { kind: action, hotspotId: hotspot.id, itemId: game.state.selectedItem };
  walkTo(game.actor, hotspot.walkTo.x, hotspot.walkTo.y, pending);
}

function resolvePending(pending) {
  if (!pending) return;
  const hotspot = hotspotById(game.state.room, pending.hotspotId);
  if (!hotspot) return;
  if (pending.kind === 'use' && pending.itemId) doUse(pending.itemId, hotspot);
  else if (pending.kind === 'look') doLook(hotspot);
  else doInteract(hotspot);
}

function handleSceneClick(x, y, isRight) {
  const state = game.state;
  addRipple(game.input, x, y);
  playSound('click');
  if (game.dialogue.active) {
    if (showChoices(game.dialogue)) {
      for (const rect of choiceRects(game.dialogue)) {
        if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
          chooseDialogue(game.dialogue, rect.choice.id);
          return;
        }
      }
    }
    advanceDialogue(game.dialogue);
    return;
  }
  const itemId = inventorySlotAt(state, x, y);
  if (itemId) {
    if (isRight) {
      runResult(examineItem(state, itemId));
    } else {
      state.selectedItem = state.selectedItem === itemId ? null : itemId;
    }
    return;
  }
  const hotspot = hotspotAt(state, x, y);
  if (hotspot) {
    if (isRight) goToHotspot(hotspot, 'look');
    else if (state.selectedItem) goToHotspot(hotspot, 'use');
    else goToHotspot(hotspot, 'interact');
    return;
  }
  state.selectedItem = null;
  walkTo(game.actor, x, y, null);
}

function resetGame() {
  game.state = createState();
  game.state.startedAt = performance.now();
  game.actor = createActor();
  game.dialogue = createDialogue();
  game.screen = 'play';
  say(game.dialogue, [
    { speaker: 'Mabel', text: 'Evening, Pip. One parcel, one moon, no excuses.' },
    { speaker: 'Pip', text: 'The Moon Parcel on the table. Let us see what it needs.' },
  ]);
}

canvas.addEventListener('pointermove', (event) => {
  const p = toGameCoords(canvas, event.clientX, event.clientY);
  game.input.mouseX = p.x;
  game.input.mouseY = p.y;
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toGameCoords(canvas, event.clientX, event.clientY);
  game.input.mouseX = p.x;
  game.input.mouseY = p.y;
  if (game.screen === 'title') {
    resetGame();
    return;
  }
  if (game.state.flags.delivered && !game.dialogue.active) {
    resetGame();
    return;
  }
  handleSceneClick(p.x, p.y, event.button === 2);
});

canvas.addEventListener('contextmenu', (event) => event.preventDefault());

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  game.input.keys.add(key);
  if (game.screen === 'title' && (key === 'enter' || key === ' ')) {
    resetGame();
    return;
  }
  if (key === 'm') setMuted(!isMuted());
  if (key === 'h' && game.screen === 'play') {
    say(game.dialogue, [{ speaker: 'Mabel', text: hintFor(game.state) }]);
  }
  if (key === 'escape') game.state.selectedItem = null;
  if ((key === ' ' || key === 'enter') && game.dialogue.active) {
    event.preventDefault();
    advanceDialogue(game.dialogue);
  }
  if (key === 'e' && game.screen === 'play' && !game.dialogue.active) {
    const hotspot = nearestHotspot(game.state, game.actor);
    if (hotspot) {
      if (game.state.selectedItem) goToHotspot(hotspot, 'use');
      else goToHotspot(hotspot, 'interact');
    }
  }
  if (key === 'l' && game.screen === 'play' && !game.dialogue.active) {
    const hotspot = nearestHotspot(game.state, game.actor);
    if (hotspot) goToHotspot(hotspot, 'look');
  }
});

window.addEventListener('keyup', (event) => {
  game.input.keys.delete(event.key.toLowerCase());
});

function keyboardDrive(dt) {
  if (game.screen !== 'play' || game.dialogue.active) return;
  const keys = game.input.keys;
  let dx = 0;
  let dy = 0;
  if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
  if (keys.has('d') || keys.has('arrowright')) dx += 1;
  if (keys.has('w') || keys.has('arrowup')) dy -= 1;
  if (keys.has('s') || keys.has('arrowdown')) dy += 1;
  if (dx !== 0 || dy !== 0) nudgeActor(game.actor, dx, dy, dt);
}

let lastMs = performance.now();
let shotFrames = 0;

function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastMs) / 1000);
  lastMs = nowMs;
  if (!game.shotMode) game.time += dt;
  else game.time = SHOT_FREEZE_TIME;

  keyboardDrive(dt);
  const pending = updateActor(game.actor, dt);
  if (pending) resolvePending(pending);
  updateDialogue(game.dialogue, dt);
  updateInput(game.input, dt);
  if (game.state.flags.delivered && game.state.mailboxRise < 1) {
    game.state.mailboxRise = Math.min(1, game.state.mailboxRise + dt * MAILBOX_RISE_PER_SEC);
  }

  game.input.hoverHotspot = hotspotAt(game.state, game.input.mouseX, game.input.mouseY);
  game.input.hoverItem = inventorySlotAt(game.state, game.input.mouseX, game.input.mouseY);

  ctx.fillStyle = '#0b1029';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawScene(ctx, game.state, game.actor, game.input.hoverHotspot, game.time, hotspotById);
  drawRipples(ctx, game.input);
  drawObjective(ctx, game.state);
  drawDialogue(ctx, game.dialogue);
  drawInventory(ctx, game.state, game.input.hoverItem);
  if (game.screen === 'play') drawWin(ctx, game.state, nowMs);
  if (game.screen === 'title') drawTitle(ctx, game.time);
  if (!game.shotMode || game.input.mouseX) {
    drawCursor(ctx, game.input, game.screen === 'play' ? cursorLabel(game.state, game.input) : '');
  }

  if (game.shotMode) {
    shotFrames += 1;
    if (shotFrames >= 3) document.documentElement.dataset.shotReady = 'true';
  }
  requestAnimationFrame(frame);
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) stageShot(shot, game);
requestAnimationFrame(frame);
