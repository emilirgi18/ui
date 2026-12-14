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

## W3: Logos, people and gallery (T3.1–T3.4)
- **`LogoRow variant="wall"`:** `data-variant` on the root (`row` by default, otherwise unchanged);
  up to 24 logos, two across, three from 640px, four from 768px, six from 1024px, each cell 96px
  tall with no box.
- **Deviation, hairlines:** the plan said `gap-px` over a `bg-line` track. Instead each cell draws the
  line above it and before it (`border-t border-l`, pulled back 1px), and the list clips its outer
  edges. With a track, the empty cells of a short last row (20 logos in six columns) would fill
  with the line colour; with borders they stay blank. The wall's linked cells put their ring 4px
  inside, because the clipped edge would cut an outside ring.
- **`Person.bio`:** a `<p data-slot="person-bio">` under the name and role, outside the person's
  link, so the link's name stays "name role". When any person has a bio, the columns become one
  across, two from 640px and three from 1024px.
- **`Gallery`:** built as ADR-015 point 2 and the W0 spike describe. The tile's link name is
  "{alt} Open larger", with a separate space node before the hidden words, as in SideNav's badge.
- **Deviation from the senior notes, following the spec:** spec §3.11 says opening *and moving*
  fade; the senior notes had only opening and closing. The image is keyed on the photo, so a move
  mounts a new one, and one motion.css rule fades it in (0.18s, at rest under reduced motion
  and `data-motion="off"`).
- **Budget, the owner's decision (2026-12-14):** the Modal, Dialog and focus code took `/site`
  from 39.03 to 49.48 kB, over its 45 kB limit. ADR-015 ruled out `<dialog>` because "React Aria is
  already in the bundle", but that held for the app set, not for `/site`, which had only the
  button and field parts. A native `<dialog>` prototype measured about 40 kB. The owner chose to
  keep React Aria and raise the `/site` limit to 52 kB. New budget lines: Gallery 31.45 of 35 kB,
  ContactForm 24 of 27 kB.
- **Scenes:** five drawn 1600×1200 SVG scenes in `.storybook/public/demo` for the gallery and the
  team portraits; `ChevronLeftIcon` added to the icon set.
- **Checked in Chromium:** the grid, the mosaic (five photos), the wall (18 logos) and the team
  (three bios), each one screen at 1440. At 1440, 1024, 820 and 390: no sideways scroll, nothing
  past an edge or out of its section. In the dialog, opening photo 2 and pressing the right
  arrow showed "3 of 6", and the live region read "3 of 6: Red hills under an evening sun". The
  page scroll was locked. Escape returned focus to tile 3 with its 2px ring.
- 6 tests (`site-people.test.tsx`: the wall, the bio outside the link, tiles as links,
  open/move/wrap/announce, focus back to the last photo's tile, modifier presses left alone).
  `npm run check` green: 270 tests, `/site` 49.48 of 52 kB.

## W4: release prep (T4.1)
- **Server render** (`src/lib/server-render.test.tsx`, a wave 5 block): Pricing with `billing`, both
  FAQ layouts, the wall and a bio, both gallery layouts, ContactDetails, ContactForm (a URL and a
  failed send) and NotFound render without throwing and add no inline style. `javascript:alert(1)`
  goes to every new URL prop (a yearly link, a plan's action, the aside, a logo, a person, a
  photo's `full`, a way's `href` and `link`, the form's `action`, NotFound's links), and none is
  written in a form that runs. The first HTML already has Monthly checked with both prices, each photo
  as a link and no dialog, and a failed send's `aria-invalid`, refilled value and alert.
- **README:** the new variants in the blocks list; a "Prices, photos and contact" section (the
  switch with an example, the gallery, ContactForm with `useActionState`, the newsletter band,
  NotFound). The client list now names `ContactForm` and `Gallery`. One line says that checking what
  arrives, stopping spam and limiting sends are the site server's job.
- **Budgets:** done in W3 (`/site` 52 kB by the owner's decision; Gallery and ContactForm lines).
- **Changeset:** `.changeset/wave-5-site-variants.md`, minor. With wave 4's, it makes 0.4.0 in the
  open Version PR (#7) once `main` has wave 5.
- **`check:full`:** green. 274 tests; Storybook build; axe: 124 stories × 2 themes, 0 violations.
- **Geometry against `main` at `1d503f0`:** both Storybooks built (main's in a detached scratch
  worktree, removed after) and served side by side. Every slot, landmark, heading and control of the
  112 stories both have was measured at 390, 820 and 1440 with animations off: 336 pairs. 333 are
  identical. In the other three (the Pricing story) only 3 of 71 entries differ, by the new
  `plan-price` slot name, with the same rectangles. Every default lays out as on `main`.
- **Ring sweep (Chromium, focus after a real Tab):** all 47 stops in 10 of the new stories draw a
  2px ring (the grid's tiles are the mosaic's, swept there). Orange-700 on light grounds, white on the brand band, 4px inside on the logo wall. The
  dialog's Close, Previous and Next show orange-500 on the near-black ground. A first sweep inside
  hidden iframes reported no rings anywhere, because a frame without page focus never matches
  `:focus-visible`. Recorded so the next sweep runs in the top page.
