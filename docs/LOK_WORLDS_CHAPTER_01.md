# Lok Worlds / Chapter 01 — local implementation
Pending release batch, based on c3d0997. No push, deployment, hosted preview, or database change.

## Experience
Entry from the existing five-mode learning dock → destination directory → walk avatar from entrance to NPC → select one of two story routes → four dialogue turns → narrative ending, keepsake, passport and replay.
The branching is authored and deterministic; it is not an open dialogue AI or an open-world engine. Each route changes one actual learning turn within the core lesson, the story outcome, and the collection item. Guided shows the meaning. Immersion hides it until help or a correct answer; help is always available, and no destination is gated. A first-time player can visit any location.

| Destination | Two narrative routes | Keepsakes |
| --- | --- | --- |
| Sevilla café | Terrace seating / takeaway | Terrace postcard / coffee |
| Madrid station | Return ticket / departure time | Return ticket / departure board |
| Valencia market | Add an orange / recommendation | Orange / market postcard |
| Lyon bakery | Add croissant / check price | Croissant / receipt |
| Tokyo ramen shop | Ask for water / compliment the meal | Water cup / ramen bowl |

Five reusable pixel scenes, a four-color traveler avatar, ten collectible entries using seven original pixel icon types, ten paths, 25 authored phrase prompts (15 base + 10 extensions). Each run contains four turns. Character reaction, native TTS normal/slow, accessible text controls, gentle retries, and a recap. All phrases enter the journal scheduler; Memory Vault and Lingu Rush include extended route phrases. Dock reflects collected routes.

## Persistence and compatibility
- Legacy completion stars migrate into the passport without granting unearned route items.
- Best score is monotonic; repeat visits increment familiarity; keepsakes and unassisted Immersion stamps are unique.
- New save keys are in the existing export namespace. Invalid stored values are normalized; failed writes report that progress is not persisted.
- Classic and Studio Voice/Draw untouched this iteration, defaults remain Classic. Prior quality and deployment work retained.
- Original reference directions remain in CLASSIC_STUDIO_ADVENTURES_PLAN.md; both original and new component artwork previews retained.
- Art contact sheet: lok-worlds-chapter-01.png (rendered from actual scene and souvenir components, not a screenshot of the UI).

## Next implementation milestones
1. **Scene accessibility and QA**: browser sessions at 320/402/430px and landscape, keyboard/focus behavior, TTS from installed voices, all routes and passport reload. Expert review all target-language phrases, choices and cultural context. Add browser E2E for full route selection, retries and replay. Test on actual iPhone/Safari and Android/Chromium.
2. **World hub**: geographic/city directory with optional map, accessible interactive scene hotspots, step-wise navigation, enter/exit transitions, modular character portraits and companion interactions. Retain the fast direct conversation path. Use existing owned art once its source, rights and fit are verified; keep original SVG fallbacks.
3. **Teaching depth**: introduce typed responses and native voice modes as opt-in challenge paths, script-appropriate accepted variants and explanations. No accent score from browser recognition. Add multi-turn choices that change subsequent NPC behavior; validate all reachable endings and avoid gating lessons on purchase or skill.
4. **Content pipeline**: locale review and localized prompts, authoring schema/versioning, route graph validation, accessibility labels, reviewed audio, modular collectible art and cultural notes. Pilot museums, bookshops and transit scenarios before adding many languages.
5. **Ecosystem integration**: only connect cross-game Passport and earned cosmetics after identity/ownership and secure persistence is ready. Existing companion/tutor systems, art and owned Pixel Library should contribute without replacing the local experience.
6. **Coordinated release**: combine earlier quality fixes and Chapter 01, document actual device results, verify deployment guards, obtain explicit approval for source sync and approved target release. No automatic deployment.

## Verification
12 automated Node checks pass (8 previous + 4 world-content/persistence cases); workspace TypeScript project build and frontend/API type checks pass; Tesseract vendoring and local Vite build pass. Existing sourcemap/chunk-size warnings remain. Visual review of rendered scene component art complete. Browser UI/device checks not run: local Chromium launcher points to missing executable. No claim of full visual/mobile or language expert validation.

## Chapter 01+ — Field Notebook and response styles

This is the next local iteration, still based on c3d0997 and held with the prior release batch.

- Two authored object hotspots per scene (10 total). The actual explorer has visible markers, duplicated full-size labeled controls, optional travel to each object, and direct story entry without mandatory walking.
- Each landmark has its own target-language noun, translation, descriptive scene context, native audio, and low-pressure meaning quiz. A correct recall earns a unique notebook entry; revisiting is always allowed. Quiz attempts enter the existing review journal and the vocabulary corpus in Memory Vault/Lingu Rush.
- The separate, validated discovery storage key is included in the existing export namespace. Malformed/unknown/duplicate entries are filtered, and save failure is surfaced; legacy passport entries and souvenirs remain unaffected.
- The passport and learning dock reflect discovery progress. Existing equipped companion names appear in a short travel-coaching card; companion rewards/abilities are not changed. No new unlock gate.
- Scene refinement: distinct local character colors/accessories, more props and lighting detail, animated traveler movement between authored stops with reduced-motion support. Original fallback SVG artwork, no external asset dependency. The player is point-to-point within the illustrated scene, not a free-walking collision engine.
- Optional typed response style checks exact authored phrases using existing Unicode-aware answer matching. The choice fallback stays accessible on each turn (counts as help for Immersion). Enter during input-method composition does not submit; no accent or pronunciation grading is inferred. Choices remain the default.
- Actual scene-component art with illustrated hotspot positions: lok-worlds-field-notebook.png. Prior art and references retained.

