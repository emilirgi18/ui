# QA report: @emilirgi/ui wave 5 (ships in 0.4.0 after wave 6)

**Date:** 2026-12-14 · **Branch:** wave-5 · **Verdict:** Pass

## Results
| Check | Result |
|---|---|
| Typecheck, lint (with the layer rule), format | Pass |
| Tests | 274 passed (250 from wave 4, unchanged; 24 for wave 5) |
| Contrast (tokens, light and dark) | Pass; no new pairs |
| check-dist | 47 client modules, 71 server-safe, exports complete |
| publint / attw | Pass |
| Size (brotli) | First import 35.8 kB (45), Button 20.39 (25), Heading + Text + Wrap 8.77 (10), all app 133.06 (150), app frame 62.82 (65), ComboBox + NumberField + Slider 70.63 (80), CommandPalette 52.09 (60), ready-made cards 20.85 (24), PageHeader + SettingsSection + SaveBar 22.56 (26), /site 49.48 (52, raised from 45 by the owner), Section + SectionHead + RuledList 9.21 (10), SiteHeader with a menu 24.96 (30), server-safe blocks 24.17 (26), SignupForm 23.66 (27), wave 4 blocks 10.89 (13), Gallery 31.45 (35), ContactForm 24 (27) |
| Storybook build | Pass |
| axe in Chromium | 124 stories × light and dark: 0 violations |
| Layout of the new stories | 1440, 1024, 820, 390: one or two screens as designed, no sideways scroll |
| The price switch | By keyboard; prices and links follow; survives hydration |
| The gallery | Links without script; open, arrows, wrap, live region, scroll lock, focus back to the last photo, modifier presses, fade at each move |
| Focus rings | 47 stops in 10 stories and the dialog's 3 buttons: 2px each |
| Geometry against `main` | 112 stories × 390, 820, 1440: unchanged (one new slot name) |
| Server render | Every new part; no new inline style; no runnable `javascript:` URL |
| `npm audit --omit=dev` | 0 |

## Bugs found and fixed
| Where | Bug | Fix |
|---|---|---|
| Pricing | Both prices showed (a layer lost to a utility) | The rule outside the layers |
| Pricing | "YearlyTwo months free" | A space |
| FAQ aside | Complementary landmark inside a section | A `div` |
| NotFound | The links' nav named from a ReactNode | `aria-labelledby` |
| Gallery | Tile name ran the alt and "Open larger" together | A space node |
| Gallery | No fade between photos | A motion.css rule |
| `/site` budget | 49.48 kB over 45 | Limit 52 kB (owner) |

## Not covered
Safari, Firefox, real touch devices, screen readers, right-to-left (the gallery's arrows), a real
server function behind ContactForm, real photographs at full size, iOS's scroll lock, and reduced
motion emulated in a browser.
