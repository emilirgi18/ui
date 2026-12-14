# CTO: wave-6

**Date:** 2026-12-14 · **Spec:** `.10x/specs/2026-12-14-wave-6-design.md` (approved)

## Problem
After waves 4 and 5 a site has its home, pricing, contact and team pages. The pages a company keeps
writing are still built by hand: posts and articles, terms and privacy, help pages, its work, its
events and its jobs. These are the pages with the most text and the most entries over time, so
hand-built styles drift fastest there, and the long pages and the cookie notice are where keyboard
and screen-reader use most often breaks.

## Build or buy
| Option | Verdict |
|---|---|
| Leave these pages to each site | No. Long text, a sticky contents list and a consent bar are easy to get wrong for keyboard and screen readers. |
| A typography plugin for article text | No. A plugin's styles and scale sit beside our tokens; one `Prose` box on our tokens is a few dozen rules. |
| A consent-management platform | No. It loads third-party script and stores data; the package's rule is to send and store nothing. The site keeps the choice. |
| A scroll-spy library | No. Marking the section being read is a few lines with the browser's own APIs. |
| **New parts in `site`, on what the package already has** | **Yes.** No new dependency; one system, one set of checks. |

## Tech direction
- No new dependencies. Nine of the ten parts are server-safe; only `OnThisPage` runs script, and
  only to mark where the reader is: its links work without it.
- The cookie bar is a form, like `SignupForm` and `ContactForm`: the site's URL or function gets
  `consent`; the package stores nothing and sets no cookie.
- The tag filter is links to pages the site serves: no state, no script, views that can be shared.
- ADR-016 records the cookie bar's contract, `Prose` as one styled box, the section marking and the
  event date rules.
- Every new behaviour is a new part: an upgrade with no code change renders the same.

## Cost and opportunity
- Ten new parts, about wave 5's size: three days in half-day tasks.
- Closes the three-wave plan: 0.4.0 ships waves 4–6 once the Version PR (#7) is merged, with the
  owner's word.

## Risks owned here
- **The `/site` budget.** 49.48 of 52 kB with ten parts coming; server-safe code counts in that
  bundle too. Measured per batch; raising the limit is the owner's decision, brought with numbers.
- **Consent.** The bar must make refusing as easy as accepting and must not hide content or focus.
  What counts as valid consent for a given site stays the site's legal question; the README says
  the package only renders the choice.
