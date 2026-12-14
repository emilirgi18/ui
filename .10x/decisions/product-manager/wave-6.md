# Product Manager: wave-6

**Date:** 2026-12-14 · **Spec:** `.10x/specs/2026-12-14-wave-6-design.md` (approved)

## Users
1. **A developer building a client's site:** wants a blog index and an article page that take the
   HTML from Markdown or a CMS as it comes, a terms page with an "On this page" list, a cookie bar
   wired to their own consent code, a portfolio filtered by tag on their server, a case-study page,
   an events list and a jobs page, without leaving the package's geometry and checks.
2. **The site's visitors:** keyboard, screen-reader, touch and low-vision visitors who need long
   text that reads well, a contents list that says where they are, a cookie bar they can refuse as
   easily as accept and that never covers what they are doing, and dates that read in full.

## User stories
- As a developer, I render a list of posts as cards or rows, with the newest one featured.
- As a developer, I put an `ArticleHeader` and the post's HTML inside `Prose`; every element
  looks right, and my own classes still win.
- As a developer, I give `OnThisPage` the headings' ids and labels for a long page.
- As a developer, I put `CookieBar` last on the page with my consent function as its action, and
  stop rendering it once the visitor has chosen.
- As a developer, I render `TagFilter` above a `ProjectGrid` on `/work/[tag]` pages, and a
  `CaseHeader` on each case study.
- As a developer, I pass events with ISO dates and the venue's time zone, and open roles grouped by
  team.
- As a visitor, I see which section of a long page I'm reading and jump to another; on a phone I
  open the list when I want it.
- As a visitor, I refuse cookies with one press, and the bar never hides the control I'm on.
- As a visitor using a screen reader, I hear "Thursday 12 March 2027", not "MAR 12".

## Scope
- **In wave 6:** the ten parts in spec section 3, exactly.
- **Out:** spec section 6 (then dates and more forms; the "not planned" list).

## Success criteria
| Criterion | Measure |
|---|---|
| Unchanged by default | Every existing test passes unchanged; every existing story keeps its geometry at 390, 820 and 1440 against `main` at `6117220` |
| Accessible | 0 axe violations light and dark for every new story; a focus ring on every new control; the cookie bar never covers a focused control |
| Works before script | Every part's links and the cookie bar's URL post work with script off |
| Server-ready | Every new part renders to a string; only `OnThisPage` carries `"use client"` |
| Light | First import (45 kB) unchanged; `/site` within 52 kB or the owner decides; a budget line for `OnThisPage` |
| Phones | Every new part at 390 and 320 with no sideways scroll, even with wide tables and long code in `Prose`; links and buttons 44px |
| Dates | Event dates right in time zones far from UTC on both sides |
