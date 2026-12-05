/* ------------------------------------------------------------------
   Progression roadmap.

   Two tracks, both driven by counters the game already writes:

     match  — words hit inside the current run (`incrementMatch`). Drives
              the in-run celebration ladder up to 100.
     total  — lifetime words across every language (`getLifetimeWords`).
              Drives the long collection track, including animals.

   Nothing here mutates state. `evaluate()` is a pure projection of the
   two counters onto the milestone tables, so the roadmap page, the game
   HUD and any future notification all read the same source and cannot
   disagree about what is unlocked.
------------------------------------------------------------------ */

export type Track = 'match' | 'total';

export type RewardKind = 'tokens' | 'skip' | 'heart' | 'celebration' | 'theme' | 'companion' | 'badge';

export type Tier = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface Milestone {
  /** Counter value at which this unlocks. */
  at: number;
  track: Track;
  title: string;
  detail: string;
  reward: RewardKind;
  /** Human-readable reward amount, e.g. "+25 tokens". */
  rewardLabel: string;
  /** False while the reward is designed but not yet wired to anything. */
  live: boolean;
  /** Display glyph for gallery cards. Only companions set this today. */
  glyph?: string;
  /** Rarity — drives which emblem-* animation a gallery card gets. */
  tier?: Tier;
  /** Hidden until unlocked: the gallery card shows `❔`/`???`/`secretHint`
   *  instead of the real glyph/title/progress. Bot-Loko's whole point is
   *  discovering it exists, not counting down to it. */
  secret?: boolean;
  /** Shown in place of the progress line while `secret` and locked — a
   *  cryptic nudge, not a spoiler of the unlock condition itself. */
  secretHint?: string;
}

/**
 * Tier → one of the seven emblem-* keyframe animations already defined
 * in index.css (reused, not reinvented — see EMBLEMS in lib/emblems.ts
 * for the same vocabulary applied to level rewards). `common` gets no
 * animation; static is the right amount of flourish for the entry tier.
 */
export const TIER_ANIMATION: Record<Tier, string | null> = {
  common: null,
  uncommon: 'emblem-pulse',
  rare: 'emblem-flicker',
  epic: 'emblem-orbit',
  legendary: 'emblem-prism',
  mythic: 'emblem-shimmer',
};

/**
 * The in-run ladder to 100. These mirror what `use-celebration.ts`
 * actually does today — mini burst every 25, big every 50 (which also
 * unlocks boost), suBang every 100 (which activates boost).
 */
export const MATCH_MILESTONES: Milestone[] = [
  { at: 5,   track: 'match', title: 'Warm',          detail: 'Five in a row without stopping.',                   reward: 'badge',       rewardLabel: 'Warm badge',        live: true },
  { at: 10,  track: 'match', title: 'Rolling',       detail: 'Ten straight — the loop is holding.',               reward: 'badge',       rewardLabel: 'Rolling badge',     live: true },
  { at: 25,  track: 'match', title: 'First Burst',   detail: 'Your equipped celebration fires at mini intensity.', reward: 'tokens',      rewardLabel: '+25 tokens',        live: true  },
  { at: 50,  track: 'match', title: 'Boost Unlocked',detail: 'Big celebration, and Token Boost becomes available.', reward: 'celebration', rewardLabel: 'Boost unlocked',    live: true  },
  { at: 75,  track: 'match', title: 'Deep Run',      detail: 'Three quarters of the way to a century.',            reward: 'badge',       rewardLabel: '+1 skip',           live: true },
  { at: 100, track: 'match', title: 'Century',       detail: 'suBang celebration, and Token Boost activates.',     reward: 'celebration', rewardLabel: 'Boost activated',   live: true  },
];

/**
 * The long track. "What could animals be" — the answer this roadmap
 * commits to is *companions*: one animal per lifetime tier, each tied to
 * a language family, unlocked by total words spoken. They are collection
 * pieces first (a visible menagerie), and later a cosmetic that rides
 * along on the game screen where the floating "L" sits today.
 */
