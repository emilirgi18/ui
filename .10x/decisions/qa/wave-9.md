# QA: wave-9

**Date:** 2026-12-21 · **Verdict:** Pass, after the review fixes in `b08ca99` (report:
`reviews/2026-12-21-wave-9-qa-report.md`)

## Strategy
Risk first. Wave 9's parts take orders: a wrong post puts the wrong product in a cart. The spec's
headline promise is that the forms work before the page's script runs. So the weight went on:
- what each form posts, with no script, with the script held back, and after it;
- what a visitor sees and keeps across hydration;
- keyboard and touch;
- the narrowest screens with large text;
- that existing parts are unchanged (geometry against `main`, older tests untouched).

- **A hydration harness** (scratch, `w9/hyd/`): the parts rendered on a server with
  `renderToString`, posting to a recorder. The page's script is either left out (no script) or held
  back 3–4 s, and the client hydrates with `hydrateRoot`. It runs in Chromium 149 (Playwright) and
  Firefox (BiDi, no script).
- **Behaviour, in jsdom:** 12 new tests (646 in all). `before-script.test.tsx` changes server HTML
  the way a visitor would, then hydrates. Its four behaviour tests fail on the old components, and
  two guards check that nothing moves when the visitor did nothing. The other new tests cover
  `fill`, the cart's names with `$`, focus on an empty state without a heading, the swatch guard and
  the empty cart's link on the server.
- **Sweeps:**
  - `npm run a11y`: 188 stories × light and dark.
  - The 18 wave 9 stories in Chromium (90 views) and Firefox (54 views).
  - 320px with 200% text for the 18 (the project's bar has been 390).
  - Geometry at 100% and 200% text, against `main` (`c917486`) for existing stories and against this
    branch before the fixes for all stories.

## Results
- **No script (Chromium):**
  - ProductHeader posts `product`, the options, `quantity` and `formFields`, with no `variant`.
  - In the cart, Enter in a quantity posts `intent=update` and no `remove`; Remove posts
    `remove=<id>`; "Update cart" posts `intent=update`.
  - A required RatingInput blocks an empty post, then posts `rating=4`.
  - The steppers are `type="button"`.
- **No script (Firefox):**
  - Enter in a cart quantity and in the product's quantity post the same as in Chromium.
  - Remove posts on click and on a mouse press.
  - Firefox's automation (BiDi) couldn't drive Enter or Space on any button, a bare HTML form's
    included, so key activation of buttons was checked in Chromium only.
- **Script held back (Chromium), before the fixes:**
  - A visitor chose Ink and typed 2. Hydration put Sage and 1 back, and the post was Sage 300 ml,
    quantity 1.
  - The cart lost a typed 5, and the review form a star.
  - ContactForm and SignupForm (released in 0.4.0) lose typed text the same way (see below).
- **After the fixes:**
  - The product keeps Ink, moves the size to 450 ml with the status line, keeps quantity 2 and posts
    `mug-ink-450` with quantity 2.
  - The cart keeps 5 and posts it.
  - The review form keeps its star.
  - With no script, the choice, the lit stars and the focus ring follow the native radios.
  - With the script, pointing at a star still previews it.
- **320px with 200% text, before the fixes:**
  - The cart's stepper was cut off (only − showed) and the name ran under the total.
  - Stars ran past product cards.
  - The story's cart links ran off the screen.
- **After:** nothing past the edge. At 100% text every view is identical to before the fixes. At
  200%, 9 views changed, all intended (wrapping stars, the narrow cart line, the cart photo staying
  96px).
- The React-action cart (Storybook, Chromium, 390) behaves as in batch 4:
  - one post per pause, answered in about 1.1 s;
  - "Removing…" with focus kept, then focus on the next line;
  - Enter posts at once.

## Quality gates
- `npm run check` green: 646 tests; check-dist 85 client and 103 server-safe modules.
- Sizes: `/site` 97.2 of 100 kB, ProductHeader 46.56 of 49, Cart with OrderSummary 34.28 of 37,
  RatingInput 24.56 of 27, server-safe shop and place parts 12.59 of 15.
- a11y 188 × 2, 0 violations.
- Chromium 90 and Firefox 54 views clean (the test server's favicon 404 only).
- Geometry: existing stories identical to `main` at 100% and 200%.

## Bugs
| # | Where | Bug | State |
|---|---|---|---|
| 1 | ProductHeader, Cart, RatingInput | Choices and quantities made before the script were replaced when it arrived (posted the wrong variant and quantity) | Fixed: read the form once on mount; tests fail on the old code |
| 2 | ProductHeader options, RatingInput | With no script, the old choice still looked chosen and focus had no ring | Fixed: native `:checked` and `:focus-visible` until the script runs |
| 3 | Labels (Cart, Locations, Rating, ProductHeader, inspector) | `$&` and `$$` in the app's text were read as patterns ("Remove Mug {name} saucer") | Fixed: `fill`, one pass |
| 4 | Cart at 320px, 200% text | Stepper cut off, name under the total | Fixed: px photo column; a line under 16rem stacks |
| 5 | Rating in a narrow card | Stars ran past the card | Fixed: the row wraps |
| 6 | Cart | After the last Remove with an app's `empty` that has no heading, focus was lost | Fixed: the empty state takes focus |
| 7 | Shop story | Cart links ran off a 320px screen | Fixed in the story |
| 8 | Swatches | `url(` colours fetch from other sites in Chromium | Fixed (security review, finding 1) |
| — | Batches W1–W4 | Found and fixed while building: see each batch's deviations in `decisions/sde/wave-9.md` | Fixed |

## Known, not fixed
- **ContactForm and SignupForm** (and any React Aria text field rendered on the server) lose text
  typed before the script runs. Same cause as bug 1, in `src/forms`' fields; released in 0.4.0.
  Out of this wave's scope, proposed as its own fix.
- With a function action, posting before the script needs a URL or a server function (React's rule;
  README).
- Removing a second line before the first's answer arrives shows "Remove" again on it while its post
  runs; a second press posts it twice. The app's server treats a missing line as removed.
- At 200% text, a cart line on a small phone shows the total under the unit price, in its own row.

## Not covered
- Safari and iOS, and real touch devices: BeforeAfter was trialled with Chromium's touch emulation
  and Firefox BiDi.
- Screen readers (VoiceOver, NVDA, TalkBack), e.g. hearing "Size changed to 450 ml" or the hydration
  moment.
- Firefox key activation of buttons (automation limit).
- Right-to-left, axe in Firefox, and a real shop backend.
