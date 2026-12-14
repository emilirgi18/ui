# SDE: wave-5

**Date:** 2026-12-14 · **Branch:** `wave-5` · **Spec:** `specs/2026-12-14-wave-5-design.md` · **ADR:** ADR-015

## W0: spikes (T0.1, T0.2)
- **The price switch through hydration (jsdom, React 19.2):** server-rendered radios with
  `defaultChecked`; a visitor's change before `hydrateRoot` stays changed, with no recoverable
  error, and later presses work. React 19 leaves an uncontrolled input's checked state alone when it
  hydrates and replays the change. ADR-015's plan holds: `defaultChecked`, no state.
- **The gallery's focus (Chromium, Storybook at 1440×900):** React Aria 1.23's `ModalOverlay`
  takes `restoreFocus` as a function (`({ modality, defaultTarget }) => element`), so the dialog
  returns focus to `tiles[shownIndex]` itself: no effect after the overlay unmounts, no fight with
  its restore. Opened on tile 2, moved twice, Escape: focus on tile 4 with its ring. Opened on tile
  1, Previous wrapped to "6 of 6", Next twice to "2 of 6", Close: focus on tile 2. Focus contain is
  off while the overlay fades out (React Aria's Overlay: `contain && !isExiting`).
- **Arrow keys:** React Aria's `Dialog` takes no `onKeyDown`; a plain wrapper inside the Modal
  catches the keys bubbling from the dialog and its buttons.
- **Modifier presses:** Ctrl, Cmd, Shift or Alt with a press leave the click alone and the browser
  follows the link (checked: it navigated to the image).
- **Mosaic rows:** the first photo two by two and four small ones fill two rows; five or nine
  photos fill the mosaic's rows (the docs say so; the story uses five).

## W1: Pricing and FAQ (T1.1–T1.4)
- **`Pricing billing`:** `id` is required with `billing` (a union type); the switch is a `fieldset`
  with a screen-reader legend and two native radios (`${id}-billing`) in SegmentedControl's look
  (`has-checked`, `has-focus-visible` for the ring). A plan with `yearly` renders both prices, and
  with `yearly.href` both buttons, marked `data-period`; without `yearly`, one price, no marker.
  Without `billing`, today's markup plus a `data-slot="plan-price"` on the price line.
- **Deviation, CSS:** the period rule sits outside site.css's layers. In `@layer components` the
  price's `flex` utility (a later layer) beat `display: none` and both prices showed; unlayered, it
  wins over any display utility (found in Chromium).
- **Bug fixed:** the Yearly choice and its tag read as "YearlyTwo months free"; a space between them
  (as SideNav's badge in wave 3).
- **One plan:** `data-plans="1"`; from 1024px a 12-column card, head on 5, the features on 6 from
  column 7 in two columns spanning both rows, the button under the head; below 1024 the order is
  today's (head, features, button) in the DOM and on screen.
- **`FAQ layout="columns"` and `aside`:** columns stack each question over its answer, two across
  from 1024px, rows in DOM order; the aside is a `div` (not `<aside>`: a complementary landmark
  inside the section's region fails axe's best practice), sticky at `--nav` + `--announce` +
  1.5rem. With an aside, rows run on 8 columns (3 and 5). The default markup is today's, with
  `data-layout` added and `--announce` in the anchors' scroll margin (0 without the bar).
- **Checked in Chromium (Storybook):** the switch by keyboard (Tab, then the arrow: Yearly
  checked, the prices and Team's button follow, a 2px ring on the label); the aside sticks at 96px
  after a 700px scroll; the four new stories at 1440, 1024, 820 and 390: no sideways scroll,
  nothing past the edges or out of its section.
- 8 tests (`site-pricing.test.tsx`); `npm run check` green: 258 tests, `/site` 38.22 kB.

## W2: Contact and 404 (T2.1–T2.4)
- **`ContactDetails`:** a `<dl>` ruled by hairlines, label beside value from 640px (8rem column);
  values link through `TextLink`; `link` adds an arrow link, `external` with `target` and `rel`
  and the "opens in a new tab" words; `hours` under the list. Server-safe.
- **`ContactForm`:** forms' `TextField` and `TextArea` (visible labels, `isRequired`,
  `autoComplete`, `defaultValue`, `isInvalid` and `errorMessage` from `errors`); a child
  `SendButton` reads `useFormStatus`; an effect on `errors` focuses the first
  `[aria-invalid="true"]` input; the site's message under the button, `role="alert"` for a danger
  answer, `role="status"` otherwise, `sr-only` when empty. Labels as a `labels` object.
- **Finding (no code needed):** React 19 resets a form after its action runs; React Aria 1.23
  resets each field to its *current* `defaultValue` (`useFormReset` reads the latest prop), so a
  failed send keeps what the visitor typed when the site passes `defaultValues` back. A remount key
  I first added made no difference (the test passed without it) and was removed; the test with
  `useActionState` pins the behaviour.
- **`NotFound`:** `section.hero` with `data-hero="not-found"`; the code `aria-hidden`; the links
  in a `nav` named by its visible label (`aria-labelledby`), each row 48px tall. Server-safe.
- **Newsletter band:** ActionBand with a SignupForm in `actions`, on both grounds, needed no change.
- **Tooling note:** Storybook's dev server didn't generate Tailwind classes for files created after
  it started (ContactDetails' `sm:grid-cols-[8rem_…]`); touching `.storybook/preview.css` made it
  rescan. Built output (`build-storybook`, `npm run build`) is unaffected.
- **Story data:** two `.example` email addresses instead of a phone number (no number format at
  all, real or not).
- **Checked in Chromium:** the four stories at 1440, 1024, 820 and 390: one screen at 1440, no
  sideways scroll, nothing past an edge or out of its section; the failed-send form shows the error
  under the email field, the values kept, the alert under the button.
- 6 tests (`site-contact.test.tsx`); `npm run check` green: 264 tests, `/site` 39.03 kB.
