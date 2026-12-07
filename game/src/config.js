// config.js — constants for "The Clockmaker's Moth".
// One job: every number, name, colour and line the game uses, in one place.

export const GAME_TITLE = "The Clockmaker's Moth";

export const CANVAS_W = 1280;
export const CANVAS_H = 720;
export const SCENE_H = 600; // the painted room, y 0..600
export const DIALOGUE_Y = 600; // dialogue bar, y 600..658
export const DIALOGUE_H = 58;
export const INVENTORY_Y = 658; // inventory strip, y 658..720
export const INVENTORY_H = 62;

export const FLOOR_Y = 520; // where feet stand
export const WALK_SPEED = 280; // px per second

// The world's one-sentence internal logic (cartoon logic):
// in Tobin's workshop, everything runs on time, light, and kindness.
export const WORLD_RULE =
  "In Tobin's workshop, everything runs on time, light, and kindness.";

// Hotspots. Three on the main chain, plus one optional side puzzle:
// the little clock stopped at three and can be wound with the brass key.
export const HOTSPOTS = {
  clock: {
    id: "clock",
    name: "Great Clock",
    rect: { x: 452, y: 84, w: 216, h: 336 },
    groundX: 560,
    marker: { x: 560, y: 120 },
  },
  workbench: {
    id: "workbench",
    name: "Workbench",
    rect: { x: 836, y: 356, w: 416, h: 232 },
    groundX: 1010,
    marker: { x: 1040, y: 400 },
  },
  window: {
    id: "window",
    name: "Round Window",
    rect: { x: 968, y: 58, w: 188, h: 188 },
    groundX: 1060,
    marker: { x: 1062, y: 150 },
  },
  little: {
    id: "little",
    name: "Little Clock",
    rect: { x: 50, y: 76, w: 84, h: 84 },
    groundX: 92,
    marker: { x: 92, y: 118 },
  },
};

// Tobin, the clockmaker. Click him to talk; he is the hint book.
// He stands at the right end of the bench, clear of the drawer and candle.
export const TOBIN = {
  name: "Tobin",
  rect: { x: 1096, y: 296, w: 130, h: 288 },
  groundX: 1150,
  standX: 1150,
  standY: FLOOR_Y,
};

// Wren, the player. Starts by the door, left side.
export const WREN_START_X = 150;

export const ITEMS = {
  key: { id: "key", name: "Brass Key", slot: 0 },
  candle: { id: "candle", name: "Candle", slot: 1 },
};

// Dialogue lines. Speaker "Wren" is the player, "Tobin" the clockmaker,
// "Narrator" is a plain observation line.
export const LINES = {
  intro: {
    speaker: "Tobin",
    text: "Evening, Wren. The great clock stopped when the moth arrived. It needs winding. First, have a look about — the drawer sticks; give it a pull.",
  },
  takeKey: {
    speaker: "Wren",
    text: "A brass key, still warm from Tobin's pocket. It fits the great clock — and something else is still in the drawer.",
  },
  takeCandle: {
    speaker: "Wren",
    text: "A stub of candle. Tobin keeps a spare in the drawer for when the lamp gutters. It smells of beeswax and old rain.",
  },
  benchDone: {
    speaker: "Wren",
    text: "The bench is tidy now: gears in a row, tools asleep, nothing else to take.",
  },
  clockDark: {
    speaker: "Wren",
    text: "Too dark to see the works. The clock face stares back, unlit, hands frozen at dusk.",
  },
  clockDarkAgain: {
    speaker: "Tobin",
    text: "Light the works first. A clock you cannot see is a door you cannot find.",
  },
  candleOnClock: {
    speaker: "Wren",
    text: "Candlelight finds the works — and something pale, fluttering, caught in the gears. A moon-moth. Grandmother said one only comes where a promise is waiting.",
  },
  mothFreed: {
    speaker: "Wren",
    text: "Out you go, little one. The window is open and the night is full of light.",
  },
  mothFreedTobin: {
    speaker: "Tobin",
    text: "You let it go. The clock will remember that. So will I.",
  },
  windTooEarly: {
    speaker: "Tobin",
    text: "Not yet — the moth is still in the works. Wind it now and you'll wind the moth in too.",
  },
  windReady: {
    speaker: "Wren",
    text: "The works are clear. The keyhole waits, patient as a held breath.",
  },
  win: {
    speaker: "Tobin",
    text: "Listen. That's the sound of a kept promise.",
  },
  winBanner: "The clock is alive again",
  winBannerSub: "Wren kept the promise. The town will hear the hour tonight.",
  windowDusk: {
    speaker: "Wren",
    text: "Dusk is coming on. Moths gather at the glass, patient as punctuation.",
  },
  windowMoth: {
    speaker: "Wren",
    text: "The moon-moth rests on the glass, wings folded like a letter.",
  },
  wrongKeyOnBench: {
    speaker: "Wren",
    text: "The key is for the clock, not the bench.",
  },
  wrongCandleOnBench: {
    speaker: "Wren",
    text: "The candle belongs to the dark, not the bench.",
  },
  wrongKeyOnWindow: {
    speaker: "Wren",
    text: "The window has no keyhole. It only has weather.",
  },
  wrongCandleOnWindow: {
    speaker: "Wren",
    text: "The candle would only fog the glass. The dusk out there is light enough.",
  },
  candleAlreadyLit: {
    speaker: "Wren",
    text: "The candlelight already shows the works.",
  },
  clockWound: {
    speaker: "Wren",
    text: "Tick. Tock. Tick. Tock. The whole room is breathing again.",
  },
  // The little clock: a side puzzle, optional, never on the critical path.
  littleWound: {
    speaker: "Tobin",
    text: "There. Now it can go back to pretending it's the great clock.",
  },
  littleNeedsWinding: {
    speaker: "Wren",
    text: "The little clock stopped years ago. It needs winding, like its big brother.",
  },
  littleCandle: {
    speaker: "Wren",
    text: "The little clock doesn't need light. It needs winding.",
  },
  littleTicking: {
    speaker: "Wren",
    text: "It ticks along happily now, keeping its own small time.",
  },
};

