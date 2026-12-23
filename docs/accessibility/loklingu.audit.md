# LokLingu: accessibility audit (2026-12-23)

Against LOK_ACCESSIBILITY_BASELINE. First pass, headless browser only. Do not claim a feature that is not Pass.

| Item | Result |
|---|---|
| Keyboard reaches every control | Pass for first five stops on home and settings |
| Controller reaches menus and play | Unknown (kit menu movement added, not tested here) |
| Screen reader hears what happens | Unknown |
| Text contrast 4.5 to 1 | Pass for solid-background text on home and settings (measured 2026-12-23, headless browser at 390x760, first screens only); text over gradients not measured |
| Touch targets 44px | Pass on home and settings: switches draw at 36x20 with a 52x44 touch area |
| No flashing above 3 per second | Unknown |
| Photosensitivity notice | Pass |
| Reduced motion respected | Unknown |
| Separate volumes | Unknown |
| Settings saved | Unknown |
| Translated | Fail (only the intro notice and shared add-on wording) |
| Pinch zoom allowed | Pass |
