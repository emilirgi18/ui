# QA: wave-4

**Date:** 2026-12-14 · **Verdict:** Pass (report: `reviews/2026-12-14-wave-4-qa-report.md`)

## Strategy
- **Behaviour, in jsdom:** each new part has tests for its markup, its ARIA names and an axe pass.
  33 new tests (250 in all): SignupForm and VideoFrame 7 (media and `matchMedia` faked), heroes 3,
  header, bar and menu cards 4, feature sections and quotes 8, closing, ActionBand and the minimal
  footer 7, server render 4. Every earlier test passes unchanged.
- **Real browser, every story:** the axe sweep on 112 stories in light and dark.
- **Layout, in Chromium:** every new story measured at 1440×900, 1024×768, 820×1180 and 390×844
  (one screen or two where designed, no sideways scroll, blocks inside their sections, words never
  over a picture); checked by eye in light and dark.
- **The see-through header, in Chromium:** the switch range (748–828px at 1440×900; 708–788 with the
  bar), white words on the fade, solid with a menu open, solid at once with `data-motion="off"`;
  reduced motion uses the same one-pixel range in its media query.
- **Focus rings, by keyboard:** every new control draws a 2px ring, white on the brand ground and
  over the photo.
- **Geometry against 0.3.0:** Storybooks from `7fd416e` and `wave-4` served side by side; every slot,
  landmark, heading and control of all 89 existing stories at 390, 820 and 1440 (267 pairs), with
  animations off: identical once the two new slot names are left out.
- **Server render:** every wave 4 part, with `javascript:` fed to every new URL prop.

## Quality gates
`npm run check` green before each batch's commit; `npm run check:full` green at W6. New budgets:
SignupForm 27 kB (23.66), wave 4 blocks 13 kB (10.89). `/site` is 37.43 of 45 kB (31.48 in 0.3.0).
New contrast pairs: over-ink on over-fade 5.42:1; the brand pair now also covers brand grounds
(5.18 light, 6.37 dark).

## Bugs
| # | Where | Bug | State |
|---|---|---|---|
| 1 | Header over the photo (spike) | The fade on the photo scrolled away, leaving white words on a bare photo | Fixed in W0: the fade moved onto the header (ADR-014 §3) |
| 2 | Header over the photo | `data-motion="off"` lost to the default range on specificity | Fixed in W0, measured |
| 3 | SignupForm | Its answer region used `display:none` when empty, so a later answer might not be announced | Fixed in W1 (`sr-only` when empty) |
| 4 | VideoFrame | Focus didn't move to the video after the press | Fixed in W1 (an effect after the re-render; `tabindex` on the video), test |
| 5 | VideoFrame | Hover and press scales in classes, against ADR-004 | Fixed in W1 (motion.css) |
| 6 | SplitHero | A video's own width widened the one-column grid at 820: the page scrolled sideways | Fixed in W2 (`grid-cols-1`) |
| 7 | CentredHero | A short product screen left an empty band under it at 820 | Fixed in W2 (centred with the words; cut only when taller than the room) |
| 8 | Menu cards | A card's name ran its title and line together | Fixed in W3 (named by the title, described by the line), test |
| 9 | Closing | Over the one-row footer, the close sat at the top of an empty screen | Fixed in W5 (centred above the row), test |
| 10 | Closing `photo` | At 1024×768 the words' box touched the photo's edges | Fixed in W5 (padding round the box) |
| 11 | a11y script | Hung on the see-through header: it waited for scroll-driven animations to finish | Fixed in W6 (time-based animations only, five seconds at most) |

## Not covered
Safari and Firefox (the see-through header needs scroll timelines: Firefox from 156 per MDN; older
browsers keep the solid header), real touch devices, screen readers (VoiceOver, NVDA), right-to-left,
a real server function behind SignupForm, real video files beyond the 4 s demo, and
`prefers-reduced-motion` emulated in a browser (the pane can't; its rule is the same as the
measured `data-motion="off"` one).
