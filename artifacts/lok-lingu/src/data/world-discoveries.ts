/** Authored scene landmarks. Coordinates use PixelScene's 160 × 92 view box. */
export interface WorldDiscovery {
  id: string;
  object: string;
  word: string;
  translation: string;
  detail: string;
  choices: readonly string[];
  x: number;
  y: number;
  stop: number;
}
export const WORLD_DISCOVERIES: Record<string, readonly WorldDiscovery[]> = {
  'cafe-es': [
    {id:'machine', object:'Espresso machine', word:'la máquina de café', translation:'the coffee machine', detail:'Look past the counter: that little machine is ready for the morning rush.', choices:['the coffee cup','the bill'], x:55,y:43,stop:42},
    {id:'cup', object:'Coffee cup', word:'la taza', translation:'the cup', detail:'A cup waits on the counter, with a little curl of steam above it.', choices:['the table','the window'], x:102,y:48,stop:118},
  ],
  'station-es': [
    {id:'train', object:'Train', word:'el tren', translation:'the train', detail:'The train is waiting behind the platform. Find its name before you board.', choices:['the station','the ticket'], x:34,y:36,stop:42},
    {id:'luggage', object:'Suitcase', word:'la maleta', translation:'the suitcase', detail:'A traveler left a suitcase beside the platform. The word is useful for any journey.', choices:['the clock','the seat'], x:129,y:59,stop:125},
  ],
  'market-es': [
    {id:'apples', object:'Apples', word:'las manzanas', translation:'the apples', detail:'Red apples are stacked beside the stall, ready to go into a shopping bag.', choices:['the oranges','the pears'], x:34,y:52,stop:31},
    {id:'oranges', object:'Oranges', word:'las naranjas', translation:'the oranges', detail:'Golden oranges fill the crate on the other side of the counter.', choices:['the apples','the lemons'], x:120,y:52,stop:122},
  ],
  'bakery-fr': [
    {id:'bread', object:'Bread', word:'le pain', translation:'the bread', detail:'Warm bread lines the shelf. Learn its name before the bakery visit.', choices:['the butter','the flour'], x:50,y:39,stop:40},
    {id:'window', object:'Window', word:'la fenêtre', translation:'the window', detail:'Soft daylight pours through the window and onto the counter.', choices:['the door','the floor'], x:135,y:34,stop:124},
  ],
  'ramen-ja': [
    {id:'lantern', object:'Lantern', word:'ちょうちん', translation:'lantern', detail:'A red lantern glows at the shop entrance. This is its Japanese name (chōchin).', choices:['curtain','chopsticks'], x:18,y:17,stop:22},
    {id:'bowl', object:'Bowl', word:'どんぶり', translation:'large bowl', detail:'Steam rises from the deep bowl on the counter (donburi).', choices:['plate','cup'], x:109,y:50,stop:118},
  ],
  'gallery-fr': [
    {id:'painting',object:'Painting',word:'le tableau',translation:'the painting',detail:'An original landscape hangs in a gold frame.',choices:['the sculpture','the window'],x:35,y:32,stop:35},
    {id:'sculpture',object:'Sculpture',word:'la sculpture',translation:'the sculpture',detail:'A carved figure rests on a plinth.',choices:['the painting','the ticket'],x:128,y:39,stop:128},
  ],
  'bookshop-ja': [
    {id:'book',object:'Book',word:'本',translation:'book',detail:'The shelves are full of stories (hon).',choices:['newspaper','pencil'],x:30,y:34,stop:30},
    {id:'bookmark',object:'Bookmark',word:'しおり',translation:'bookmark',detail:'A bookmark marks the place where you stopped reading.',choices:['bag','chair'],x:123,y:50,stop:123},
  ],
  'tram-es': [
    {id:'tram',object:'Tram',word:'el tranvía',translation:'the tram',detail:'A tram carries passengers along the city streets.',choices:['the train','the bicycle'],x:31,y:32,stop:31},
    {id:'machine',object:'Ticket machine',word:'la máquina expendedora',translation:'the vending machine',detail:'The small machine sells tickets to travelers.',choices:['the platform','the seat'],x:129,y:51,stop:129},
  ],
};
export const DISCOVERY_KEY = 'lok-lingu-world-discoveries-v1';
export type Discoveries = Record<string, string[]>;

export function readDiscoveries(): Discoveries {
  const result: Discoveries = Object.create(null);
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(DISCOVERY_KEY) ?? '{}');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return result;
    for (const [id, spots] of Object.entries(WORLD_DISCOVERIES)) {
      const found = (raw as Record<string, unknown>)[id];
      if (Array.isArray(found)) result[id] = spots.filter(s=>found.includes(s.id)).map(s=>s.id);
    }
  } catch { /* Malformed storage is not a reason to block play. */ }
  return result;
}
export function discover(previous: Discoveries, world: string, spot: string): Discoveries {
  if (!Object.hasOwn(WORLD_DISCOVERIES, world) || !WORLD_DISCOVERIES[world].some(s=>s.id===spot)) return previous;
  if (previous[world]?.includes(spot)) return previous;
  return {...previous, [world]: [...(previous[world] ?? []),spot]};
}
export function saveDiscoveries(value: Discoveries): boolean {
  try { localStorage.setItem(DISCOVERY_KEY,JSON.stringify(value)); return true; } catch { return false; }
}
export function discoveryCount(value: Discoveries): number {
  return Object.entries(WORLD_DISCOVERIES).reduce((n,[id,spots])=>n+spots.filter(s=>value[id]?.includes(s.id)).length,0);
}
