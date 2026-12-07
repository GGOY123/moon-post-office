// Staged screenshot scenes behind ?shot=cover|talk|seal|roof. Each scene
// drives the real puzzle rules — real looks, real key, real stamp, real
// delivery — so every frame is a moment a player could reach, and the same
// staging always gives the same frame.

import { say } from './dialogue.js';
import { applyInteract, applyLook, applyUse, mabelChoice, mabelTalk } from './puzzles.js';
import { createState } from './state.js';

function playToStamp(game) {
  const { state, dialogue } = game;
  applyLook(state, 'parcel');
  const talk = mabelTalk(state);
  say(dialogue, talk.lines, talk.choices, (id) => say(dialogue, mabelChoice(state, id).lines));
  const choice = mabelChoice(state, 'parcel');
  say(dialogue, choice.lines);
  applyInteract(state, 'sugar-bowl');
  applyUse(state, 'brass-key', 'stamp-drawer');
  applyInteract(state, 'stamp-drawer');
}

function finishDialogue(dialogue) {
  dialogue.chars = 9999;
}

function placePip(game, x, y, facing = 1) {
  game.actor.x = x;
  game.actor.y = y;
  game.actor.facing = facing;
  game.actor.moving = false;
}

export function stageShot(name, game) {
  game.state = createState();
  game.state.startedAt = 0;
  game.screen = 'play';
  game.shotMode = true;
  const { state, dialogue, actor, input } = game;

  if (name === 'talk') {
    applyLook(state, 'parcel');
    const talk = mabelTalk(state);
    say(dialogue, talk.lines, talk.choices, (id) => say(dialogue, mabelChoice(state, id).lines));
    finishDialogue(dialogue);
    actor.x = 560; actor.y = 548; actor.facing = 1;
    input.mouseX = 665; input.mouseY = 260;
    state.glowIds = ['mabel', 'parcel', 'sugar-bowl'];
    return;
  }

  if (name === 'seal') {
    playToStamp(game);
    applyInteract(state, 'kettle');
    const stamped = applyUse(state, 'star-stamp', 'parcel');
    say(dialogue, [stamped.lines[0]]);
    finishDialogue(dialogue);
    state.steamUntil = 999;
    placePip(game, 505, 552, 1);
    input.mouseX = 640; input.mouseY = 450;
    state.glowIds = ['parcel', 'kettle', 'roof-door'];
    return;
  }

  if (name === 'roof') {
    playToStamp(game);
    applyInteract(state, 'kettle');
    applyUse(state, 'star-stamp', 'parcel');
    applyInteract(state, 'parcel');
    applyInteract(state, 'roof-door');
    applyInteract(state, 'brass-weight');
    applyUse(state, 'brass-weight', 'pulley');
    const delivered = applyUse(state, 'sealed-parcel', 'moon-mailbox');
    say(dialogue, delivered.lines);
    finishDialogue(dialogue);
    state.mailboxRise = 0.5;
    state.deliveredAt = 214000;
    actor.x = 790; actor.y = 552; actor.facing = 1;
    input.mouseX = 862; input.mouseY = 220;
    state.glowIds = ['moon-mailbox', 'pulley', 'moon'];
    return;
  }

  playToStamp(game);
  say(dialogue, [{ speaker: 'Mabel', text: 'That parcel goes to the Moon Keeper — seal it before dawn, Pip!' }]);
  finishDialogue(dialogue);
  state.selectedItem = 'star-stamp';
  placePip(game, 505, 552, 1);
  input.mouseX = 640; input.mouseY = 450;
  state.glowIds = ['parcel', 'kettle', 'stamp-drawer'];
}
