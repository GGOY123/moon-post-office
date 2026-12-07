// The story data of The Moon Post Office: rooms, hotspots, items and every
// line of dialogue that is not a puzzle result. Puzzles live in puzzles.js;
// this file only says what things are called, where they sit, and what Pip
// says when looking at them — including the second-look variants that make
// each scene worth re-reading.

export const ITEMS = {
  'brass-key': {
    name: 'Brass Key',
    examine: 'A small brass key, warm from the sugar bowl. It smells faintly of tea.',
  },
  'star-stamp': {
    name: 'Star Stamp',
    examine: 'The star stamp. One press and a parcel is officially moon-bound.',
  },
  'sealed-parcel': {
    name: 'Sealed Parcel',
    examine: 'Sealed, stamped, still warm. Addressed in silver ink: THE MOON KEEPER.',
  },
  'brass-weight': {
    name: 'Brass Weight',
    examine: 'A brass counterweight, heavy as a sleeping cat. For the mailbox pulley.',
  },
};

export const ROOMS = {
  office: {
    name: 'Night Post Office',
    hotspots: [
      {
        id: 'mabel', name: 'Mabel the Postmaster', verb: 'Talk to',
        rect: { x: 590, y: 168, w: 150, h: 196 }, walkTo: { x: 640, y: 520 },
        look: 'Mabel. Postmaster, owl, keeper of every key and most secrets.',
        lookAgain: 'She is pretending not to watch me. Owls are bad at pretending.',
      },
      {
        id: 'parcel', name: 'Moon Parcel', verb: 'Use',
        rect: { x: 544, y: 384, w: 192, h: 110 }, walkTo: { x: 640, y: 548 },
        look: 'A parcel for the Moon Keeper. The wax seal is cracked and there is no star stamp.',
        lookAgain: 'Silver ink, a pale moon mark, one cracked seal. It wants steam, then a stamp.',
      },
      {
        id: 'kettle', name: 'Kettle', verb: 'Use',
        rect: { x: 96, y: 352, w: 170, h: 150 }, walkTo: { x: 210, y: 540 },
        look: "Mabel's kettle, always just about to sing. Steam loosens old wax — post office law.",
        lookAgain: 'Still singing. The steam curls like handwriting.',
      },
      {
        id: 'sugar-bowl', name: 'Sugar Bowl', verb: 'Open',
        rect: { x: 448, y: 310, w: 92, h: 66 }, walkTo: { x: 500, y: 520 },
        look: 'The sugar bowl. Mabel hides things in it and denies everything.',
        lookAgain: 'Sugar, and the ghost of a hiding place.',
      },
      {
        id: 'stamp-drawer', name: 'Stamp Drawer', verb: 'Open',
        rect: { x: 916, y: 316, w: 226, h: 220 }, walkTo: { x: 1010, y: 552 },
        look: 'The stamp drawer. Star stamps live here, under lock and Mabel.',
        lookAgain: 'Rows of stamps: comet, eclipse, and one small bright star.',
      },
      {
        id: 'roof-door', name: 'Roof Door', verb: 'Go to',
        rect: { x: 1156, y: 196, w: 104, h: 344 }, walkTo: { x: 1180, y: 548 },
        look: 'The roof door. The moon mailbox is up there, waiting for moonrise post.',
        lookAgain: 'Cold air slips under it. The moon is doing its rounds.',
      },
      {
        id: 'window', name: 'Window', verb: 'Look at',
        rect: { x: 84, y: 84, w: 224, h: 216 }, walkTo: { x: 220, y: 520 },
        look: 'The moon, doing its rounds over the chimneys. Dawn is a rumour so far.',
        lookAgain: 'A star blinks. Or winks. Post carriers do not ask.',
      },
      {
        id: 'shelves', name: 'Parcel Shelves', verb: 'Look at',
        rect: { x: 896, y: 84, w: 330, h: 180 }, walkTo: { x: 1030, y: 520 },
        look: 'Parcels for comets, birthdays and one very patient lighthouse.',
        lookAgain: 'Someone mailed a snowball. It is marked URGENT and MELTING.',
      },
      {
        id: 'noticeboard', name: 'Noticeboard', verb: 'Read',
        rect: { x: 336, y: 84, w: 150, h: 104 }, walkTo: { x: 410, y: 520 },
        look: 'Notices: "Steam before stamp." "No owls in the parcel chute." "Dawn is a deadline."',
        lookAgain: 'Someone pinned a drawing of Mabel. It is flattering and unsigned.',
      },
      {
        id: 'coat-hook', name: 'Coat Hook', verb: 'Look at',
        rect: { x: 336, y: 196, w: 96, h: 170 }, walkTo: { x: 390, y: 524 },
        look: "My spare scarf. Red, so the moon can find me.",
        lookAgain: 'Still red. Still mine. The moon has excellent taste.',
      },
    ],
  },
  roof: {
    name: 'Rooftop',
    hotspots: [
      {
        id: 'moon-mailbox', name: 'Moon Mailbox', verb: 'Use',
        rect: { x: 768, y: 176, w: 190, h: 250 }, walkTo: { x: 850, y: 548 },
        look: 'The moon mailbox. Load a parcel, balance the pulley, and up it goes.',
        lookAgain: 'It hums faintly, in tune with the moon.',
      },
      {
        id: 'pulley', name: 'Pulley Hook', verb: 'Use',
        rect: { x: 684, y: 300, w: 92, h: 130 }, walkTo: { x: 740, y: 548 },
        look: 'The counterweight hook. Empty, it sulks. Weighted, it works.',
        lookAgain: 'The rope creaks a small, hopeful creak.',
      },
      {
        id: 'brass-weight', name: 'Brass Weight', verb: 'Take',
        rect: { x: 238, y: 466, w: 110, h: 76 }, walkTo: { x: 300, y: 552 },
        look: 'A brass counterweight, keeping the ledge company.',
        lookAgain: 'Heavy as a sleeping cat. It knows its job.',
      },
      {
        id: 'telescope', name: 'Telescope', verb: 'Look through',
        rect: { x: 118, y: 286, w: 200, h: 220 }, walkTo: { x: 240, y: 548 },
        look: 'Through the telescope the Moon Keeper is watering silver tomatoes.',
        lookAgain: 'Now the Keeper is waving. At me? At the parcel? Both, probably.',
      },
      {
        id: 'wind-chime', name: 'Wind Chime', verb: 'Ring',
        rect: { x: 556, y: 116, w: 110, h: 170 }, walkTo: { x: 610, y: 540 },
        look: 'A chime of old stamps and spoons. The wind plays it in D major.',
        lookAgain: 'It plays a tiny fanfare. The wind is showing off.',
      },
      {
        id: 'office-door', name: 'Stair Door', verb: 'Go to',
        rect: { x: 36, y: 276, w: 112, h: 264 }, walkTo: { x: 120, y: 548 },
        look: 'Back down to Mabel, warmth and paperwork.',
        lookAgain: 'The stairs smell of tea and ink.',
      },
      {
        id: 'moon', name: 'Moon', verb: 'Look at',
        rect: { x: 960, y: 56, w: 250, h: 230 }, walkTo: { x: 880, y: 548 },
        look: 'The moon. Our best customer. Never tips, always glows.',
        lookAgain: 'It looks rounder when a parcel is coming. Science cannot explain it.',
      },
    ],
  },
};

export function hotspotById(roomId, hotspotId) {
  const room = ROOMS[roomId];
  if (!room) return null;
  return room.hotspots.find((h) => h.id === hotspotId) || null;
}

export function itemName(itemId) {
  const item = ITEMS[itemId];
  return item ? item.name : itemId;
}
