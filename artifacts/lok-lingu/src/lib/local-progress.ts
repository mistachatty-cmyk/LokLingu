export interface LocalScore {
  id: number;
  userId: number;
  language: string;
  category: string;
  count: number;
  createdAt: string;
}

const LOCAL_SCORES_KEY = 'lok-lingu-local-scores';
function validScore(value:unknown):value is LocalScore{
  if(!value||typeof value!=='object')return false;
  const v=value as Partial<LocalScore>;
  return Number.isSafeInteger(v.id)&&Number.isSafeInteger(v.userId)&&Number.isSafeInteger(v.count)&&Number(v.count)>=0&&typeof v.language==='string'&&typeof v.category==='string'&&typeof v.createdAt==='string'&&Number.isFinite(Date.parse(v.createdAt));
}
function readScores():LocalScore[]{
  const value=JSON.parse(localStorage.getItem(LOCAL_SCORES_KEY)??'[]');
  return Array.isArray(value)?value.filter(validScore).slice(0,100):[];
}


export function saveLocalScore(score: Omit<LocalScore, 'id' | 'createdAt'>) {
  try {
    const scores = readScores();
    const newScore: LocalScore = {
      ...score,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };
    if(!validScore(newScore))return;
    scores.unshift(newScore);
    localStorage.setItem(LOCAL_SCORES_KEY, JSON.stringify(scores.slice(0, 100)));
  } catch (err) {
    console.error('Failed to save score locally', err);
  }
}

export function getLocalScores(userId?: number): LocalScore[] {
  try {
    const scores=readScores();
    return userId ? scores.filter((s) => s.userId === userId) : scores;
  } catch (err) {
    console.error('Failed to read local scores', err);
    return [];
  }
}

export function getLocalUserStats(userId: number, allDeviceHistory = false) {
  const scores = getLocalScores(allDeviceHistory ? undefined : userId).slice().sort((a,b)=>b.count-a.count);
  const totalGames = scores.length;
  const bestCount = scores.length > 0 ? Math.max(...scores.map((s) => s.count)) : 0;
  const totalWordsSpoken = scores.reduce((acc, s) => acc + s.count, 0);

  const langCounts: Record<string, number> = Object.create(null);
  const catCounts: Record<string, number> = Object.create(null);
  for (const s of scores) {
    langCounts[s.language] = (langCounts[s.language] ?? 0) + 1;
    catCounts[s.category] = (catCounts[s.category] ?? 0) + 1;
  }

  const favoriteLanguage =
    Object.keys(langCounts).sort((a, b) => langCounts[b] - langCounts[a])[0] ?? null;
  const favoriteCategory =
    Object.keys(catCounts).sort((a, b) => catCounts[b] - catCounts[a])[0] ?? null;

  return {
    userId,
    totalGames,
    bestCount,
    totalWordsSpoken,
    favoriteLanguage,
    favoriteCategory,
    personalBests: scores.slice(0, 10),
  };
}

const LIFETIME_PREFIX = 'lok-lingu-lifetime-';

/**
 * Lifetime words for one language, the series behind the stats pie.
 * Only the drawing game used to write these, so a voice player's chart
 * stayed empty no matter how long they played.
 */
export function incrementLifetimeWords(language: string, by = 1): void {
  if (!language || language === 'tokens') return;
  try {
    const key = `${LIFETIME_PREFIX}${language}`;
    const current = parseInt(localStorage.getItem(key) || '0', 10) || 0;
    localStorage.setItem(key, String(current + by));
  } catch {
    /* storage unavailable (private mode) — scores still save per run */
  }
}

export function getLifetimeWords(): Record<string, number> {
  const out: Record<string, number> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(LIFETIME_PREFIX)) continue;
      const lang = key.slice(LIFETIME_PREFIX.length);
      if (lang === 'tokens') continue;
      const val = parseInt(localStorage.getItem(key) || '0', 10) || 0;
      if (val > 0) out[lang] = val;
    }
  } catch {
    /* ignore */
  }
  return out;
}
