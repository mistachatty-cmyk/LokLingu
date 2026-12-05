# LokLingu — quality audit and implementation roadmap

Audited December 3, 2026 (ET) · main revision `c3d0997`
Target: [lingu.gsix.online](https://lingu.gsix.online) · Vercel project `loklingu`

## Product direction

Keep LokLingu an arcade-first language learning experience, not a generic lesson app. Preserve speech, drawing, visual rewards, companion personality, and free learning. Make the foundation trustworthy before adding more large systems.

## Baseline evidence

- Local Vite production build succeeded: 3,059 modules; entry JS 1,502.72 kB minified / 449.24 kB gzip; CSS 256.84 kB / 39.61 kB gzip. Shared library and frontend TypeScript checks passed when executed directly in the correct build order.
- Workspace's declared package manager is pnpm 10.26.1; environment pnpm 11.25.0 rejected unspecified dependency build-script approvals for esbuild and tesseract.js. Pin and validate the supported tooling workflow; do not blindly enable arbitrary lifecycle scripts.
- Vercel reports the latest production attempt (playtime integration / build gate, c3c84825) canceled. Most recent READY production record is 8f8b9f75 (GSix account). Domain attached and verified; this is deployment metadata, not a live browser interaction check. Preserve the approved deployment hold.
- Browser smoke test could not run: installed Playwright has no browser binary and system Chromium launcher targets missing executable. Real iPhone microphone, touch, canvas and performance remain untested.
- Direct matcher probes: `matchWord('casa','asa')`, `matchWord('cat','car')`, `matchWord('goodbye','good')` return true. These illustrate substring and edit-distance false accepts. One matcher services voice and typed fallback.
- Mock localStorage failure during import: existing LokLingu progress was removed before writing new data, write threw, import returned failure, old progress was gone. Other-app key preserved.
- Offline vocabulary inventory: 17 languages, 1,190 seed entries, 5 populated categories each. Across the 20-category taxonomy (340 combinations): 37 full (20+ entries or generator), 24 beta, 24 experimental, 255 missing. Full means quantity threshold, not proof of expert language review.
- Vosk provider is a stub; browser-native recognition is primary, typed answer fallback exists. Native offline voice unimplemented.
- OCR vendor step copied worker and WASM and English trained data, but reported missing expected .wasm.js files for all three core variants; confirm actual worker/core contract for pinned Tesseract version rather than trust a successful Vite build. Only English trained data is explicitly vendored; other packs require a first-time download.
- Existing API has unauthenticated numeric-user state reads/writes and client-submitted scores. Treat as deployment blockers for a real backend, not a verified exposed production vulnerability.
- No tracked dedicated regression test suite or service-worker registration found. PWA manifest exists; localStorage alone is not an offline app shell.
- Tier catalog exists (Free, Lok Pass $2.99/mo, Passport $10/mo, Lifetime $500); checkout intentionally returns unconfigured; local tier is not purchase proof.

## Prioritized backlog

| ID | Priority | Work item | Evidence / source | Acceptance criteria |
|---|---|---|---|---|
| LL-001 | P0 | Protect local/cloud saves | save-state.ts, cloud-save.ts, save-panel.tsx | Validate schema before writes; retain last-good backup, recover after failed writes; never overwrite newer state silently; show preview and explicit restore confirmation. Test invalid, oversized, quota and interrupted import. |
| LL-002 | P0 | Lock down real account/API boundaries | api-server routes/users.ts, player-state.ts, scores.ts | Verify authenticated GSix identity on server; map to stable owner ID; cross-account reads/writes denied; validated/idempotent score writes; local play independent of API. Defer cloud enablement until authenticated. |
| LL-003 | P0 | Correct answer matcher | speech-utils.ts and game.tsx | Separate strict typed vs tolerant voice acceptance. Unicode/script-aware matching, whole-word boundaries, phrase completeness, language-specific alternates, confidence/uncertainty handling. Negative and positive matrix; no false reward on tested near-misses. |
| LL-004 | P0 | Reliable mic + playback | use-speech-engine.ts, speech providers, game.tsx | Explicit mic unavailable/permission states; bounded retry and user-driven retry; no unsupported offline engine claim; speaker never scores its own audio; tested iOS interruptions, browser/tab return, rapid toggles and typed fallback. |
| LL-005 | P0 | Deterministic build/asset QA | package.json, vite.config.ts, vendor-tesseract.mjs | Reproducible clean install + TS + production build; verify required OCR asset layout; failure or explicit disabled state if required artifacts absent. No deployment triggered. |
| LL-006 | P1 | Mobile quality and accessibility | App.tsx, layout, nav, game, draw, theme CSS | 320–430px widths, safe areas, landscape, keyboard, reduced motion, contrast, 44px practical touch targets, no clipped controls or decorative layers consuming input. |
| LL-007 | P1 | Drawing reliability | draw-recognition-local.ts, draw-canvas.tsx, draw.tsx | Handle OCR unavailable/download/retry; verify local asset loading, concurrent language switching, canvas DPR and strokes; use appropriate script-specific assessment, do not equate OCR confidence with stroke mastery. |
| LL-008 | P1 | Streamline learning home | home.tsx, onboarding.tsx, settings.tsx | First screen shows Continue, Review, Voice/Draw/Type; novice can start in two taps after choosing language; cosmetics secondary; no forced sign-in. |
| LL-009 | P1 | Vocabulary quality/content pipeline | offline-data.ts, API words.ts, word-coverage.ts | Unified ID-based catalog, duplicates and translations audited, explicit coverage marks, 20+ entries per selected launch category and independent linguistic review; no silent numbers fallback. |
| LL-010 | P1 | Real daily learning progression | review.ts, journal.ts, library.tsx, stats.tsx | Surface due words and weak words on home; 5/10-minute session goals; missed-word retry; distinguish total attempts, unique mastered vocabulary and streak. |
| LL-011 | P1 | Frontend performance | App.tsx, OCR, map and animated theme modules | Route-level lazy loading; defer map/OCR/shop; target initial JS below 250 kB gzip, typical 60 fps on actual iPhone 17 Pro and stable reduced mode; measure startup and sustained play. |
| LL-012 | P1 | Offline and accessibility contract | manifest.json, speech, save-state | Versioned app shell/cache with upgrade recovery; chosen local lessons work after cached load and disconnected network; truthful mic/OCR requirements. |
| LL-013 | P1 | Ecosystem consistency | lok/lokPlaytime.ts, GSix integration, entitlements.ts | Verify linked identity, public guest playtime privacy/minimization and duplicate-count guard; Passport cosmetics and verified entitlement; no local-storage grants trusted by server. |
| LL-014 | P2 | Companion learning behavior | companion modules, docs/COMPANIONS.md | NiNi pace, Robot tips, Sprout progress, contextual supportive hints and unique unlocks; test effects cannot distort education/economy; one award per event. |
| LL-015 | P2 | Arcade modes and feedback | game.tsx, draw.tsx, event director | Time trial, recall challenge, no-mic mode and themed conversation encounters; interruption never obscures answer; motion/audio/reduced modes. |
| LL-016 | P2 | Shop/retention polish | inventory, themes, celebrations, token vault | Honest ownership/previews and checkout availability, try before equip, update feed, daily quests, cosmetic-only monetization. |
| LL-017 | P2 | Launch discoverability | index.html, static hosting, GSix hub | Search-visible language landing pages with verified content; clear demo card, gameplay preview, metadata, version and feedback links. |

## Implementation batches

1. **Stability and data integrity.** LL-001–005. Build regression tests for matcher Unicode/typed answers, save rollback, ownership, mic session state and build artifacts. Do not enable a backend until LL-002 is complete.
2. **Learning experience.** LL-006–010. Test onboarding, home → session → summary → due review, choose 5 core categories in initial content audit, improve drawing and coverage. Retain all existing themes and progress.
3. **Performance and GSix readiness.** LL-011–013. Quality presets Potato/Balanced/LOK, lazy loading, offline shell, trusted account and optional sync. No paid infrastructure assumed.
4. **Arcade identity and growth.** LL-014–017. Companion tutors, micro-animation feedback, events, contextual lessons, update feed and discovery. Payment integration requires separately verified server-side entitlements and real checkout.

## Release gate

One consolidated batch only after fresh explicit approval. Keep `git.deploymentEnabled: false` and ignored-build guard intact. Before publishing report exact revision, local test results, visual/device gaps, deployment target, remaining prerequisites and update notes. No push, merge, hosted preview, production deploy, database change or plan upgrade was made for this audit.


## Mandatory ecosystem functionality: Lok Updater
See [Lok Updater standard](LOK_UPDATER_STANDARD.md) and [Arcade coverage registry](lok-updater/arcade-registry.json). Every current and future GSix Arcade app and GSix.online service must ship compatible in-app release history and an independently resilient update feed. LokLingu is the reference; hub and remaining app integrations are tracked explicitly.

## Next learning batch: Chapter 03
Study Desk and Number Dictation implemented locally; 14,126 catalog entries, 17 languages, 24 categories. See [Vocabulary and Number Engine](VOCABULARY_AND_NUMBER_ENGINE.md) and [Premium roadmap](LOKLINGU_PREMIUM_ROADMAP.md). Prioritize substantive vocabulary, contextual language learning, number understanding, Voice and Draw; retain free education and independent Classic/Studio settings. No paid checkout or deployment changes.

### Chapter 04 candidate
15,075 vocabulary entries; Phrasebook connects four scenarios in each of 17 languages to the existing review system; Decimal Lab adds signed exact decimal reading and conversion practice. Preserve free core learning, no auto-publish, native-language and real-device verification still pending.

### Chapters 05–06 candidate
16,856 active entries; all 23 non-number categories have at least 30 entries per language. Everyday Numbers adds 340 curated ordinal, clock and currency expressions in 17 languages separate from endless counting and decimal/dictation drills. Maintain Classic / Studio; target 25,000 active entries without synthetic padding. Next quality priorities: native editorial/provenance review, initial bundle/memory growth, device speech/recognition and touch testing, and regression evidence for all new modes. Lok Updater revision 5 remains a candidate only.

### Chapter 07 candidate
18,011 active entries; deeper actions, descriptions, household, school, travel and work. Startup no longer eagerly imports the full dictionary. Generated catalog index is validated at build time; manifest-driven gzip budget prevents regression and ensures the Number Lab routes remain independent of the full dictionary. Native linguistic, device and deployment gates remain outstanding. Lok Updater revision 6 is a local candidate.

### Chapter 08 candidate
19,029 active entries, 252 new script reading guides, Daily Deck with due/new/balanced selection and existing review history. All educational functionality stays free; no new entitlement system or modifications to Classic/Studio. Verify actual iOS/Android interaction, native review and GSix-wide updater rollout before production. Lok Updater revision 7 remains a local candidate.

### Chapter 09 candidate
20,584 active entries; Phrasebook 48 phrases in each of 17 languages; Conversation Missions extends guided response recognition to all languages across eight scenes. New pixel hotel/office/shop backdrops, independent mission passport, recognition separated from written mastery. Original branching worlds preserved. Lok Updater candidate revision 8. Native-language, device, and ecosystem rollout checks remain release gates.

### Chapters 10–12 candidate — first 25k milestone complete

25,342 active entries and 25,045 distinct language + NFC/lowercase forms across 17 languages; 282 new parallel vocabulary rows, 4,758 added active entries. LokLibrary now has relevance-ranked search, local progress filters, reset recovery, page clamping, improved accessibility and fewer repetitive storage reads. Editorial-review JSONL export supports all languages without including user data. Lok Updater candidate revision 9.

Next completion gates (not implied by the content milestone):
- Editorial: native speaker and source-backed checks across all languages; review uncertain meanings and locale variants, number/cardinal expressions, guides and context-specific response choices; design a migration for existing word-keyed saved notes if reviewed forms change.
- Real-device learning: exercise Classic and Studio Voice and Draw on iOS/Android/desktop, mic/permission/fallback and recognition, drawing/undo/OCR, no-mic sessions, audio interruption, touch/RTL/large text, data import/export, offline upgrades and motion settings. Record actual devices and pass/fail evidence.
- Adventures: deepen original branching worlds using native target-language exchanges, preserve all existing pixel assets and references, create alternate responses and accessibility fallbacks; avoid conflating recognition with fluency.
- Premium: implement personalization and named layouts free-preview first; verify entitlement infrastructure before any commercial release. Core learning remains free.
- Ecosystem: independently audit and integrate Lok Updater in each GSix Arcade app per registry; only reference candidate is local. Coordinate rollout separately, with release-specific owner approval.

Validation: 56/56 unit/regression tests and nine server-render scripts passed, index and update-feed validation passed, TypeScript and production build passed. Startup budget 226.50/250 kB gzip; four Number Lab routes remain independent of the full catalog. Raw Vite chunk warning remains. No physical-device testing, native review certification, push or deployment.

### Chapter 13 — integration and feature readiness
See [integration readiness inventory](INTEGRATION_READINESS_2026-12.md). The 25k vocabulary milestone is maintained, and focus moves to non-vocabulary features. Local profile/score/stat history no longer uses unauthenticated API calls; legacy account, global ranking, sync and paid AI endpoints held closed. Shared LokServices project, guest RPC contract and app registration checked read-only; no live tally mutation. New Settings → Connections & privacy; explicit device-only guest playtime opt-in and accurate capability status. Next: offline lifecycle, physical-device Classic/Studio validation, richer conversation worlds, secure GSix identity/cloud sync and premium convenience, and independent updater rollout. Candidate revision 10 only.

### Chapter 14 — consolidated functionality milestone
Installable offline shell with versioned caches and user-controlled updates; reusable personal workspaces; independent Voice/Draw Studio practice targets; 72 native NPC lines across three languages; hardened waitlist request boundary. Updater revision 11 candidate. Classic retained, free learning retained, 25k vocabulary milestone retained. See integration readiness inventory for remaining device, native-language, secure integration and ecosystem gates.

Release validation: 65 unit/regression checks, 12 server-render/consent scripts, catalog and manifest validators, frontend and API TypeScript checks, frontend and API production builds, and API integration gates passed. Startup JavaScript 226.99/250 kB gzip; offline shell 80 assets, 2.79 MiB; four Number Lab routes remain independent of the full dictionary. No device or native-language certification. Build uses the repository's pinned pnpm version on hosting; local checks used existing installed binaries because the host's pnpm 11 attempted a new install under its own script-approval policies.

### Chapter 15 — reliability and dialogue follow-up (candidate 12)
- Confirmed production reference: revision 11 at https://lingu.gsix.online, source commit `4642db534872ee8b59354990052fc2947a273555`, Vercel deployment `dpl_FjTV6p5ai1qmxUHiTDYm3bbmAiDv` (READY, canonical alias verified 2026-12-04). Public JSON reported revision 11 and published status; service worker and selected routes returned HTTP 200. The new local candidate is not deployed.
- Portable save: strict complete-storage snapshot before overwrite/export, no partial backup, preview with name/count, 8 MiB import cap, invalid namespace rejection, visible failure state; unrelated storage and device-only telemetry preferences remain untouched.
- Offline shell: active and waiting worker probes check the complete list of cached public assets; incomplete or missing cache no longer reports ready. Update activation verifies the waiting worker and waits for that specific controller. No automatic reload. Browser eviction recovery instructions: reconnect, check for an update, preserve/download progress; do not indiscriminately clear site data.
- NPC conversations: 96 additional draft lines in German, Italian, Portuguese and Mandarin Chinese. Total 168 across seven languages; all 17 retain 408 guided response turns. Native linguistic certification is still pending.
- Waitlist: bounded provider requests, phone format validation and mocked independent provider success/failure. No actual signup or service requests; durable global rate limiting and provider delivery verification remain pending.
- Lok Updater: revision 11 retained as confirmed published history, revision 12 remains a candidate. Same-build published status can supersede the candidate but never roll back to it. 1 verified deployment and 18 other Arcade entries tracked (not yet verified).

Validation: 70/70 automated unit/regression tests, 12 server-render/consent exercises, TypeScript, both manifest/catalog validators, and the local production frontend build passed. Startup 227.93 kB gzip / 250 kB budget; 80 offline assets, 2.79 MiB; four Number Lab routes remain independent of full vocabulary. The optional new offline browser test is syntax-checked, not executed: Playwright is installed but its Chromium binary and the system Chromium binary are missing. No push or deployment for this candidate.

### Chapter 16 — Pal Studio, earned cosmetics and interactive delight (consolidated revision 12)
- New home-entry Pal Studio at `/pal-studio`: four original vector mascots (Pebble, Miso, Orbit, Glimmer) with tap reactions, six bounded decorative sparks, optional equipping, and deterministic lifetime-word milestones (15, 75, 150, 350). Gallery and actual in-game companion integration; cosmetic-only, no extra currency or learning-score rewards. NiNi's documented 5-word unlock now matches the milestone table.
- Four global palettes: Jade Tide (free), Peach Radio (30), Ultraviolet Garden (100), Amber Orbit (250 accepted words). Preview all; equip only earned palettes. Theme state synchronizes across hooks and invalid or unearned saved palette IDs fall back safely. Existing themes and Classic mode are retained.
- Jade Shard, Peach Comet and Amber Orbit animated token skins at levels 5, 12 and 20, using existing bounded motion and reduced-motion paths. Original token skin remains the default. Interactive preview does not grant progress or tokens.
- Motion limited to short transforms/opacity; reduced-motion setting suppresses the new hop and sparks. Pal Studio is included in the offline shell. Real touch/device and visual verification remains a separate gate.
- Revision 12 combines the earlier reliability candidate plus this cosmetics chapter; published history retains revision 11. Production release explicitly requested by owner; preserve automatic deployment guards.