export const TOTAL_MILESTONES: Milestone[] = [
  /*
   * NiNi is the accessibility companion (see docs/COMPANIONS.md) — slower
   * pacing dressed as a charming sloth rather than an "easy mode" toggle.
   * Placed ahead of Wren deliberately: the player most likely to want
   * NiNi's slower pace is the one still finding their footing, so she
   * should be reachable before anything else in the menagerie.
   */
  { at: 5,     track: 'total', title: 'NiNi',      detail: 'Companion. Arrives first of all — the patient one, who gives you room to think.', reward: 'companion', rewardLabel: 'NiNi companion', live: true, glyph: '🦥', tier: 'common' },
  { at: 10,    track: 'total', title: 'Wren',      detail: 'Companion. Arrives fast so the system introduces itself early.', reward: 'companion', rewardLabel: 'Wren companion', live: true, glyph: '🐤', tier: 'common' },
  { at: 15, track: 'total', title: 'Pebble', detail: 'A little geode cheering for every new word. Cosmetic companion.', reward: 'companion', rewardLabel: 'Pebble companion', live: true, glyph: '🪨', tier: 'common' },
  { at: 25,    track: 'total', title: 'Sparrow',   detail: 'Companion. Small, quick, first to arrive.',          reward: 'companion', rewardLabel: 'Sparrow companion',  live: true, glyph: '🐦', tier: 'common' },
  { at: 50,    track: 'total', title: 'Otter',     detail: 'Companion. Playful — keeps the early stretch from feeling empty before Centurion.', reward: 'companion', rewardLabel: 'Otter companion', live: true, glyph: '🦦', tier: 'common' },
  { at: 75, track: 'total', title: 'Miso', detail: 'A night-market cat with a playful hello. Cosmetic companion.', reward: 'companion', rewardLabel: 'Miso companion', live: true, glyph: '🐱', tier: 'common' },
  { at: 100,   track: 'total', title: 'Centurion', detail: 'One hundred words banked across all languages.',     reward: 'tokens',    rewardLabel: '+100 tokens',        live: false, glyph: '💯' },
  { at: 150, track: 'total', title: 'Orbit', detail: 'A pocket planet that loves exploring. Cosmetic companion.', reward: 'companion', rewardLabel: 'Orbit companion', live: true, glyph: '🪐', tier: 'common' },
  { at: 250,   track: 'total', title: 'Fox',       detail: 'Companion. Arrives with a free skip stack.',         reward: 'companion', rewardLabel: 'Fox + 1 skip',       live: true, glyph: '🦊', tier: 'uncommon' },
  { at: 350, track: 'total', title: 'Glimmer', detail: 'A lantern moth that celebrates small wins. Cosmetic companion.', reward: 'companion', rewardLabel: 'Glimmer companion', live: true, glyph: '🦋', tier: 'common' },
  { at: 500,   track: 'total', title: 'Crane',     detail: 'Companion. Unlocks the Lingu Culture theme tier.',   reward: 'companion', rewardLabel: 'Crane + theme tier', live: true, glyph: '🦢', tier: 'uncommon' },
  { at: 1000,  track: 'total', title: 'Wolf',      detail: 'Companion. Pack animal — hearts start stacking.',    reward: 'companion', rewardLabel: 'Wolf + 3 hearts',    live: true, glyph: '🐺', tier: 'rare' },
  { at: 2500,  track: 'total', title: 'Tiger',     detail: 'Companion. Flag Tier singles unlock.',               reward: 'companion', rewardLabel: 'Tiger + flag tier',  live: true, glyph: '🐯', tier: 'rare' },
  { at: 5000,  track: 'total', title: 'Whale',     detail: 'Companion. The whole Flag Pack, no purchase.',       reward: 'companion', rewardLabel: 'Whale + flag pack',  live: true, glyph: '🐋', tier: 'epic' },
  { at: 10000, track: 'total', title: 'Dragon',    detail: 'Companion. Mythic tier, animated, one per account.', reward: 'companion', rewardLabel: 'Dragon + Mythic',    live: true, glyph: '🐉', tier: 'legendary' },
  /*
   * New concepts past the original ceiling. Kept on the same total-words
   * counter deliberately — a companion tier that needed its own tracker
   * would be a second economy to keep in sync, and the whole point of
   * this track is that it cannot desync from what was actually played.
   */
  { at: 20000, track: 'total', title: 'Phoenix',  detail: 'Companion. Reborn each Legacy Archive cycle — see docs/PROGRESSION.md.', reward: 'companion', rewardLabel: 'Phoenix + Legacy Archive', live: true, glyph: '🐦‍🔥', tier: 'mythic' },
  { at: 50000, track: 'total', title: 'Leviathan', detail: 'Companion. The last tier. A permanent nameplate flourish, not just an icon.', reward: 'companion', rewardLabel: 'Leviathan + nameplate', live: true, glyph: '🐙', tier: 'mythic' },
];

/**
 * New earnable *concepts*, not yet wired to a reward payout — proposed
 * here so the roadmap page has somewhere to show them and the next
 * implementation pass has a concrete list instead of a blank page.
 * Deliberately all derived from counters that already exist.
 */
