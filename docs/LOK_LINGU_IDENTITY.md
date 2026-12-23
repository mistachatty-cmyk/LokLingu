# Lok Lingu in-app mark (v2, 2026-12-20)

Idea: the Lok owl that keeps the key, speaking. The real Lok owl from the brand kit (keyhole beak, teal eyes; geometry copied unchanged from LokServices-KeepSakes docs/lok-brand/logo/v2) sits inside a speech bubble.

- v1 (padlock shaped like a speech bubble with a singing bird) was rejected by Eric: it did not look like Lok. Do not bring back a generic padlock or a new bird; stay in the Lok owl family.
- Replaces the plain "L" tile on the home screen. Component: `artifacts/lok-lingu/src/components/lok-lingu-mark.tsx` (body in currentColor, eyes and keyhole in the theme primary color; use `text-foreground`).
- Variants: `full` and `small` (bigger eyes and keyhole, for 24 to 32 px).
- SVG masters: `artifacts/lok-lingu/public/brand/` (Paper #F4F3EF and Lok Teal #2DD4BF on dark).
- App icon unchanged for now (sound icon, `public/icon.svg`); later: the owl flying into the bubble as the new app icon.
- Preview: `docs/lok-lingu-mark-sheet.png`.

Next: blink and keyhole pulse (anime.js, respect prefers-reduced-motion), launch-transition version, hub card.

## Effects (2026-12-20)
- The mark is additive: it sits above the existing LOK LINGU wordmark and never replaces it. The wordmark stays the main logo everywhere. This owl-in-a-bubble is a stand-in to be replaced later by the full redesign.
- `LokLinguMarkFx` (src/components/lok-lingu-mark-fx.tsx): spin-in on load, gentle float, blink every ~5.5 s, keyhole pulse, soft glow in the theme primary color, tap to spin again. Motion for React owns the transforms; CSS owns blink, keyhole and glow.
- prefers-reduced-motion: all loops off, mark stays still.
- Preview frames: `docs/lok-lingu-mark-effects.png` (rest, mid-spin, back of the spin, blink, glow peak).
- Not yet done: run on the real home screen on the phone (checked in headless Chrome only).

## Where the mark lives in the app (2026-12-20)
- Home screen: animated mark above the wordmark.
- Onboarding welcome step: large animated mark (replaces the globe emoji).
- Loading fallback (App.tsx): mark with a soft pulse (motion-safe only).
- Settings, About: small cut beside the credits line.
- Not-found page: mark, friendly copy, back button (replaces the boilerplate 404).
- Pre-load splash in index.html: static mark inside #root, shows until the app mounts.
- Left alone on purpose: favicon, apple-touch-icon and PWA icons (Eric: app icon stays the sound icon for now).
- Outside this repo, still to do: the Lok Lingu card on the gsix.online hub/arcade, the launch transition (docs/concepts/LAUNCH_TRANSITION.md in LokServices-KeepSakes), and Lok Demos listings.

## Verified and still open (2026-12-20)
- Ran the real app (vite dev) in headless Chrome at phone size: home, onboarding welcome and 404 render the mark in the active theme color with no app errors. Not yet seen on the iPhone itself.
- Hub card and launch transition live in other repos (Gsixhub apps/hub, LokServices-KeepSakes docs/concepts/LAUNCH_TRANSITION.md). The hub cover must be a real capture of the running app (standing rule), so take it from a build that has the language API running; the sandbox capture shows the "could not load languages" banner and is not usable as a cover.
- Idea for the launch shell: the planned `wake` style fits this owl naturally (the eyes open, then the bubble zooms to full screen). Noted here so it is not lost; save it to the concepts folder when the launch shell is built.

## Release record (2026-12-20, approved by Eric, manual Vercel release)
- Lok Lingu app: production deployment dpl_HjRBLcXkzpcyVFvEZHa415LHMFLz, commit 5d0db30 of brand/lok-lingu-lock-bird, live on lingu.gsix.online. Not merged to main.
- Hub card: gsix-hub production deployment dpl_9bQqshRHGWCDeTs5SAoWL3RfrXJL, commit 2c7e20e of Gsixhub brand/lok-lingu-owl-card, live on gsix.online.
- Two earlier Lok Lingu attempts were cancelled by the skip-builds guard. Eric then approved lifting it: the ignoreCommand lines were removed from both vercel.json files on this branch, and the Vercel project's Ignored Build Step setting was cleared (previous value not readable through the tools). git.deploymentEnabled is still false, so nothing deploys automatically. Put the project setting back if the hold should return.
- Not looked at after release: the live sites were not opened (the sandbox blocks gsix.online); the owl was verified only in local browser captures.

## Why it disappeared, and the fix (2026-12-22)
The Dec 20 release was made straight from this branch and never merged, so the Dec 21 release from main replaced it. Branch `claude/restore-lok-mark-2026-12-22` puts the mark on top of current main (keeping main's Vercel settings). It must be merged to main to stay live. Eric (2026-12-22): this mark should be on Lok Lingu and is the Lok icon for the tier badges.
