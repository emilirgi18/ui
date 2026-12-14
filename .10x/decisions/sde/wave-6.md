# SDE: wave-6

**Date:** 2026-12-14 · **Branch:** `wave-6` · **Spec:** `specs/2026-12-14-wave-6-design.md` · **ADR:** ADR-016

## W0: spikes (T0.1, T0.2)

Checked in Chromium on the dev Storybook, story "Site/Legal and help / Privacy page" (a privacy
page: eight sections, two of them h3, `OnThisPage` on columns 10–12, an `ActionBar`, `CookieBar`
last). The Browser pane was shown for the timing checks: hidden, it runs at 2 frames a second and
the timings are wrong (recorded below).

- **Marking: a scroll listener, not an observer.** One passive `scroll` and one `resize` listener
  schedule one `requestAnimationFrame`; it marks the last heading whose top is above the reading
  line (`--nav` + `--announce`, then a quarter of what is left of the screen). An
  IntersectionObserver tells when a heading crosses a band, not which heading is the last above a
  line, and loses the answer on a jump past several headings; a read of eight rects a frame costs
  nothing. Above the first heading nothing is marked.
- **The page's end:** when the page cannot scroll further, the last item is marked (the last
  heading of a short last section never reaches the line). Checked: scrolled to the end at 1440,
  "Changes to this page" marked.
- **A press:** the pressed link is marked at once and held until the jump has landed (the page
  still for 150 ms) and the reader then scrolls 24px or more from there. First rule tried (hold
  while the pressed heading is on screen) held too long: pressed near the end, it stayed marked
  back at the top. Checked at 62 frames a second with `scroll-behavior: smooth` on the page: held
  through a 670px smooth jump, kept after a 12px nudge, let go after 260px (then "What we keep",
  the heading above the line). Instant jumps and a press at the page's end hold the same way.
- **The fold: two renders.** Below 1024px a native `<details>` (closed; its summary 48px tall, the
  "▾" turning when open) holding a `nav` named "On this page"; from 1024px a second `nav`, named by
  its visible "On this page" label, sticky under the header and scrolling inside itself when taller
  than the screen. One `<details>` shown open from 1024px was the other choice: CSS cannot open a
  `<details>`, and a summary that does nothing on a desktop is a dead control. The hidden render
  is `display: none`, so out of the accessibility tree and the tab order; checked at 390: closed,
  no link visible (`checkVisibility`), opened, all eight; at 1440 the fold is hidden.
- **CookieBar heights (two sentences of text and a policy link):** 149px at 320 and 390 (text
  over the buttons, the buttons sharing the row), 129px at 640, 77px from 768 (one row) at 768,
  820, 1024 and 1440. No sideways scroll at any width.
- **The scroll room:** `:root:has([data-slot='cookie-bar'])` gets `scroll-padding-bottom:
  var(--cookie-room)`, 10rem (160px) below 768px and 6rem (96px) from 768, each above the bar's
  height. Tab from the top through 18 stops at 390 and 26 at 1440, with a test link at the end of
  every paragraph: no focused control ever ended under the bar (lowest bottom 641 of a bar top 695
  at 390, 731 of 823 at 1440); the bar's own controls are reached last.
- **ActionBar waits:** `:root:has([data-slot='cookie-bar']) :is([data-slot='action-bar'],
  [data-slot='action-bar-spacer']) { display: none }`, outside the layers as the price rule (a
  display utility on the bar would beat it inside them). Checked at 390: both hidden while the bar
  shows.
- **Deviation, a new custom property:** `--cookie-room` in site.css's `:root` (ADR-016 named only
  the scroll padding). A site whose bar holds longer text raises it; the README says so.
