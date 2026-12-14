# SRE: wave-6

**Date:** 2026-12-14

## Targets
Earlier targets hold. `/site` is 52.87 of 55 kB (raised from 52 by the owner for wave 6's ten
parts); new release-blocking budgets: `OnThisPage` 11 kB (9.54), wave 6 server-safe parts 26 kB
(23.6). **Watch:** the app frame is still 62.82 of 65 kB, server-safe page blocks 24.17 of 26, and
`/site` has 2.13 kB left: a seventh wave on that entry point needs the owner's call again, or a
new entry point.

## Runbook additions
- **"The contents list marks nothing" or "a link jumps nowhere":** `OnThisPage` takes each
  heading's `id`; the site's Markdown tool must write ids on the headings, matching the items.
- **"A heading lands under the header after a jump":** `Prose` headings keep the header's height
  above them (`--nav`); an `AnnouncementBar` adds its own through the page's scroll padding. A
  custom header taller than `--nav` needs `--nav` set to its height.
- **"An event shows a day off":** a value with `Z` or an offset is a moment, shown in `timeZone`;
  one without is the venue's own time. Check which the site sends, and that `timeZone` is the
  venue's (IANA, 'Europe/Tallinn'), not the server's.
- **"The tag filter doesn't filter":** by design it links to each tag's own page; the site's
  server renders that page's list and passes `current`.
- **"The cookie bar hides the footer" or "covers a focused field":** it sticks to the bottom; the
  page keeps `--cookie-room` under it for focus. Raise `--cookie-room` if the site's text makes the
  bar taller. It sits under the last section on a page shorter than the screen, by design.
- **"The cookie bar comes back":** the package keeps no choice; the site's server must remember it
  (a cookie it sets on the post) and stop rendering the bar.
- **"Script ran from a post's body":** `Prose` writes HTML as passed; sanitise what others can
  write (README).
- **"A wide table or code block can't be scrolled with the keyboard":** give it `tabindex="0"`
  through the Markdown tool.
- **"An h3 follows the h1 directly" (axe: heading-order):** on an index page pass
  `titleLevel={2}` to PostList, ProjectGrid, EventList or OpenRoles.
