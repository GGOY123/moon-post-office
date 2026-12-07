// The puzzle chain of The Moon Post Office. Every solution comes from the
// story: cracked wax needs kettle steam before a stamp will take, the drawer
// key lives where Mabel hides things, and a moon mailbox needs a
// counterweight. Wrong orders teach the next step instead of punishing.
// Each function returns dialogue lines plus a sound/effect cue for main.js.

import { addItem, hasItem, removeItem } from './state.js';
import { ITEMS, hotspotById, itemName } from './story.js';

function line(speaker, text) {
  return { speaker, text };
}

function result(lines, extra = {}) {
  return { lines, sound: extra.sound || null, effect: extra.effect || null, choices: extra.choices || null };
}

export function applyLook(state, hotspotId) {
  const hotspot = hotspotById(state.room, hotspotId);
  if (!hotspot) return result([]);
  const seen = state.looks[hotspotId] || 0;
  state.looks[hotspotId] = seen + 1;
  if (hotspotId === 'parcel' && !state.flags.parcelSealed) state.flags.examinedParcel = true;
  if (hotspotId === 'parcel' && state.flags.parcelSealed && !state.flags.hasParcel) {
    return result([line('Pip', 'Sealed and stamped. One warm parcel, ready for the roof.')]);
  }
  if (hotspotId === 'stamp-drawer' && state.flags.drawerOpen && !state.flags.hasStamp) {
    return result([line('Pip', 'The drawer is open. The Star Stamp is right there, being star-shaped.')]);
  }
  if (hotspotId === 'brass-weight' && state.flags.hasWeight) {
    return result([line('Pip', 'The ledge is empty now. The weight is in my satchel, being heavy.')]);
  }
  return result([line('Pip', seen === 0 ? hotspot.look : hotspot.lookAgain)]);
}

export function mabelTalk(state) {
  const f = state.flags;
  f.talkedMabel = true;
  const memory = f.delivered
    ? 'Delivered before dawn. I shall tell the moon you were punctual.'
    : f.hasParcel
      ? 'Parcel sealed, roof unlocked. Off you go — the moon dislikes waiting.'
      : f.hasStamp
        ? 'Stamp in hand, I see. Steam first, Pip. Wax remembers kindness.'
        : f.hasKey
          ? 'Found my sugar-bowl key. I hide nothing. I merely store things in sugar.'
          : f.examinedParcel
            ? 'That parcel goes to the Moon Keeper — seal it before dawn, Pip!'
            : 'Evening, Pip. One parcel, one moon, no excuses.';
  return result(
    [line('Mabel', memory)],
    {
      sound: 'hoot',
      choices: [
        { id: 'parcel', label: 'About the parcel' },
        { id: 'keeper', label: 'About the Moon Keeper' },
        { id: 'bye', label: 'Back to work' },
      ],
    },
  );
}

export function mabelChoice(state, choiceId) {
  const f = state.flags;
  if (choiceId === 'keeper') {
    return result([
      line('Mabel', 'The Keeper trims the moon, waters silver tomatoes, and writes back in moonlight.'),
      line('Pip', 'What is in the parcel?'),
      line('Mabel', 'Tea, starlight, and a birthday card. The moon is older than it admits.'),
    ]);
  }
  if (choiceId === 'bye') {
    return result([line('Mabel', 'Mind the stairs. And Pip — steam before stamp.')]);
  }
  if (f.hasParcel) return result([line('Mabel', 'Roof door is unlocked. Mailbox, pulley, parcel. In that order of worry.')]);
  if (f.sealSoftened) return result([line('Mabel', 'Wax is soft. Stamp it now, before it changes its mind.')]);
  if (f.hasStamp) return result([line('Mabel', 'My kettle first: steam loosens the old wax. Then your star stamp.')]);
  if (f.hasKey) return result([line('Mabel', 'Drawer key, stamp drawer. Even I cannot make that plainer.')]);
  return result([
    line('Mabel', 'The seal is cracked and the wax is hard. Steam it with my kettle, then stamp it.'),
    line('Pip', 'And the star stamp?'),
    line('Mabel', 'Locked in the stamp drawer. The key is in the sugar bowl. It is not hiding. It is stored.'),
  ]);
}