### This iteration's QA
- 16 Node quality checks pass, including 4 new cases for landmark schema, idempotent discovery, corrupted storage/failure, and typed phrase matching.
- Five real explorer components rendered through Vite SSR; assertions verify both named landmark buttons, guide action, and collected progress. Repeat with `npm run test:world-render` in artifacts/lok-lingu.
- Workspace TypeScript build, frontend and API typechecks, Tesseract vendoring, local Vite production build, and git diff --check pass. Existing large-chunk/sourcemap warnings remain.
- Artwork contact sheet reviewed (not a full UI screenshot). Native browser/mobile interaction tests remain pending; the local Chromium executable is absent. Voice and Draw Classic are untouched in this round. Expert language review remains pending.

### Subsequent milestones
1. Browser E2E + iPhone 17 Pro/Android device verification, with actual touch, IME, screen-reader/focus, native audio and storage reload.
2. City travel hub with optional map, greater movement freedom, layered character portraits, and owned pixel asset integration after source/rights inventory.
3. True multi-turn dialogue consequences, accepted alternate answers reviewed per language, and a non-punitive optional voice response path. Keep the direct route.
4. Museums/art galleries, bookshops, transit and other culturally reviewed scenes, original collectible art and authored content validation.
5. Companion-specific teaching support and secure ecosystem Passport integration only after verified identity and ownership.
6. Consolidated release: owner approval required for GitHub source push and deployment, and automatic deploy holds remain.

## Chapter 02 — Consolidated local release candidate

### Implemented roadmap
- Added Paris art gallery, Kyoto bookshop, and Barcelona tram stop with original scenery, eight expressive local portraits, two new souvenir icon types, and six more field-notebook landmarks. The catalog now has eight destinations, 16 paths, 24 base prompts, 16 route-choice prompts, 16 route-specific follow-ups, 16 object prompts (72 authored prompt entries, not necessarily unique words).
- Each path is a five-turn conversation. After the common opening, the player can change narrative direction in-dialogue; the next route-specific exchanges and earned souvenir reflect that selection. The original path cards remain fast entry points. Final recap includes the chosen path's phrases.
- Atlas directory groups the actual destinations by region and supports direct entry, with completion markers. It is not a geographically accurate map. Explorer adds bounded left/right movement and direct landmark/guide navigation with 44px touch controls, preserving reduced-motion behavior and accessibility labels.
- Choice, typed and spoken answer styles are opt-in independently of Guided/Immersion. Voice uses one explicit browser recognition attempt, with final-only exact phrase or authored alternate matching, visible recognized text, explicit confirmation, stop/timeout, permission-error handling, and choice fallback. No auto-start or persistent capture, no transcript persistence or accent scoring. Failed recognition is non-punitive. Browser may process speech online and native microphone behavior requires real-device verification.
- Companion coaching now adapts to the equipped kit's existing pacing, streak or recovery characteristics; all users get contextual phrase teaching hints and no companion ownership is required. Doesn't grant currency or alter Classic perks.
- Owned art integration: inspected the actual private Lok Pixel Library catalog and 532-entry repository tree on main (tree a11fd9c1eead9882bfc2d629fb854973eb4ce59f). Reused the documented miniFlower, star and spark row patterns and palettes from `src/assets/sprites.js` (blob 75bb0a506c7b2646c2c119e5fdd85b5e7bef2c0b). Original scene SVG art remains local. The rasterizer prototype is explicitly labeled unapproved, so it was excluded. No private design documentation or raw library runtime included. Existing 47 attached PNGs (37 distinct) are historical app-design screenshots/references, not reusable scene tiles.
- Vocabulary, progress, souvenirs and landmarks remain compatible with local saves and the spaced review scheduler. Voice Classic and Draw Classic have not been changed during the Worlds expansions.

### Validation and release gates
| Item | Result |
|---|---|
| Node quality suite | 18 passed |
| Server-render smoke | 8 explorers, atlas, and spoken-response controls passed |
| TypeScript | Workspace, frontend, API passed |
| Build | Local Vite production build passed; preexisting large chunk/sourcemap warnings remain |
| Artwork | 8 real SVG components rendered; inspected in `lok-worlds-chapter-02.png` |
| Browser E2E | Authored `tests/world-browser.mjs`, covering 320/402/430px viewport, notebook retry, completing five turns, local storage reload, and simulated spoken response/fallback; blocked here by absent Playwright Chromium |
| Physical phones | Pending native microphone, audio, IME, touch and accessibility checks on iPhone 17 Pro and Android |
| Language quality | Authored content structurally checked, not certified by native-speaking reviewers |
| Secure ecosystem identity | Pending verified account subject/ownership, server-side auth, RLS/conflict policy; intentionally not connected |

### Secure Passport handoff (not enabled)
The local numeric profile and client-written passport receipts are not proof of identity, entitlements or transferable rewards. A future server integration must derive the user subject from a verified GSix authentication session, enforce account ownership at every read/write, validate permitted event types and catalog ids, deduplicate replay/idempotency keys, keep revision-based conflict protection, and use trusted server-controlled grants for cross-game rewards. Test unauthorized access, cross-account writes, duplicate events and revocation before enabling. The existing disabled state endpoint and cloud toggle remain in place; no remote database or account settings touched. Existing export/import remains the user's portable option.

### Pending release
Base revision c3d0997 in mistachatty-cmyk/LokLingu plus all accumulated local quality and Chapter 01/02 changes. Intended target: lingu.gsix.online production; no source push, preview, Vercel build, database changes or deployment. Git auto-deployment configuration remains false and ignored-build guard unchanged. Complete device/translation review, then obtain explicit source-sync and release approval. No unapproved release.
