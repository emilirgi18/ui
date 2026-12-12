# QA report: @emilirgi/ui wave 2 (ships in 0.2.0)

**Date:** 2026-12-12 · **Branch:** wave-2 · **Verdict:** Pass

## Results
| Check | Result |
|---|---|
| Typecheck, lint (with the layer rule), format | Pass |
| Tests | 181 passed (125 from 0.1.0, unchanged; 56 for wave 2) |
| Contrast (tokens, light and dark) | Pass, unchanged |
| check-dist | 41 client modules, 55 server-safe, exports complete |
| publint / attw | Pass |
| Size (brotli) | First import 35.8 kB (45), Button 20.39 (25), Heading + Text + Wrap 8.77 (10), all app 129.59 (150), app frame 57.15 (65), ComboBox + NumberField + Slider 70.63 (80), CommandPalette 52.06 (60), /site 31.36 (45), Section + SectionHead + RuledList 9.17 (10), SiteHeader with a menu 24.68 (30), server-safe blocks 22.52 (26) |
| Storybook build | Pass |
| axe sweep (Chromium) | 74 stories × light and dark, 0 violations |
| Focus rings (Chromium) | 31 stories, every keyboard stop: each React Aria control draws its ring; plain links take base.css's ring. Tables and tag groups pass focus to their first row |
| Site Page (Chromium) | No sideways scroll at 390, 820, 1440. Sections 1, 1, 1 screens at 820 and 1440; at 390 they grow with their content (844, 1073, 844 px). ActionBar shown at 390 with a 69 px spacer; hidden with no spacer at 820 and 1440 |
| App frame (Chromium) | BottomNav at 390: shown, 64 px tabs, `main` padded 64 px; at 820 and 1440 hidden, no padding; no sideways scroll |
| Blocks (Chromium) | All six block stories at 390 and 1440, no sideways scroll; PhotoBand clipped evenly beside a 15 px scrollbar |
| Palette (Chromium) | Ctrl K opens; typing filters ("ta" → Tallinn, Tartu); Enter runs and closes; Escape clears, then closes and returns focus to the trigger; 375 px dark |
| Server render | Every wave 2 part plus v1's Checkbox, Radio and Switch renders with `react-dom/server`; inline styles pinned part by part; no runnable `javascript:` URL; no clock, open palette or shown bar in server HTML |

## Bugs found and fixed
| Where | Bug | Fix |
|---|---|---|
| Every focusable part (since v1) | Focus rings never drew (Tailwind v4 `outline-none`) | `outline-solid` in `focusRing` and Field's ring; patch changeset |
| SegmentedControl | Full width without `stretch` | `w-fit` unless `stretch` |
| Meter | Normal looked like warning with an orange action colour | Normal fill `muted` |
| BottomNav | Current tab lost its colour on hover | Colour chosen in code |
| ActionBar | Spacer 1 px short | Counts the border |
| ComparisonTable | Page 589 px wide at 390 | Frame is `relative` |
| Hours | Day names all bold | `[font-weight:inherit]` |
| Slider | Disabled label and value failed contrast | Only the track fades |
| Palette story, a11y sweep | Empty story root; sweep timed out without a name | Story renders its trigger; sweep names the story |
| site.css | `--bar` rule made the hero 1.05 screens at 390 | Reverted |
| CommandPalette | Ctrl K dead on Cyrillic or Greek layouts | Falls back to the physical key |
| README (since v1) | CSP list missed the hidden inputs of Checkbox, Radio, Switch | Full list, `style-src-attr` |

## Notes for consumers
- A strict CSP needs `style-src-attr 'unsafe-inline'` (or `style-src 'unsafe-inline'`) for
  server-rendered HTML; without it hidden inputs show beside checkboxes, radios, switches and
  sliders until the page runs. The README lists every inline style.
- `CommandPalette` takes Ctrl K (⌘K on Apple) from the browser while it is on the page; pass
  `shortcut={null}` to leave it alone.
- `ActionBar` shows when its `watch` selector matches nothing or is invalid, so a typo never hides
  the page's main action.

## Not covered
Safari, Firefox, real touch devices, screen readers, right-to-left, a phone's on-screen keyboard
over a field under a fixed bar, and a real Next.js app (wave 2 adds no entry point).
