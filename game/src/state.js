// Game state for The Moon Post Office: flags, inventory, objectives, the
// memory Mabel keeps of everything Pip has done, and the short effect
// timers (steam, stamp press) the renderer reads. No drawing and no
// input here — puzzles.js changes this state, render.js and hud.js only
// read it.

export function createState() {
  return {
    room: 'office',
    flags: {
      examinedParcel: false,
      talkedMabel: false,
      hasKey: false,
      drawerOpen: false,
      hasStamp: false,
      sealSoftened: false,
      parcelSealed: false,
      hasParcel: false,
      roofUnlocked: false,
      hasWeight: false,
      weightPlaced: false,
      delivered: false,
    },
    inventory: [],
    selectedItem: null,
    looks: {},
    hintsUsed: 0,
    startedAt: 0,
    deliveredAt: 0,
    glowIds: [],
    steamUntil: 0,
    stampPressUntil: 0,
    mailboxRise: 0,
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function objectiveFor(state) {
  const f = state.flags;
  if (f.delivered) return 'Delivered — postmarked by moonlight';
  if (state.room === 'roof') {
    if (f.weightPlaced) return 'Objective: Put the parcel in the Moon Mailbox';
    if (f.hasWeight) return 'Objective: Hang the Brass Weight on the pulley';
    return 'Objective: Find a counterweight for the pulley';
  }
  if (f.hasParcel) return 'Objective: Take the parcel to the roof';
  if (f.parcelSealed) return 'Objective: Take the Sealed Parcel';
  if (f.sealSoftened && f.hasStamp) return 'Objective: Stamp the softened parcel';
  if (f.hasStamp) return 'Objective: Steam the wax, then stamp the parcel';
  if (f.drawerOpen) return 'Objective: Take the Star Stamp';
  if (f.hasKey) return 'Objective: Unlock the Stamp Drawer';
  if (f.examinedParcel || f.talkedMabel) return 'Objective: Find the Stamp Drawer key';
  return 'Objective: Look at the Moon Parcel on the table';
}

export function hintFor(state) {
  const f = state.flags;
  state.hintsUsed += 1;
  if (f.delivered) return 'All done. The moon has its post and dawn can do what it likes.';
  if (state.room === 'roof') {
    if (f.weightPlaced) return 'The pulley is balanced. Use the Sealed Parcel on the Moon Mailbox.';
    if (f.hasWeight) return 'Use the Brass Weight on the Pulley Hook, beside the mailbox.';
    return 'The brass counterweight sits on the ledge, left of the chimney.';
  }
  if (f.hasParcel) return 'Mabel unlocked the roof. The Roof Door is at the far right.';
  if (f.sealSoftened && f.hasStamp) return 'Select the Star Stamp, then click the Moon Parcel.';
  if (f.hasStamp) return 'Click the Kettle: its steam softens the wax. Then stamp the parcel.';
  if (f.drawerOpen) return 'The Star Stamp is in the open drawer. Take it.';
  if (f.hasKey) return 'Select the Brass Key, then click the Stamp Drawer.';
  if (f.examinedParcel || f.talkedMabel) return 'Mabel hides the drawer key in the Sugar Bowl on the counter.';
  return 'Start with the parcel on the table. Then ask Mabel — she remembers everything.';
}

export function countLooks(state) {
  return Object.values(state.looks).reduce((sum, n) => sum + n, 0);
}

export function elapsedSeconds(state, nowMs) {
  const end = state.deliveredAt || nowMs;
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}
