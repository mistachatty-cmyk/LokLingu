# LokLingu integration and feature readiness — December 4, 2026
Target: lingu.gsix.online, Vercel project loklingu. Local candidate Lok Updater revision 10. No Git push, deployment, database mutation or paid infrastructure changes were made.

The initial vocabulary milestone is complete: 25,342 active entries / 25,045 distinct language-specific forms, 17 languages, 24 categories. Freeze broad volume expansion for this phase; improve actual experiences, native review, reliability and integrations.

## Integration inventory

| Integration | Current evidence | Next acceptance gate |
| --- | --- | --- |
| GSix guest playtime | Shared LokServices project reports ACTIVE_HEALTHY. Read-only catalog verifies `public.gsix_playtime_add_guest(text, integer)` and account RPC `gsix_playtime_add(text, integer, uuid)`; anon/authenticated execution available; guest function checks registered app, caps 30 seconds/request and 1,800 seconds/app/minute. `gsix_playtime_apps` includes loklingu. | Device opt-in, GPC/DNT, visibility, hub embed exclusion; inspect shared rate/abuse policy; verify delivery with approved test account or explicit guest test later. Never use guest seconds as rank or value. No production tally write in this audit. |
| Local profiles / onboarding | Alias and legacy numeric local ID stay on device; no username-created remote identities. Local history includes guest and old local IDs. | Browser interaction/storage denial/backup restore tests. IDs are not authentication. |
| Public API / static content | Health and vocabulary are read-only; server builds and starts without DB/AI credentials. | Keep offline catalog authoritative; align remote content/provenance and version. |
| GSix account, cloud save | Secure cloud sync intentionally disabled; legacy account and state routes unmounted; portable save/last-good backup available. | Verified stable GSix identity, ownership checks and revision-aware writes; cross-account denial and concurrent edit tests. |
| Scores, rankings and stats | Local run history and personal ranks; no unverified remote score submission; legacy global/stat routes unmounted. Local history is up to 100 recent runs, lifetime count separate. | Authenticated and idempotent server-side score validation, abuse prevention and consent; no use of local IDs as credentials. |
| Voice | Classic and Studio, browser speech, typed backup and device voice readiness. | iPhone/Android/Desktop actual mic permissions, audio interruption, replay and echo rejection; no offline voice claim for stub provider. |
| Draw | Classic/Studio; browser-local canvas/OCR; paid AI route unmounted. | Native-script OCR and non-English download, undo/touch/DPR, latency and failed model fallback in live browser. |
| Number Lab | Exact BigInt counting/digits for 17, explicit natural grammar limits and digit fallback; Dictation, Decimal Lab, Everyday Numbers. | Native linguistic review of each grammar range, device speech and handwriting trials. |
| Phrasebook / Conversation Missions | 816 curated draft phrases, 408 guided response turns, separate mission passport. | Native-language dialogue branches and context review; preserve separate recognition vs mastery. |
| Pixel worlds and Adventures | Eight original branching worlds, atlas, field notebook, souvenirs and references. | More native target-language paths, richer NPC responses, mobile navigation and art QA. |
| Study Desk / Daily Deck / Recall / LokSets / Library | Local review history, progress filters and focused sessions; catalog/reading guides ready for native editorial review. | Cross-mode saved progress, direct navigation/resume, empty states; no review paywall. |
| Portable saves | Versioned export/import, last-good recovery, storage prefix. Guest telemetry preference is per-device outside saves. | Actual iOS Files export/restore, quota, interrupted import, recovery UX; future account conflict policy. |
| Lok Updater | Local candidate revision 10; in-app history, offline-safe bundled notes, candidate distinction, GSix Arcade registry of 19 apps. | Live feed status and independent rollout per app; test on approved release, not implied by registry. |
| Lok Pass / Passport | Descriptive tier previews and local cosmetics; checkout unconfigured. | Named workspace preferences/presentation first; verified server entitlement/checkout/restore/cancellation before activating paid features. |
| Economy, companions, celebrations, themes, prestige | Existing local functionality retained; free learning remains available. | Regress rewards (no duplicated credit), ownership, preview vs equipped, reduced-motion and all theme contrast. |
| PWA / offline | Local data and static manifest; no verified installed offline app shell. | Versioned service worker/cache lifecycle, no stale shell after update, real standalone offline/reconnect testing. |
| Vercel / deployment | Repository guards remain off for Git auto-deploy. Prior live metadata is not a verification of this candidate. | Owner-approved consolidated release only; real browser and device checks, public version/health notes. |

## Implemented in this chapter
- Home and onboarding now save/display alias locally; Voice/Draw no longer submit unauthenticated scores. Stats and personal leaderboard use device history (guest included), label it clearly, and sort best recent runs correctly.
- API router mounts public content/health only; 11 legacy integration endpoints tested as HTTP 503 with explicit disabled code and no-store. Legacy implementations retained for replacement design but not mounted, including paid recognition. No database/cloud credentials needed for public content startup.
- Settings → Connections & privacy lists all capability states with relevant entry points. Not a live monitor. Guest tracking off by default, opt-in on this device, browser privacy and embed guards, immediate local opt-out; already in-flight reports cannot be recalled. SDK source untouched. Only app key and seconds in guest body; normal network metadata still reaches service. Preference intentionally excluded from save exports.
- Malformed local score records ignored safely; old history retained when alias changes, no claimed global score or remote profile.