export function applyInteract(state, hotspotId) {
  const f = state.flags;
  if (hotspotId === 'mabel') return mabelTalk(state);
  if (hotspotId === 'parcel') {
    if (f.parcelSealed && !f.hasParcel) {
      f.hasParcel = true;
      addItem(state, 'sealed-parcel');
      f.roofUnlocked = true;
      return result([
        line('Pip', 'Got it. Warm, sealed, and heavier than it looks.'),
        line('Mabel', 'I remember a carrier who sealed a parcel properly. Roof is unlocked, Pip.'),
      ], { sound: 'pickup' });
    }
    if (f.hasParcel) return result([line('Pip', 'The table is empty. The parcel is in my satchel, being important.')]);
    f.examinedParcel = true;
    return result([
      line('Pip', 'Moon Keeper parcel. Cracked wax, no star stamp. It cannot travel like this.'),
      line('Mabel', 'Steam the wax soft, then stamp it. Kettle, drawer, in some order.'),
    ]);
  }
  if (hotspotId === 'kettle') {
    if (f.parcelSealed) return result([line('Pip', 'The kettle sings on. The parcel no longer needs its song.')], { sound: 'steam' });
    if (!f.examinedParcel && !f.talkedMabel) {
      return result([line('Pip', 'Tea could wait. The parcel on the table looks more urgent.')], { sound: 'steam' });
    }
    f.sealSoftened = true;
    return result([
      line('Pip', 'Steam over the seal… the old wax sighs and softens.'),
      line('Mabel', 'There. Now a star stamp will take. Mind you do not stamp the table.'),
    ], { sound: 'steam', effect: 'steam' });
  }
  if (hotspotId === 'sugar-bowl') {
    if (f.hasKey) return result([line('Pip', 'Only sugar now. Mabel has relocated her secrets.')]);
    f.hasKey = true;
    addItem(state, 'brass-key');
    return result([
      line('Pip', 'A brass key, buried in sugar like a tiny treasure.'),
      line('Mabel', 'Stored. Not hidden. There is a difference and I will die on this hill.'),
    ], { sound: 'pickup' });
  }
  if (hotspotId === 'stamp-drawer') {
    if (f.hasStamp) return result([line('Pip', 'Stamps for comets and eclipses. I only need the star, and I have it.')]);
    if (f.drawerOpen) {
      f.hasStamp = true;
      addItem(state, 'star-stamp');
      return result([line('Pip', 'One Star Stamp. Officially moon-bound, pending wax.')], { sound: 'pickup' });
    }
    return result([line('Pip', 'Locked. The keyhole is brass, smug, and exactly key-shaped.')], { sound: 'locked' });
  }
  if (hotspotId === 'roof-door') {
    if (!f.roofUnlocked) {
      return result([
        line('Mabel', 'Roof stays locked until that parcel is sealed, Pip. Post office law.'),
        line('Pip', 'Steam, stamp, roof. I remember the order.'),
      ], { sound: 'locked' });
    }
    state.room = 'roof';
    return result([line('Pip', 'Up the stairs, into the moonlight.')], { sound: 'door', effect: 'room' });
  }
  if (hotspotId === 'office-door') {
    state.room = 'office';
    return result([line('Pip', 'Down to warmth, tea and Mabel.')], { sound: 'door', effect: 'room' });
  }
  if (hotspotId === 'brass-weight') {
    if (f.hasWeight || f.weightPlaced) return result([line('Pip', 'The ledge holds only moonlight now.')]);
    f.hasWeight = true;
    addItem(state, 'brass-weight');
    return result([line('Pip', 'Got the counterweight. Heavy as a sleeping cat, twice as useful.')], { sound: 'pickup' });
  }
  if (hotspotId === 'pulley') {
    if (f.weightPlaced) return result([line('Pip', 'Balanced and ready. The mailbox is listening.')]);
    if (f.hasWeight) return applyUse(state, 'brass-weight', 'pulley');
    return result([line('Pip', 'The hook is empty. A mailbox this proud needs a counterweight.')], { sound: 'locked' });
  }
  if (hotspotId === 'moon-mailbox') {
    if (f.delivered) return result([line('Pip', 'Delivered. Somewhere up there, a Keeper is smiling.')]);
    if (f.hasParcel) return applyUse(state, 'sealed-parcel', 'moon-mailbox');
    return result([line('Pip', 'An empty mailbox, humming at the moon. It wants a parcel.')]);
  }
  if (hotspotId === 'noticeboard') {
    return applyLook(state, hotspotId);
  }
  if (hotspotId === 'wind-chime') {
    return result([line('Pip', 'Ding. The wind applauds politely.')], { sound: 'chime' });
  }
  return applyLook(state, hotspotId);
}

