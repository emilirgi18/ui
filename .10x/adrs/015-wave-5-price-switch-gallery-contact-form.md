# ADR-015: Wave 5 price switch in CSS, the link-first gallery, and ContactForm's answer contract

**Status:** Accepted
**Date:** 2026-12-14
**Feature:** wave-5
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
Wave 5 (spec `2026-12-14-wave-5-design.md`) adds pricing, contact, people and gallery parts. Three
need a structural decision: how `Pricing` switches between monthly and yearly prices while staying
a server-safe part; how a gallery opens a photo larger and moves between photos without breaking
when script is missing, and without a lightbox dependency; and what a contact form receives back
from the site after a send, so that errors sit under their fields whether the site uses a URL or a
React action.

Facts that shape the answers. Server components can't hold state or pass functions to client
parts, so anything a server page passes to a client part (Gallery's strings) must be plain data.
`:has()` is Baseline since December 2023. React Aria's ModalOverlay already gives focus
containment, Escape, scroll lock and focus restore, and `site` already imports React Aria.
SignupForm (wave 4) set the pattern for forms: the package posts and shows the site's answer; it
holds no form state.

## Decision
1. **The price switch is native radios and CSS.** `Pricing billing` renders a `<fieldset>` with a
   screen-reader legend and two `<input type="radio">` (name `${id}-billing`, `defaultChecked` from
   `billing.defaultPeriod`), styled in SegmentedControl's look with `has-checked` and
   `has-focus-visible` variants. Each plan renders both prices (and, with `yearly.href`, both
   buttons) marked `data-period="monthly"` or `"yearly"`. One site.css rule set hides the other
   period's elements with `display: none` (out of the accessibility tree) when its radio is checked:
   `[data-slot='pricing']:has([data-billing='yearly']:checked) [data-period='monthly']`, and the
   reverse. No handlers, no state: Pricing stays server-safe and the switch works before
   hydration. Where `:has` is missing, both prices show, each with its period.
2. **The gallery is links first, a React Aria dialog second.** Gallery is a client part whose grid
   renders on the server: each tile is `<a href={full}>` around a `Photo`. With script, a plain
   primary press (no Ctrl, Cmd, Shift, Alt, not the middle button) prevents the navigation and
   opens a full-screen ModalOverlay and Modal with a Dialog named by `labels.dialog`, in the dark
   scope. The dialog holds one `<img src={full}>` (only the shown photo loads), Previous, Next and
   Close IconButtons, a count from the `"{index} of {total}"` template, and a polite live region
   with the count and the `alt`. The arrow keys and the buttons wrap round. On close, focus goes to
   the tile of the photo last shown (React Aria's restore is overridden after the modal unmounts).
   Strings are plain strings and templates.
3. **ContactForm's answer contract.** The form posts `name`, `email` and `message` (and whatever
   `children` add) to `action`, a URL or a React action, like SignupForm. The site answers with
   props: `message` and `tone` for the whole form (a live region under the button), `errors`
   (`{ name?, email?, message? }`) under their fields (marked invalid and described), and
   `defaultValues` to refill the fields. After a render with errors, the first field in error takes
   focus. The package validates only what the browser does (`required`, `type="email"`).

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| The switch as a SegmentedControl with React state inside Pricing | Familiar control, one price in the DOM | Pricing turns client; no switch before hydration; more JavaScript | The owner chose CSS only |
| Leave the switch to the page (as before) | No change | Every site rebuilds the same swap | The owner chose it inside Pricing |
| A lightbox library (PhotoSwipe, yet-another-react-lightbox) | Zoom, swipe, preloading | A dependency with its own markup, focus and look; swipe and slideshows are out of scope | React Aria already does the hard part |
| The `<dialog>` element without React Aria | No library code | Focus restore, scroll lock and inert background by hand; differs from our other dialogs | React Aria is already in the bundle |
| overlays' `Dialog` for the gallery | Reuse | A titled card at most 720px wide, on the page's theme | A photo needs the whole screen and a dark ground |
| ContactForm validating in the package (a schema prop) | Errors without a round trip | Duplicates the site's server checks; a dependency or a schema format to choose | The browser's checks plus the site's answer cover it |

## Consequences

### Positive
- The pricing page is right in server HTML; the switch costs no script.
- A gallery works without script and degrades to images; no new dependency.
- One form pattern across SignupForm and ContactForm: the site owns sending, checking and storing.

### Negative
- Both prices are in the HTML (a few bytes per plan); a scraper reads both.
- Gallery is a client part: its React Aria Modal code joins `/site`'s client weight.
- A ContactForm with a URL action shows errors only after the page renders again; the site must
  pass `defaultValues` back or the visitor retypes.

### Risks
- React resetting a radio the visitor changed before hydration: checked in the spike.
- Focus restore order with React Aria's own restore: checked in the spike.
- The `/site` budget (37.43 of 45 kB): new lines for the two client parts; measured per batch.

## Dependencies
- ADR-001 (React Aria as the behaviour base), ADR-003 (`.dark` scope), ADR-004 (motion in our own
  CSS), ADR-013 (looks as props, layouts as parts), ADR-014 (site geometry, `--announce`).
- Constrains wave 6: a filter or tab on a server-safe part prefers native inputs and CSS; a
  client part takes strings, not functions; a form follows ContactForm's contract.