// Tobin's talk lines, by progress state. He is the in-game hint book:
// each state gives a light push first, then a clearer clue on the next click.
export const TOBIN_TALK = {
  start: [
    "Evening, Wren. The great clock stopped at the exact moment the moth arrived.",
    "The key's in the drawer — I was halfway up the ladder when the moth came. Give the drawer a pull.",
  ],
  hasKey: [
    "A key is a good start. But the works are dark as a pocket.",
    "You'll want light. There's a candle on the bench, if you haven't taken it.",
  ],
  hasBoth: [
    "Light the works first. A clock you cannot see is a door you cannot find.",
    "Take the candle to the great clock. Let it look inside.",
  ],
  mothSeen: [
    "Careful — that's a moon-moth. It only lands where the light is honest.",
    "Let it out gently. It is caught in the works, not part of them.",
  ],
  mothFreed: [
    "You let it go. The clock will remember that. So will I.",
    "Now — the key. Wind it like you mean it.",
  ],
  won: [
    "Listen. That's the sound of a kept promise.",
    "The town will hear the hour tonight, because you stopped to let a moth go.",
  ],
};

// Examine lines for the wall of small clocks (humour, story-first).
export const SMALL_CLOCK_JOKES = [
  "That one says three o'clock. It has said three o'clock since Tuesday.",
  "This one runs backwards. Tobin calls it 'the optimist'.",
  "This one chimes thirteen. Tobin won't explain why.",
];

// Right-click Look lines: the second verb. Each one carries a little of the
// world — the town's stakes, Tobin's history, the old moth folklore.
export const LOOK = {
  clock: {
    speaker: "Wren",
    text: "The great clock has kept the town's hours for a hundred years. Tonight it is silent, and the whole town is holding its breath.",
  },
  workbench: {
    speaker: "Wren",
    text: "Every tool has its place, and every place has a story. Tobin can tell you all of them.",
  },
  window: {
    speaker: "Wren",
    text: "Old folks say a moth at the window is a letter from someone who's gone.",
  },
  little: {
    speaker: "Wren",
    text: "A little clock that stopped at three. It needs winding, like its big brother.",
  },
  tobin: {
    speaker: "Wren",
    text: "Tobin has kept this town's time for fifty years. His hands don't climb the way they used to — that's why you're here.",
  },
};

// Palette: amber lamplight, teal cloak, deep brown wood.
export const COLORS = {
  wall: "#8a6a4f",
  wallDark: "#6e5238",
  wainscot: "#5d4128",
  floor: "#7a5233",
  floorDark: "#65421f",
  rug: "#a33e2e",
  rugEdge: "#d9a441",
  clockCase: "#4a2f1d",
  clockFace: "#f7ead0",
  clockGold: "#d9a441",
  brass: "#c9973f",
  candleGlow: "#ffcf7d",
  windowSky: "#2e3a5c",
  windowDusk: "#e08a4c",
  teal: "#2f7f7a",
  tealDark: "#256662",
  tobinCoat: "#6b4a2f",
  moth: "#f2ead8",
  gold: "#e8b64c",
  dialogueBg: "#241a12",
  dialogueBorder: "#d9a441",
  inventoryBg: "#1d150e",
  text: "#f7ead0",
  textDim: "#cbb693",
};
