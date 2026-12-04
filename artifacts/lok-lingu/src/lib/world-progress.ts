export type WorldDifficulty = 'guided' | 'immersion';
export interface WorldVisit {
  stars: number;
  paths: string[];
  visits: number;
  immersionPaths: string[];
}
export type WorldPassport = Record<string, WorldVisit>;
export const WORLD_KEY = 'lok-lingu-world-passport-v2';
export const LEGACY_WORLD_KEY = 'lok-lingu-adventure-completions';

function object(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function count(value: unknown, max = Number.MAX_SAFE_INTEGER): number {
  return typeof value === 'number' && Number.isSafeInteger(value) ? Math.max(0, Math.min(max, value)) : 0;
}
function strings(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === 'string' && item.length > 0))] : [];
}
function read(key: string): Record<string, unknown> {
  try { return object(JSON.parse(localStorage.getItem(key) ?? '{}')); } catch { return {}; }
}
/** Accept legacy stars without inventing an ending that was never played. */
export function readPassport(): WorldPassport {
  const output: WorldPassport = Object.create(null);
  for (const [id, stars] of Object.entries(read(LEGACY_WORLD_KEY))) {
    const score = count(stars, 3);
    if (score) output[id] = {stars:score, paths:[], visits:1, immersionPaths:[]};
  }
  for (const [id, raw] of Object.entries(read(WORLD_KEY))) {
    const entry = object(raw);
    const stars = Math.max(count(entry.stars, 3), output[id]?.stars ?? 0);
    if (stars) output[id] = {stars, paths:strings(entry.paths), visits:Math.max(1,count(entry.visits)), immersionPaths:strings(entry.immersionPaths)};
  }
  return output;
}
export function completeVisit(passport: WorldPassport, id: string, path: string, mistakes: number, difficulty: WorldDifficulty, assisted: boolean): WorldPassport {
  const prior = Object.hasOwn(passport, id) ? passport[id] : undefined;
  const stars = mistakes === 0 && !assisted ? 3 : mistakes <= 2 ? 2 : 1;
  return {...passport, [id]: {
    stars: Math.max(prior?.stars ?? 0, stars),
    paths: [...new Set([...(prior?.paths ?? []), path])],
    visits: Math.min(Number.MAX_SAFE_INTEGER, (prior?.visits ?? 0)+1),
    immersionPaths: [...new Set([...(prior?.immersionPaths ?? []), ...(difficulty === 'immersion' && !assisted ? [path] : [])])],
  }};
}
export function savePassport(passport: WorldPassport): boolean {
  try { localStorage.setItem(WORLD_KEY, JSON.stringify(passport)); return true; } catch { return false; }
}
