# QA report: @emilirgi/ui wave 3 (ships in 0.3.0)

**Date:** 2026-12-13 · **Branch:** wave-3 · **Verdict:** Pass

## Results
| Check | Result |
|---|---|
| Typecheck, lint (with the layer rule), format | Pass |
| Tests | 217 passed (181 from 0.2.0, unchanged; 36 for wave 3) |
| Contrast (tokens, light and dark) | Pass, with 14 new pairs for the filled card (lowest 4.54:1) |
| check-dist | 43 client modules, 62 server-safe, exports complete |
| publint / attw | Pass |
| Size (brotli) | First import 35.8 kB (45), Button 20.39 (25), Heading + Text + Wrap 8.77 (10), all app 132.9 (150), app frame 62.81 (65), ComboBox + NumberField + Slider 70.63 (80), CommandPalette 52.09 (60), ready-made cards 20.85 (24), PageHeader + SettingsSection + SaveBar 22.56 (26), /site 31.48 (45), Section + SectionHead + RuledList 9.17 (10), SiteHeader with a menu 24.68 (30), server-safe blocks 22.79 (26) |
| Storybook build | Pass |
| axe in Chromium | 89 stories × light and dark: 0 violations (1 found and fixed: bug 5) |
| Focus rings | Every new control in 11 stories |
| Geometry against `main` | 74 stories × 390, 820, 1440: unchanged after bug 7's fix |
| Server render | Every new part; no new inline style; no runnable `javascript:` URL |
| `npm audit --omit=dev` | 0 |

## Bugs found and fixed
| Where | Bug | Fix |
|---|---|---|
| SideNav (since wave 1) | Label and badge read as one word | A space between them |
| SideNav strip | Escape didn't close the tooltip | Caught in the capture phase |
| PageHeader | "1 items" | "1 item" |
| SaveBar | Needless `"use client"` | Removed |
| Card `filled` | Status text under 4.5:1 on the translucent tint | A fixed base under the tint; checker pairs per mode |
| README | Broken code fence | Fixed |
| SideNav | Its box filled the column without a footer | Only with a footer |
| SideNav strip | Hover timer left on unmount | Cleared |

## Not covered
Safari, Firefox, real touch devices, screen readers, right-to-left, a real Next.js app with the
menu's cookie, and the width transition's frames.
