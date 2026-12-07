// The Last Lantern — every tuning number, colour, hotspot and line of dialogue in one
// place. The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 600 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Mira, the player character: how fast she walks, how big she reads on screen. */
export const MIRA = { width: 54, height: 132, speed: 260 };

/** The festival bell rings at six; the clock starts stopped at ten to six. */
export const FESTIVAL_HOUR = 6;

export const PALETTE = {
  wall: '#3a2f28',
  wallDark: '#2b211c',
  floor: '#4a3527',
  floorLight: '#5d4433',
  sky: '#2c3e55',
  skyGlow: '#e8a34c',
  brass: '#d9a441',
  brassDark: '#9a6f24',
  lanternGlass: '#ffd98a',
  ember: '#ff9d3c',
  teal: '#4fa8a0',
  ink: '#f3e9d2',
  muted: '#c9b18c',
  panel: 'rgba(24, 16, 12, 0.92)',
  panelEdge: '#8a6a3f',
  hotspot: '#ffd98a',
  scarf: '#c0392b',
  coat: '#3e5c76',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'last-lantern.best-seconds';

/**
 * The room's hotspots. Each one is a painted thing you can click: a rectangle in logical
 * coordinates, a walk-to point on the floor, a verb the cursor shows, and a short label.
 * `id` is the name the state machine and the dialogue use; nothing here is a copy of
 * another game's room — the workshop, its keeper and its lantern are invented here.
 */
export const HOTSPOTS = [
  {
    id: 'window', kind: 'look', label: 'Round window',
    rect: { x: 64, y: 58, width: 220, height: 220 },
    walkTo: { x: 190, y: 592 },
  },
  {
    id: 'shelf', kind: 'take', label: 'Shelf — oil can',
    rect: { x: 330, y: 84, width: 240, height: 110 },
    walkTo: { x: 450, y: 592 },
  },
  {
    id: 'clock', kind: 'use', label: 'The old clock',
    rect: { x: 596, y: 52, width: 128, height: 196 },
    walkTo: { x: 660, y: 592 },
  },
  {
    id: 'lantern', kind: 'use', label: 'The Great Lantern',
    rect: { x: 830, y: 96, width: 190, height: 300 },
    walkTo: { x: 920, y: 592 },
  },
  {
    id: 'bram', kind: 'talk', label: 'Bram, the keeper',
    rect: { x: 452, y: 300, width: 120, height: 292 },
    walkTo: { x: 560, y: 592 },
  },
  {
    id: 'wick', kind: 'take', label: 'Wick spool',
    rect: { x: 292, y: 408, width: 110, height: 76 },
    walkTo: { x: 350, y: 592 },
  },
  {
    id: 'drawer', kind: 'use', label: 'The stuck drawer',
    rect: { x: 118, y: 472, width: 180, height: 92 },
    walkTo: { x: 210, y: 592 },
  },
  {
    id: 'door', kind: 'look', label: 'Door to the square',
    rect: { x: 1092, y: 196, width: 140, height: 396 },
    walkTo: { x: 1130, y: 592 },
  },
];

/** Everything Mira can carry. `icon` is drawn by the renderer; `blurb` is its Look line. */
export const ITEMS = {
  notebook: {
    name: 'Notebook', icon: 'book',
    blurb: 'Your notebook, in your own hand: “Festival. Six o’clock. Light the lantern. Don’t forget the wick.”',
  },
  locket: {
    name: 'Brass locket', icon: 'locket',
    blurb: 'Mother’s locket. She kept the lantern before Bram. It still smells faintly of rain.',
  },
  oilcan: {
    name: 'Oil can', icon: 'oilcan',
    blurb: 'A squat oil can, half full. It sloshes, patient.',
  },
  wick: {
    name: 'Wick spool', icon: 'wick',
    blurb: 'A spool of fresh wick. Bram winds them himself, every spring.',
  },
  key: {
    name: 'Brass key', icon: 'key',
    blurb: 'The clock key, warm as a secret. It fits the winding hole, and nothing else.',
  },
  matchbox: {
    name: 'Matchbox', icon: 'matchbox',
    blurb: 'Bram’s matches. Strike one and the room holds its breath.',
  },
  oiledwick: {
    name: 'Oiled wick', icon: 'oiledwick',
    blurb: 'A wick steeped in oil, ready for the lantern’s heart.',
  },
};

/** What Mira starts carrying — two objects in the strip from the first frame. */
export const START_INVENTORY = ['notebook', 'locket'];

/**
 * Bram remembers what you did. His talk lines are picked by the flags you have earned,
 * newest first: wound the clock, and he hands you his matches; lit the lantern, and
 * the festival begins. Every other line is a plain talk line keyed the same way.
 */
export const DIALOGUE = {
  intro: [
    { who: 'Bram', text: 'Mira! The festival bell rings at six, and the Great Lantern is dark. The clock stopped at ten to six — wind her, and we still have a chance.' },
    { who: 'Mira', text: 'Then I’d better hurry. The key is in the bench drawer, isn’t it? The one that sticks?' },
    { who: 'Bram', text: 'Aye. Stuck fast since the storm. Oil will free it — there’s a can on the shelf.' },
  ],
  bramBeforeClock: [
    { who: 'Bram', text: 'The clock, Mira. She stopped at ten to six. Her key is in the bench drawer — it sticks something awful. Oil it first.' },
  ],
  bramAfterClock: [
    { who: 'Bram', text: 'There she sings! You wound her, Mira — I heard it from the stairs. Here — take my matches. Light her wick and the town will glow.' },
  ],
  bramAfterLantern: [
    { who: 'Bram', text: 'Look at her burn! Your mother would be proud, Mira. Ring the bell — the festival is ours.' },
  ],
  bramIdle: [
    { who: 'Bram', text: 'Wind the clock, Mira. Six o’clock waits for no keeper.' },
  ],
  win: [
    { who: 'Mira', text: 'The Great Lantern burns again — gold spilling over the whole square.' },
    { who: 'Bram', text: 'You did it, Mira. You wound the clock, you lit the light. The town will remember this night.' },
  ],
};

/** One-line reactions, keyed by what you clicked and what you held. */
export const LINES = {
  lookWindow: { who: 'Mira', text: 'Rain on the glass. The festival crowd is already gathering below, umbrellas like mushrooms.' },
  lookDoor: { who: 'Mira', text: 'The door to the square. Beyond it, the whole town is waiting for the light.' },
  lookClockStopped: { who: 'Mira', text: 'The old clock. Ten to six, frozen. Her hands haven’t moved since the storm.' },
  lookClockWound: { who: 'Mira', text: 'The old clock, singing again. Ten to six no longer — she keeps true time now.' },
  lookLanternDark: { who: 'Mira', text: 'The Great Lantern. Dark glass, cold brass. She needs a fresh wick — and a flame.' },
  lookLanternWicked: { who: 'Mira', text: 'The wick sits in the lantern’s heart, oiled and ready. Now — a flame.' },
  lookLanternLit: { who: 'Mira', text: 'The Great Lantern burns, gold spilling over the whole square. We did it.' },
  lookDrawerStuck: { who: 'Mira', text: 'Stuck fast. The wood swelled in the storm. A drop of oil would free it.' },
  lookDrawerOpen: { who: 'Mira', text: 'The drawer stands open, empty now. Its key is in my pocket.' },
  lookBram: { who: 'Mira', text: 'Bram, keeper of this light for forty years. His beard is grey; his eyes are not.' },
  takeOilcan: { who: 'Mira', text: 'You take the oil can. It sloshes, patient.' },
  takeWick: { who: 'Mira', text: 'A spool of fresh wick. Bram winds them himself, every spring.' },
  takeOilcanAgain: { who: 'Mira', text: 'The shelf is bare now — the oil can is already in my pocket.' },
  takeWickAgain: { who: 'Mira', text: 'Only dust on the bench where the wick spool was.' },
  oilDrawer: { who: 'Mira', text: 'A drop of oil, a patient pull — the drawer sighs open. Inside: the brass clock key.' },
  oilDrawerAgain: { who: 'Mira', text: 'The drawer is open already. No more oil needed.' },
  windClock: { who: 'Mira', text: 'Click… whirr… DONG. Six o’clock. The old clock sings again, and somewhere below, the town hears it.' },
  windClockAgain: { who: 'Mira', text: 'She’s wound already — listen, she ticks like a heartbeat.' },
  placeWick: { who: 'Mira', text: 'The oiled wick settles into the lantern’s heart. Now — a flame.' },
  lightLantern: { who: 'Mira', text: 'The match catches. Gold climbs the glass — the Great Lantern burns!' },
  needKey: { who: 'Mira', text: 'The winding hole is empty. Her key must be somewhere in this room.' },
  needWick: { who: 'Mira', text: 'The lantern’s heart is empty. She needs a fresh wick first.' },
  needFlame: { who: 'Mira', text: 'The wick is ready, but my hands hold no flame. Bram keeps the matches.' },
  wrongOilClock: { who: 'Mira', text: 'Oil on the clock? She needs winding, not greasing.' },
  wrongKeyDrawer: { who: 'Mira', text: 'The key doesn’t fit the drawer — it belongs to the clock.' },
  wrongMatchClock: { who: 'Mira', text: 'Bram would have my hide if I struck a match near the clock.' },
  wrongOilLantern: { who: 'Mira', text: 'Pour oil straight into the lantern? The wick carries the oil — not the glass.' },
  wrongKeyLantern: { who: 'Mira', text: 'The clock key won’t light a lantern. It winds time, not fire.' },
  wrongGeneric: { who: 'Mira', text: 'That won’t do anything here. The story wants something else.' },
  combineWickOil: { who: 'Mira', text: 'You steep the wick in oil until it drinks its fill. An oiled wick — ready for the lantern.' },
  combineOther: { who: 'Mira', text: 'Those two don’t belong together. The puzzle is elsewhere.' },
  selectItem: { who: '', text: '' },
};
