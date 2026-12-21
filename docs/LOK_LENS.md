# Lok Lens in LokLingu

Swipe a finger across English words on a reading screen and see them in the language you study. This app uses the universal Lok Lens from Lok-EcoSystsem (`lok-lens/`, vendored at `artifacts/lok-lingu/src/lib/lok-lens/`, never edit it here). Standard: `docs/LOK_LENS_STANDARD.md` in Lok-EcoSystsem.

## How to use it (players)
1. Settings, Lok Lens, switch it on. It is off by default.
2. Pick the language to learn. This is the same language the rest of the app uses.
3. On a reading screen (roadmap, updates, journal, library text, settings) slide a finger across words. They glow and a card shows the meaning, the whole sentence when we have it, a grammar note, Hear it and Save word.
4. Saved words are listed in Settings under Lok Lens and kept on this device.
5. Keyboard: Tab to a paragraph, arrows move, Shift extends, Enter asks, Escape closes.

## Where it is off (so no one can peek at answers)
`/game`, `/draw`, `/vault`, `/rush`, `/study/deck`, `/numbers/listen`, `/numbers/everyday`, `/phrases/missions`, `/onboarding`. List: `LENS_OFF_ROUTES` in `src/lib/lens.ts`. Add `data-lok-lens-off` to any other element that shows an answer. Text already marked with another `lang` is skipped.

## Packs
`public/lens/<lang>.json` for all 17 study languages (es fr it de ja ko pt zh ru ar hi nl pl sv tr th vi), built from LokLingu's own vocabulary rows, practical phrases and game word lists by `node scripts/build-lens-packs.mjs` (`pnpm run build:lens-packs`). About 1,250 words and 420 phrases each, 40 to 50 KB, fetched only when needed. Spanish also gets the aligned sentences shared in the universal package (the "I like French fries" example). Rebuild the packs whenever vocabulary changes. Status of the data: editorial draft, not native reviewed, and the card says so.

## Files
- `src/lib/lens.ts`: LokLingu's settings for the engine (keys, quiz routes, wording, feel).
- `src/components/lens-host.tsx`: mounts it once. `src/components/lens-settings.tsx`: Settings block.
- `src/lib/lok-lens/`: vendored engine. `scripts/build-lens-packs.mjs`, `tests/lens.test.mjs`.
- The engine loads lazily only when Lens is switched on: startup JS went 229.5 to 230.5 kB gzip (limit 250).

## Tested
Headless Chrome, 390 by 800 and 780 by 390: swipe, save, list for several words, keyboard, quiz route off, settings block, page text unchanged, no page errors. `node --test tests/lens.test.mjs` (4 tests) and the existing quality test pass.

## Not checked
Real iPhone and Android (touch scrolling against the swipe, haptics, speech voices); languages other than Spanish were only checked by the automated pack test, not by eye; right-to-left (Arabic) card layout; native review of any pack.

## Next
Feed saved words into the daily deck and recall; Drip, Guess first and Parallel modes; highlight the matched piece in the translated sentence; an `auto-l10n align` step for aligned sentence packs in every language.

## Update 2026-12-21: pairs, panel, translator

Settings now embeds the shared panel (From, swap arrow, To, any of the 18 languages either way, modes, Drip, typed translator, practice, gap list). Packs are one file per language lined up with `public/lens/concepts.json`; any pair is built on demand (`loadPair`). Storage keys: `lok-lingu-lens`, `-lens-from`, `-lens-to`, `-lens-mode`, `-lens-drip`. Rebuild packs with `pnpm build:lens-packs`; tests with `pnpm test:lens`.