export const CONCEPT_MILESTONES: Milestone[] = [
  {
    at: 3, track: 'total', title: 'Polyglot',
    detail: 'Earned by playing 3+ different languages, not by words in any one of them — rewards breadth instead of grinding a single language.',
    reward: 'badge', rewardLabel: 'Polyglot badge', live: true,
  },
  {
    at: 7, track: 'total', title: 'Streak Keeper',
    detail: 'Play on 7 different calendar days. A comeback track, not a punishing daily-streak that resets on one missed day.',
    reward: 'badge', rewardLabel: 'Streak Keeper badge', live: true,
  },
  {
    at: 1, track: 'total', title: 'Archivist',
    detail: 'Equip a Legacy theme or celebration at least once — a nudge toward the archived styles from earlier updates, not just the newest ones.',
    reward: 'badge', rewardLabel: 'Archivist badge', live: true,
  },
];

/**
 * LokCompanions: achievement-gated companions unlocked by an achievement id
 * (achievements.ts), not a words threshold, so they don't fit
 * TOTAL_MILESTONES' `at`-based projection. Reuses the exact
 * Milestone/GalleryCard/TIER_ANIMATION plumbing; `at` is unused for these
 * (kept 0 to satisfy the shared type) since unlock is a boolean achievement
 * flag rather than a counter comparison.
 */
export const LOK_COMPANIONS: Milestone[] = [
  {
    at: 0, track: 'total', title: 'Sir Baguette',
    detail: 'A baguette in a beret with a magnificent mustache. Earned, not found — awarded for mastering 50 French food words.',
    reward: 'companion', rewardLabel: 'Sir Baguette companion', live: true,
    glyph: '🥖', tier: 'legendary',
  },
  /* The Mi family — see docs/COMPANIONS.md. Earned by working through
     words of the shape each sibling handles, not by a words-total gate. */
  {
    at: 0, track: 'total', title: 'Mini-Mi',
    detail: 'The small one. Handles tiny words, and serves more of them.',
    reward: 'companion', rewardLabel: 'Mini-Mi companion', live: true,
    glyph: '🔹', tier: 'uncommon',
  },
  {
    at: 0, track: 'total', title: 'Big-Mi',
    detail: 'The large one. Handles big words, and pays per extra letter — the hardest words are finally worth the most.',
    reward: 'companion', rewardLabel: 'Big-Mi companion', live: true,
    glyph: '🔶', tier: 'rare',
  },
  {
    at: 0, track: 'total', title: 'Rando-Mi',
    detail: 'The unpredictable sibling. Length swings turn to turn, and the payout scales with the swing.',
    reward: 'companion', rewardLabel: 'Rando-Mi companion', live: true,
    glyph: '🎲', tier: 'epic',
  },
  {
    at: 0, track: 'total', title: 'Robot',
    detail: 'Precise, reliable, and generous with compliments. Generates a skip on a fixed schedule instead of a roll.',
    reward: 'companion', rewardLabel: 'Robot companion', live: true,
    glyph: '🤖', tier: 'uncommon',
  },
  {
    at: 0, track: 'total', title: 'Sprout',
    detail: 'A plant grows out of Sprout as you play — every 10 words a stage, every 30 a bloom and a reward.',
    reward: 'companion', rewardLabel: 'Sprout companion', live: true,
    glyph: '🌱', tier: 'uncommon',
  },
  /* Hidden — see docs/EVENTS.md's Bot-Loko lore and companions.ts's own
     comment. Nothing about it renders on the gallery card until unlocked;
     GalleryCard checks `secret` for that. */
  {
    at: 0, track: 'total', title: 'Bot-Loko',
    detail: 'A retrieval drone with a firmware fault — see docs/EVENTS.md for the full lore.',
    reward: 'companion', rewardLabel: 'Bot-Loko companion', live: true,
    glyph: '🦇', tier: 'rare',
    secret: true,
    secretHint: 'Something keeps circling your skips. Catch it in the act.',
  },
];

export const ALL_MILESTONES = [...MATCH_MILESTONES, ...TOTAL_MILESTONES];

export interface TrackState {
  milestones: (Milestone & { unlocked: boolean })[];
  /** The next locked milestone, or null when the track is complete. */
  next: Milestone | null;
  /** 0–1 progress towards `next`, measured from the previous milestone. */
  progress: number;
}

function project(list: Milestone[], value: number): TrackState {
  const milestones = list.map((m) => ({ ...m, unlocked: value >= m.at }));
  const next = list.find((m) => value < m.at) ?? null;
  if (!next) return { milestones, next: null, progress: 1 };

  const prevAt = [...list].reverse().find((m) => m.at <= value)?.at ?? 0;
  const span = next.at - prevAt;
  const progress = span <= 0 ? 0 : Math.min(1, Math.max(0, (value - prevAt) / span));
  return { milestones, next, progress };
}

export function evaluate(matchCount: number, totalWords: number): {
  match: TrackState;
  total: TrackState;
} {
  return {
    match: project(MATCH_MILESTONES, matchCount),
    total: project(TOTAL_MILESTONES, totalWords),
  };
}
