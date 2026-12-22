# QA: wave-10

**Date:** 2026-12-22 · **Verdict:** Pass, after the review fixes (report:
`reviews/2026-12-22-wave-10-qa-report.md`)

## Strategy
Risk first. Wave 10's parts are a site's docs, help, search and settings. They take no orders, so
a bug costs a visitor their place or their choice, not money. The spec's promises that carry the
risk:
- each form works before the page's script runs, and what a visitor does then survives hydration;
- the search dialog shows only the newest answer and never HTML from a hit;
- "System" follows the device with no script;
- every control is reachable, ringed and 44px on a touch screen;
- existing parts are unchanged.

So the weight went on:
- **A hydration harness** (scratch, `w10/hyd/`): the parts rendered with `renderToString`, posting
  to a recorder, the page's script held back 2.5 s, then `hydrateRoot`. A visitor acts on the
  server's HTML in Chromium, then the script arrives.
- **No script at all** (scratch, `w10/nojs/`): the same parts with no script, in Chromium with
  JavaScript off and in Firefox (BiDi).
- **React actions in jsdom:** CookieSettings with an app that saves, fails, accepts and rejects.
- **Browser probes on the built Storybook:** the theme against an emulated device, touch targets
  under a coarse pointer, the Tab key through every story, TagFilter's modified clicks, 320px with
  200% text.
- **Server render of empty and bad data:** no entries, no systems, no topics, no links, bad dates.
- **Regression:** geometry against the wave 9 baseline at 100% and 200% text, the full a11y sweep.

## Results
- **Hydration (Chromium, script held back):**
  - Kept: CookieSettings switches turned early (then Save posts them), text typed in SiteSearch
    (and Ctrl+K opens the dialog holding it), a Helpful comment (then posted), LanguageSwitch's
    menu and DocsLayout's phone menu opened early (Escape then closes the menu and focuses its
    summary).
  - ThemeSwitch on a page served dark: with `defaultValue` the right button is pressed before
    the script; without it, System shows pressed until the script runs (README fix).
  - **Bug:** SearchTrigger lost the focus of a visitor who tabbed to it while the page loaded (the
    link became a button and focus fell to the page). Fixed.
- **No script (Chromium and Firefox):** Helpful posts `page`, `helpful` and `formFields`, then
  `comment`; CookieSettings posts the ticked `cookies` and `intent` with `formFields`; ThemeSwitch
  posts `theme`; SiteSearch goes to `?q=` with accents kept; CookieBar posts `consent` and its
  settings link goes; the menus open as `<details>`, the language panel within a 390px screen;
  Share shows its links and no buttons.
- **React actions (jsdom):** Accept all, Save and Reject all redraw the switches, because React
  resets the form to the new `value`. A failed save also resets it, so the visitor's switches go
  back unless the app passes back what was posted. Documented, with a test of the recipe.
- **TagFilter in place:**
  - Plain clicks filter, with the address bar, Back and Forward.
  - A Ctrl click opens a new tab and leaves this page alone.
  - **Bug:** a tag on another site threw in `pushState`, and the click did nothing. Fixed: such
    tags are plain links.
- **Theme:** "System" follows the device turning dark and back without a reload; Light holds on a
  dark device.
- **Touch (390px, coarse pointer), the 22 stories:** every control outside running text is 44px or
  more, apart from two:
  - CookieBar's new settings link was 22px. Fixed in W5.
  - SearchField's Clear is 36px inside the field. It has been since wave 1; left open.
- **Keyboard:** every Tab stop in the 22 stories shows a ring; HelpHome's topic links draw theirs
  on the card.
- **320px with 200% text and 768px:** no sideways scroll or spill in the 22 stories. Screenshots
  reviewed.
  - **Bug (since wave 6):** CookieBar's Reject ran 12px past the bar's edge at 320px with 200%
    text. Fixed: the buttons wrap.
- **Empty and bad data:** nothing throws. Bad dates show as given; empty lists render empty.
- **Tests added:** 6. They cover the trigger's focus (with a guard), the tag on another site, the
  React action's results and failed save, and Helpful's `formFields` in both steps. Each of the
  three bug tests fails without its fix. The hydration helper now unmounts its roots, so a dialog
  a test leaves open no longer hides the next test's markup.

## Open
- SearchField's Clear is 36px on a touch screen (main entry, since wave 1). Growing it to 44px
  moves the padding of every search field: decide with the next forms work.
- `TagFilter` merges its tag into `history.state`. An app that keeps a string or number there
  would see it spread into an object; every router we know keeps an object or `null`.

## Not covered
Safari and iOS, real touch devices, screen readers, right-to-left, a real search index, Shiki
itself (the story uses its output).
