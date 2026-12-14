# QA report: @emilirgi/ui wave 6 (ships in 0.4.0 with waves 4 and 5)

**Date:** 2026-12-14 · **Branch:** wave-6 · **Verdict:** Pass

## Results
| Check | Result |
|---|---|
| Typecheck, lint (with the layer rule), format | Pass |
| Tests | 320 passed (274 from wave 5, unchanged; 46 for wave 6) |
| Contrast (tokens, light and dark) | Pass; no new pairs |
| check-dist | 48 client modules, 82 server-safe, exports complete |
| publint / attw | Pass |
| Size (brotli) | First import 35.8 kB (45), Button 20.39 (25), Heading + Text + Wrap 8.77 (10), all app 133.06 (150), app frame 62.82 (65), ComboBox + NumberField + Slider 70.63 (80), CommandPalette 52.09 (60), ready-made cards 20.85 (24), PageHeader + SettingsSection + SaveBar 22.56 (26), /site 52.87 (55, raised from 52 by the owner), Section + SectionHead + RuledList 9.21 (10), SiteHeader with a menu 24.96 (30), server-safe blocks 24.17 (26), SignupForm 23.66 (27), wave 4 blocks 10.89 (13), Gallery 31.45 (35), ContactForm 24 (27), OnThisPage 9.54 (11), wave 6 server-safe parts 23.6 (26) |
| Storybook build | Pass |
| axe in Chromium | 141 stories × light and dark: 0 violations |
| Layout of the new stories | 1440, 1024, 820, 390: no sideways scroll; covers on the first screen |
| The section marking | Scroll, a press held until it lands, the page's end, the fold on a phone |
| The cookie bar | 77–149px tall; no focused control under it (Tab sweeps); ActionBar waits |
| Focus rings | 106 stops in 7 stories: 2px each, on the control or its card |
| Geometry against `main` | 124 stories × 390, 820, 1440: identical |
| Server render | Every new part; no inline style; no runnable `javascript:` URL |
| `npm audit --omit=dev` | 0 |

## Bugs found and fixed
| Where | Bug | Fix |
|---|---|---|
| OnThisPage | A pressed link held too long | Held until the jump lands, then 24px |
| ArticleHeader | Empty band under the cover at 820×1180 | The cover grows to fill |
| Prose | Jumps 40px low under an AnnouncementBar | The bar's height counted once |
| TagFilter | "Branding4" | A space |
| Covers | Inline style dropped under a strict CSP | A class |
| List parts | h3 forced under an index page's h1 | `titleLevel` 2 |
| Prose story | Long `pre` not keyboard-scrollable | `tabIndex`, as the README advises |
| `/site` budget | 52.87 kB over 52 | Limit 55 kB (owner) |

## Not covered
Safari, Firefox, real touch devices, screen readers, right-to-left, a real Markdown pipeline and
sanitiser, a real consent endpoint, iOS's toolbar with the sticky bar, daylight-saving changes
inside an event, and reduced motion emulated in a browser.
