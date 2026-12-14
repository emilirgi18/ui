# ADR-016: Wave 6 cookie bar as a form, Prose as one styled box, the section marking, and event dates

**Status:** Accepted
**Date:** 2026-12-14
**Feature:** wave-6
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
Wave 6 (spec `2026-12-14-wave-6-design.md`) adds ten parts for posts, long pages, work, events and
jobs. Four need a structural decision. How a cookie bar hands the visitor's choice to the site
when the package's rule is to store and send nothing. How article text from Markdown, MDX or a CMS
gets the system's look when the package can't touch that HTML. How "On this page" marks the
section being read while staying useful without script and inside a tight budget. How event dates
are shown so the server and the browser agree and no date slips by a day.

Facts that shape the answers. Server components can't pass functions to client parts, but a
server-safe part can receive a server function as a form `action`, and a client page can pass a
browser function. SignupForm and ContactForm (waves 4 and 5) set the pattern: the package posts and
shows; the site decides. `/site` is 49.48 of 52 kB, and server-safe code counts in it. `Hours`
(wave 2) set the pattern for time: a required `timeZone`, `Intl` only. React Aria is not needed
by any wave 6 part.

## Decision
1. **The cookie bar is a server-safe form.** `CookieBar` renders a region (`<section aria-label>`)
   holding the site's sentences, an optional policy `TextLink`, and a `<form action>` with two
   native `<button type="submit" name="consent">` of the same look (`buttonProps({ variant:
   'secondary' })`), valued `accepted` and `rejected`. `action` is a URL (with `method`, default
   `post`), a server function or a browser function. The package stores nothing, sets no cookie and
   holds no state: the site stops rendering the bar once it knows the choice. It is
   `position: sticky; bottom: 0`, placed last on the page. site.css gives the page bottom scroll
   room while it is present (`html:has([data-slot='cookie-bar'])`, a value the spike measures) and
   hides `ActionBar` then. No dialog, no focus trap, no focus moved on load.
2. **`Prose` is one box with `:where()` rules.** `Prose` renders a `div` or `article` with
   `data-slot="prose"`; site.css styles the plain elements inside it under
   `:where([data-slot='prose'])`, so every rule has the specificity of a single element and any
   class the site adds wins. The rules use only existing tokens. Headings get `scroll-margin-top`
   with `--nav` and `--announce`. `pre` and `table` scroll inside themselves, media is never wider
   than the text, long words break. The package changes no HTML: ids come from the site.
3. **`OnThisPage` marks with a small observer.** It is the one client part. It renders a `nav`
   with links to `#id` (working without script). An effect watches the listed headings and marks the
   last one whose top is above a line a quarter down the visible screen under the header; at the
   page's end the last item; a pressed link at once. The mark is `aria-current="true"` on the link,
   with the brand ink and a 2px rule. Below 1024px the list sits in a native `<details>`; from
   1024px it is a sticky column. The spike picks the mechanism: an `IntersectionObserver` or a
   passive scroll listener with `requestAnimationFrame`, and one `<details>` shown open by CSS or two
   renders with one hidden per width. Either way the part stays under 1 kB.
4. **Event dates are formatted on the server by fixed rules.** `start` and `end` are ISO strings. A
   value with an offset or `Z` is an instant, formatted with `Intl.DateTimeFormat` in the required
   `timeZone`; a value without one is the venue's wall-clock time, parsed as UTC and formatted in
   UTC, so it reads as written on any server. Post dates (`PostList`, `ArticleHeader`) are dates
   only and follow the second rule. The tile is `aria-hidden`; a visually hidden `<time
   dateTime>` holds the full date or range.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| `onAccept` and `onReject` callbacks on a client `CookieBar` | Familiar React API | A client part; nothing works before hydration; no URL path for sites without script | A form covers URLs, server functions and browser functions in one contract |
| Cookie settings by category in a dialog | Fine-grained consent | A dialog and switches: weight and scope; the owner chose Accept and Reject | Out of wave 6 |
| A fixed bar with `padding-bottom` on the body | The usual pattern | The bar's height must be known; content under it at the page's end | Sticky last needs no body padding; only scroll room for focus |
| Element parts for article text (`ArticleHeading`, …) mapped through MDX | Full control | Every site maps them; CMS HTML needs a converter | The owner chose one wrapper |
| `.prose` rules at class specificity | Simpler selectors | A site's own class on an element loses to them | `:where()` keeps the site in charge |
| A scroll-spy library | Edge cases handled | A dependency for a few lines; weight | The browser's APIs suffice |
| "On this page" links only | 0 kB | Nothing says where the reader is | The owner chose marking |
| `Date` objects as event props | Typed | Can't pass from server to client cleanly; the zone is ambiguous | ISO strings plus the rules are exact |

## Consequences

### Positive
- Nine of ten parts render on the server with no script; the cookie bar and every link work with
  script off.
- The package still stores and sends nothing; consent stays the site's, in its own code.
- A CMS's HTML looks right inside `Prose` without mapping, and the site can still restyle any
  element with a class.
- Dates read the same on any server and in any browser.

### Negative
- The cookie bar's scroll room is a measured value, not the bar's real height: a site that puts
  much longer text in it must raise it (the README says how).
- `Prose`'s rules cover the elements Markdown produces; anything else (a CMS's custom blocks) is
  the site's to style.
- The section marking needs the headings' ids passed twice: in the HTML and in `items`.

### Risks
- **The marking jumps or misses a short last section:** the page's end rule; checked by scrolling
  in the spike.
- **Focus hidden under the bar:** checked by Tab at 390 and 1440.
- **The budget:** measured per batch; raising `/site` again is the owner's decision.

## Dependencies
- Depends on ADR-013 (looks as props, layouts as parts), ADR-014 (`--announce`), ADR-015 (the form
  answer pattern) and the wave 2 `Hours` time rules.
- Constrains later consent work: a settings dialog would extend this form (more `name`s), not
  replace it.