## Next batches (in order)
1. Offline application lifecycle and save/recovery UX. Design cache boundaries before registering service worker; keep updater fresh and never cache personal API traffic. Test first load, installed launch, offline lessons, OCR dependency, upgrade and fallback.
2. Voice / Draw Studio quality and compatibility: input feedback, practice goals, response handling, calibration, actual iPhone 17 Pro and Android; Classic remains unchanged for major redesigns.
3. Expand conversational worlds and reactive learning dock; preserve original pixel art references, reuse scenario structure with context-sensitive feedback and native dialogue review.
4. GSix secure account integration with source-backed verification: use stable authenticated subject; no magic local IDs, ownership-restricted storage and revision-based sync; server-side score/idempotency contract; do not enable legacy routes. Coordinate shared SDK and auth with ecosystem owner.
5. Premium workspace personalization and cosmetic improvements; no payment or entitlement activation until commercial gates are verified.
6. GSix Arcade Lok Updater integration per app, with release registry, shared status UI, resilient local fallback and actual version evidence.

No release until local checks, native-review limitations, browser/device status, deployment targets and exact candidate are reported; fresh explicit approval required.

Additional hosted integration evidence: Vercel lists the existing `loklingu` project under GSix. Latest production attempt is CANCELED (c3c84825, playtime/build hold); latest READY production record returned is 8f8b9f75, account badge release. No current deployment was initiated, and READY metadata is not functional site verification. Existing GSix badge in index.html (fallback hub link plus externally hosted lok-account.js) remains present. It is display/navigation only for LokLingu; it is not a trusted session or entitlement proof. Audit the shared script source, data flow, CSP and versioning with GSix before treating it as verified identity; guest playtime preference controls this app's playtime tracker, not the badge. Restored browser zoom accessibility and added safe-area offsets to existing badge.
Validation: Frontend 58/58 tests, ten server-render scripts plus simulated consent/transport checks, both frontend and API TypeScript/build passed. API HTTP smoke tests all 11 gated endpoints, health/content start without credentials. Simulated playtime verifies opt-in, no identifier body, dropped pending time on opt-out, GPC/DNT/embedded views; no live playtime writes. Frontend startup 226.28 kB gzip / 250 kB budget; number routes stay isolated from full dictionary. Actual touch, mic, OCR and browser tests remain blocked by missing local Chromium executable.

### Chapter 14 — local functionality and release handoff
- Installable versioned offline shell caches the built application and core lessons; network-only services, updater feeds and large OCR models are excluded. An explicit update action activates the waiting worker. First visit and first-time OCR need connectivity; speech recognition and synthesis remain device-dependent. No automatic reload of an active practice session.
- Named workspaces preserve language, topic, mode, experience, target and translation setting locally. Studio practice targets (5/10/20) count correct answers, not mastery; Classic is unchanged.
- Guided missions now have 72 editorial-draft native NPC lines (Spanish, French, Japanese) with optional meanings and speech playback. All 17 languages retain English scaffolding and target-language responses.
- Waitlist input boundary hardened; provider failures no longer expose provider response bodies and partial successes are handled. No live email/SMS submission was made during testing.
- Source updater revision 11 is a candidate; the intentional production build marks this revision published. Keep automatic Git deployments disabled. Verify the production domain, revision and asset availability after manual release.
- Remaining launch gates: actual touch/microphone/OCR and service-worker upgrade tests on devices, native review, verified shared account/entitlement and checkout work, live guest telemetry validation with consent, and independent GSix Arcade updater rollouts.

### Chapter 15 — next consolidated release candidate
Revision 11 was successfully published and verified in production on December 4. Revision 12 includes safer save inspection/restore, actual offline cache completeness checks, waitlist provider boundaries, and 168 draft native NPC lines across seven languages. Original learning content, Voice/Draw Classic, local progress, and core free learning are preserved. No database, payment, third-party delivery or cross-app rollout changes.

#### Device/editorial acceptance matrix
| Gate | Reproducible check | Evidence |
| --- | --- | --- |
| iPhone 17 Pro Safari / installed app | 402-ish CSS width, portrait/landscape; Voice permissions accepted/denied/revoked, mic interruption and typed fallback; Draw touch undo/clear, OCR failures; zoom/RTL; offline route entry and update only after session | Physical device pending |
| Android Chrome | Same Voice and Draw checks, tab interruption and permission recovery; home-screen install, network loss, worker cache eviction | Physical device pending |
| Desktop Chromium | Run existing `tests/world-browser.mjs`, `tests/number-library-browser.mjs`, new `tests/offline-browser.mjs` after build; no external writes | Browser executable missing in current environment; VM and SSR tests only |
| Save restore | Select malformed/oversize file, valid preview, cancel then confirm; compare progress and unrelated storage; export/recovery file | Automated read failure, validation and rollback tests; actual file picker test pending |
| Native content | Review per-language glossary export; native speaker checks meaning, spelling, register, script, duplicates, useful contexts and all numeral ranges, then record reviewer/source and migration for word-key history | Draft content only; not certified |
| Identity and payments | GSix authenticated stable subject, verified ownership, RLS/access denial, conflict-aware sync, idempotent checkout and restoration, sandbox tests | Separate shared-service work; not enabled |
| GSix Arcade updater | Per-app repository integration, direct JSON/MIME/CORS, candidate exclusion, live verification, hub catalog integration | LokLingu revision 11 verified; 18 remain unverified |
