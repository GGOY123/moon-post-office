// Dialogue: a fast typewriter queue with choices. A click completes the
// current line, the next click moves on, and choices wait in the dialogue
// bar — conversation never stalls the game.

import { TYPE_CHARS_PER_SEC } from './config.js';

export function createDialogue() {
  return {
    lines: [],
    index: 0,
    chars: 0,
    choices: null,
    active: false,
    onChoice: null,
  };
}

export function say(dialogue, lines, choices = null, onChoice = null) {
  dialogue.lines = (lines || []).filter((l) => l && l.text);
  dialogue.index = 0;
  dialogue.chars = 0;
  dialogue.choices = choices;
  dialogue.onChoice = onChoice;
  dialogue.active = dialogue.lines.length > 0;
  return dialogue.active;
}

export function currentLine(dialogue) {
  if (!dialogue.active) return null;
  return dialogue.lines[dialogue.index] || null;
}

export function visibleText(dialogue) {
  const current = currentLine(dialogue);
  if (!current) return '';
  return current.text.slice(0, Math.floor(dialogue.chars));
}

export function lineComplete(dialogue) {
  const current = currentLine(dialogue);
  return !current || dialogue.chars >= current.text.length;
}

export function updateDialogue(dialogue, dt) {
  if (!dialogue.active) return;
  dialogue.chars += TYPE_CHARS_PER_SEC * dt;
}

export function advanceDialogue(dialogue) {
  if (!dialogue.active) return 'inactive';
  if (!lineComplete(dialogue)) {
    dialogue.chars = currentLine(dialogue).text.length;
    return 'completed-line';
  }
  if (dialogue.index < dialogue.lines.length - 1) {
    dialogue.index += 1;
    dialogue.chars = 0;
    return 'next-line';
  }
  if (dialogue.choices && dialogue.choices.length > 0) return 'awaiting-choice';
  dialogue.active = false;
  dialogue.lines = [];
  dialogue.index = 0;
  dialogue.chars = 0;
  return 'closed';
}

export function chooseDialogue(dialogue, choiceId) {
  const handler = dialogue.onChoice;
  dialogue.active = false;
  dialogue.lines = [];
  dialogue.choices = null;
  dialogue.onChoice = null;
  dialogue.index = 0;
  dialogue.chars = 0;
  if (handler) handler(choiceId);
}

export function completeCurrentLine(dialogue) {
  const current = currentLine(dialogue);
  if (current) dialogue.chars = current.text.length;
}

export function showChoices(dialogue) {
  return dialogue.active && lineComplete(dialogue)
    && dialogue.index === dialogue.lines.length - 1
    && dialogue.choices && dialogue.choices.length > 0;
}
