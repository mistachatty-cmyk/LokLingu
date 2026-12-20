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
