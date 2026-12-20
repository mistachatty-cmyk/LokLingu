# Lok Lingu in-app mark (v1, 2026-12-20)

Idea: a padlock shaped like a speech bubble, with a singing bird as the keyhole. The bird unlocks the language ("Lok" = lock).

- Replaces the plain "L" tile on the home screen. Component: `artifacts/lok-lingu/src/components/lok-lingu-mark.tsx` (draws in currentColor, so it follows the theme; use `text-primary`).
- Variants: `full` (sound arcs, large use), `simple` (no arcs), `small` (thicker shackle, bigger bird, no eye; 16 to 32 px).
- SVG masters: `artifacts/lok-lingu/public/brand/` (Lok Teal placeholder #2DD4BF; swap to the project token).
- Built from the Lok brand kit palette and one-color knock-out rules (lok-logo-studio). Original vector art, no stock icons, no emoji.
- App icon is unchanged for now (the sound-wave icon in `public/icon.svg`). Planned later: the same lock with the bird flying in, as the new app icon.
- Preview sheet: `docs/lok-lingu-mark-sheet.png` (full, simple, small at 360, 64, 32, 24, 16 px).

Next: animate the arcs and a bird blink (anime.js, respect prefers-reduced-motion), launch-transition version, bird-flies-in app icon, hub card.
