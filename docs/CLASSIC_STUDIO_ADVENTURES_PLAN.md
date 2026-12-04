# LokLingu — Classic, Studio & Conversation Adventures

## Product contract
Voice Classic and Draw Classic remain independently selectable and are the default for existing users. Shared bug fixes (data integrity, language correctness, microphone lifecycle, OCR assets) apply to both. Studio is an opt-in variant with additional teaching tools; never silently migrate a player's preferred experience. All five modes stay free. Existing themes, cosmetics, companion progression and locally saved profiles remain.

## Local implementation batch
- Learning dock: Voice, Draw, Memory Vault, Conversation Adventures and Lingu Rush. Motion press/hover feedback respects reduced motion. Independent experience settings in the home and settings pages.
- Voice Studio: normal/slow audio; coach status; final transcript only; retry speech misrecognition without losing hearts. Typed answers require correct written form. Classic retains arcade pace and controls.
- Draw Studio: separate trace guide, grid, up to 24 tracked stroke undo steps, adjustable ink, nonpunitive recognition feedback. Classic retains arcade layout and life rules; uncertain OCR is a retry rather than a free reward. Both now use properly oriented black-on-white ink masks and guard duplicate submissions.
- Conversation Adventures: 5 original modular pixel-world scenes, 15 interactive dialogue turns (Spanish cafe/station/market, French bakery, Japanese ramen shop), native audio playback where device voices exist, hints, retry feedback, local world passport, replay and reward stars. No network or AI dependency for gameplay content. Review entries feed Memory Vault.
- Memory Vault: due-word recall from the existing spaced-repetition journal and adventure vocabulary, plus session result. Lingu Rush: 60-second recall challenge with per-language personal best.
- Safety: previous progress backup and rollback for local imports; unsafe numeric-ID cloud state calls disabled in app and backend until real authorization/conflict checks exist. No changes to production backend.
- Performance: lazy-load heavy route modules, including Draw and Explore, instead of eagerly loading the entire app.
- Voice: group recognizer alternatives as one attempt; do not charge a life for each alternative or award partial matches. Bounded reconnect and typed fallback, release capture on stop, suppress stale audio events.
- OCR: resolve WASM core relative to pinned Tesseract package, verify JS and WASM artifacts at build. Non-English/non-Latin model and handwriting accuracy still require device testing. Browser-native speech is not a pronunciation assessment or guaranteed offline.

## Design references retained
These are the visual-reference directions from the original quality roadmap, not copied assets. Use them to guide composition, mood and interaction; build original artwork from Lok's own assets and systems.

| Mode | Reference direction |
|---|---|
| Voice Arcade | Futuristic audio waveform, microphone-centered arcade UI, dark purple/cyan lighting |
| Draw Academy | Japanese kanji handwriting practice, stroke order, digital tablet, glowing black canvas |
| Memory Vault | Neon arcade vocabulary flashcards, holographic desk, clear recall prompts |
| Conversation Adventures | Cozy Japanese ramen interior, pixel-art RPG environments, warm hand-crafted lighting |
| Lingu Rush | Retro arcade speed challenge, neon timer, legible digital scoreboards |

## Next expansion (after local QA, before release)
1. Test actual iPhone 17 Pro/Safari and Chromium: mic permission, phone interruptions, TTS overlaps, retry, draw tap/dot/undo/trace toggle; 320/402/430px portrait, landscape and keyboard. Verify all routes, focus and reduced-motion.
2. Expert-review translations and culture notes; expand five introductory scenes across languages. Add branch-specific consequences, portrait/emote variations, player art/pawn integration, narrative choices and scene completion stamps. Keep illustration assets modular (tile, prop, NPC, dialogue, light overlay). Avoid regional stereotypes and unverified translations.
3. Build a scene authoring format supporting optional branches, localized labels, validated choice outcomes, audio references, accessible scene text, replay states and per-lesson difficulty. Bring in owned GSix Pixel Library art only after inventory/license/fit verification; retain original fallback artwork.
4. Add progressive writing instruction with true script-specific stroke order (not OCR confidence), visual trace stages and handwriting-reviewed exercises. Build voice listening/repeat drills and explicit pronunciation guidance without pretending browser recognition measures accent quality.
5. Expand 255 missing category combinations by user value; audit grammar, script, duplicates, translations, regional variants. Prefer validated content over volume.
6. Secure Supabase identity/ownership mapping, score API integrity, idempotent writes, schema migration and conflict resolution. Hold cloud sync until real account verification; no database change without approval.
7. Full offline shell/asset cache, unified quality profile, companion tutor interactions and ecosystem Passport entitlement verification. Expand mode-specific achievements, updates feed and cross-game rewards; don't gate learning behind payment.
8. Add browser E2E suite, actual mobile performance benchmark, scene visual QA and release notes. One consolidated push/deployment only after owner approval; preserve all automatic deployment holds.
