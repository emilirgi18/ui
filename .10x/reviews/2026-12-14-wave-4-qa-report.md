# QA report: @emilirgi/ui wave 4 (ships in 0.4.0 after wave 6)

**Date:** 2026-12-14 · **Branch:** wave-4 · **Verdict:** Pass

## Results
| Check | Result |
|---|---|
| Typecheck, lint (with the layer rule), format | Pass |
| Tests | 250 passed (217 from 0.3.0, unchanged; 33 for wave 4) |
| Contrast (tokens, light and dark) | Pass; new: over-ink on over-fade 5.42:1; brand ground 5.18 (light), 6.37 (dark) |
| check-dist | 45 client modules, 69 server-safe, exports complete |
| publint / attw | Pass |
| Size (brotli) | First import 35.8 kB (45), Button 20.39 (25), Heading + Text + Wrap 8.77 (10), all app 133.06 (150), app frame 62.82 (65), ComboBox + NumberField + Slider 70.63 (80), CommandPalette 52.09 (60), ready-made cards 20.85 (24), PageHeader + SettingsSection + SaveBar 22.56 (26), /site 37.43 (45), Section + SectionHead + RuledList 9.21 (10), SiteHeader with a menu 24.96 (30), server-safe blocks 23.32 (26), SignupForm 23.66 (27), wave 4 blocks 10.89 (13) |
| Storybook build | Pass |
| axe in Chromium | 112 stories × light and dark: 0 violations |
| Layout of the new stories | 1440, 1024, 820, 390: one or two screens as designed, no sideways scroll |
| See-through header | Switch range, white words on the fade, solid with a menu open and with motion off |
| Focus rings | Every new control, by keyboard; white on the brand ground and over the photo |
| Geometry against 0.3.0 | 89 stories × 390, 820, 1440: unchanged (only two new slot names) |
| Server render | Every new part; no new inline style; no runnable `javascript:` URL |
| `npm audit --omit=dev` | 0 |

## Bugs found and fixed
| Where | Bug | Fix |
|---|---|---|
| Header over the photo | The fade scrolled away with the photo | The fade is on the header |
| Header over the photo | Motion off lost on specificity | A stronger selector |
| SignupForm | Empty answer region hidden from screen readers | `sr-only` when empty |
| VideoFrame | Focus stayed on the vanished play button | Focus the video after the re-render |
| VideoFrame | Hover and press motion in classes | Moved to motion.css |
| SplitHero | Sideways scroll at 820 with a video | One shrinkable column |
| CentredHero | Empty band under a short screen at 820 | Centred with the words |
| Menu cards | Title and line read as one name | Named by the title, described by the line |
| Closing | Close at the top of an empty screen over the minimal footer | Centred above the row |
| Closing `photo` | Box touching the photo's edges at 1024 | Padding round the box |
| a11y script | Hung on the scroll-driven header | Waits for time-based animations only, five seconds at most |

## Not covered
Safari, Firefox, real touch devices, screen readers, right-to-left, a real server function behind
SignupForm, real video files, and reduced motion emulated in a browser.