export function applyUse(state, itemId, hotspotId) {
  const f = state.flags;
  const wrong = (text) => result([line('Pip', text)]);
  if (!hasItem(state, itemId)) return wrong(`I do not have the ${itemName(itemId)}.`);
  if (itemId === 'brass-key' && hotspotId === 'stamp-drawer') {
    if (f.drawerOpen) return wrong('Already open. The drawer has no more secrets to lock.');
    f.drawerOpen = true;
    return result([
      line('Pip', 'Click. The stamp drawer opens like it was waiting to be asked.'),
      line('Mabel', 'Star stamp, front row. Take it before it starts a union.'),
    ], { sound: 'unlock' });
  }
  if (itemId === 'star-stamp' && hotspotId === 'parcel') {
    if (f.parcelSealed) return wrong('Already stamped. Twice would be showing off.');
    if (!f.sealSoftened) {
      return result([
        line('Pip', 'The wax is hard as a biscuit. The stamp just bounces off.'),
        line('Mabel', 'Steam first, Pip. Wax remembers kindness.'),
      ], { sound: 'locked' });
    }
    f.parcelSealed = true;
    return result([
      line('Pip', 'Stamped! One bright star, still warm.'),
      line('Mabel', 'Sealed properly. Take the parcel — I shall unlock the roof.'),
    ], { sound: 'stamp', effect: 'sparkle' });
  }
  if (itemId === 'brass-weight' && hotspotId === 'pulley') {
    f.weightPlaced = true;
    removeItem(state, 'brass-weight');
    return result([
      line('Pip', 'Weight on the hook. The pulley settles, balanced and smug.'),
      line('Pip', 'Now the mailbox can climb. Parcel, your moment has come.'),
    ], { sound: 'pulley' });
  }
  if (itemId === 'sealed-parcel' && hotspotId === 'moon-mailbox') {
    if (!f.weightPlaced) {
      return result([
        line('Pip', 'The mailbox sinks an inch and refuses. No counterweight, no climb.'),
        line('Pip', 'Brass weight first. Then moon post.'),
      ], { sound: 'locked' });
    }
    f.delivered = true;
    removeItem(state, 'sealed-parcel');
    return result([
      line('Pip', 'In it goes… and up it climbs, straight for the moon.'),
      line('Mabel', 'Delivered — postmarked by moonlight. Well carried, Pip.'),
    ], { sound: 'win', effect: 'deliver' });
  }
  if (itemId === 'brass-key') return wrong('The key fits one lock in this building, and this is not it.');
  if (itemId === 'star-stamp') return wrong('Stamping that would start paperwork. Mabel forbids paperwork before dawn.');
  if (itemId === 'brass-weight') return wrong('Heavy, useful, and only for the pulley hook.');
  if (itemId === 'sealed-parcel') return wrong('The parcel travels by moon mailbox, not by optimism.');
  return wrong('That combination belongs in a different story.');
}

export function examineItem(state, itemId) {
  const item = ITEMS[itemId];
  if (!item || !hasItem(state, itemId)) return result([]);
  return result([line('Pip', item.examine)]);
}
