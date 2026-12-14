# Wave 5: site-side variants, part 2 (pricing and FAQ, contact and 404, logos, people, gallery) — design spec

**Date:** 2026-12-14 · **Status:** Written; waiting for the owner's review
**Feature slug:** `wave-5` · **Follows:** `2026-12-14-wave-4-design.md` · **Release:** 0.4.0, with
waves 4 and 6

## 1. Purpose

After wave 4 the site side has its first screens, header, feature sections, quotes and closes. The
pages a small company adds next are still missing their pieces: a pricing page with a monthly and
yearly price, a single plan, a FAQ beside a way to ask; a contact page, a newsletter band, a page
for a missing address; a wall of customers' logos, a team with a line about each person, a
gallery whose photos open larger. Wave 5 adds them:
- **Pricing and FAQ:** a monthly and yearly switch in `Pricing`, a one-plan layout, FAQ in two
  columns, FAQ beside a contact box.
- **Contact and 404:** the ways to reach a company, a contact form, a newsletter band, a
  not-found section.
- **Logos, people and gallery:** a logo wall, a bio on each person, a gallery that opens a photo
  larger.

Every default stays today's look and nothing is renamed: a site that upgrades and changes nothing
looks the same.

## 2. Decisions from brainstorming (2026-12-14)

"Owner" marks the owner's answers; "design" marks what the owner approved in the presented design;
"proposed" marks details for the owner to confirm in review.

| Question | Answer |
|---|---|
| What wave 5 holds | Pricing and FAQ, contact and 404, logos, people and gallery, as wave 4's spec §6 set out (owner, 2026-12-14) |
| The monthly and yearly switch | Inside `Pricing`, CSS only: two radio buttons, both prices in the HTML, CSS shows one; Pricing stays server-safe and the switch works before script (owner) |
| What a gallery photo opens | A dialog with the photo large, previous and next buttons, arrow keys and "3 of 12"; without script each photo is a link to the full image; nothing advances on its own (owner) |
| Where a person's bio shows | On the card, under the name and role, always showing (owner) |
| What the contact section holds | The ways to reach the company and a form that posts to the site's URL or server function; the package sends and stores nothing (owner) |
| The newsletter band | `ActionBand` with a `SignupForm` in its actions; no new part (design) |
| The gallery's dialog | Dark in either theme, no captions; the photo's `alt` names it (design) |
| Two pricing switches on one page | Each takes its radio group's name from its block's `id` (design) |
| Spam on the contact form | The site's job (a honeypot, rate limits, checks on the server); the README says so; nothing built in (design) |
| Looks as props or as parts | As ADR-013: a new look is a prop on the part it changes, a new layout is a named part (design) |
| Gallery at the ends | Previous and Next wrap around (the last photo's Next shows the first); the count says where you are, and no button is disabled under the focus (proposed) |
| Where focus goes when the gallery closes | To the tile of the photo last shown, so the visitor continues from there (proposed) |
| Strings into a client part | Plain strings and templates (`"{index} of {total}"`), never functions, so a server page can pass them (proposed) |
| A linked person's bio | Outside the link, so the link's name stays the name and role it is today (proposed) |
| ContactForm after a failed send | Each error under its field; the first field in error takes focus; `defaultValues` refill the fields when a URL action renders the page again (proposed) |
| Release path | As wave 4: merged into `main` and pushed with the owner's word; its changeset joins the open 0.4.0 Version PR; published once, after wave 6 (owner, wave 4) |

## 3. Components

| # | Part | Built on | Server-safe |
|---|---|---|---|
| 1 | `Pricing`: `billing` (monthly and yearly switch) | today's Pricing, native radio inputs | yes (as today) |
| 2 | `Pricing`: one plan | today's Pricing | yes (as today) |
| 3 | `FAQ`: `layout="columns"` | today's FAQ | yes (as today) |
| 4 | `FAQ`: `aside` | today's FAQ | yes (as today) |
| 5 | `ContactDetails` | Text, TextLink | yes |
| 6 | `ContactForm` | forms' TextField and TextArea, Button | no |
| 7 | Newsletter band | `ActionBand` and `SignupForm` | as its parts |
| 8 | `NotFound` | Heading, Text, ButtonLink, RuledList | yes |
| 9 | `LogoRow`: `variant="wall"` | today's LogoRow | yes (as today) |
| 10 | `PeopleRow`: `Person.bio` | today's PeopleRow | yes (as today) |
| 11 | `Gallery` | Photo, React Aria's Modal and Dialog, IconButton | no |

Every new part lives in `site` and is exported from `@emilirgi/ui/site`.

### 3.1 Pricing: the monthly and yearly switch
```tsx
<Pricing id="plans" billing={{ legend: 'Billing period', monthly: 'Monthly', yearly: 'Yearly', note: 'Two months free' }}
  plans={[{ id: 'team', name: 'Team', price: '€12', period: 'per user a month',
    yearly: { price: '€120', period: 'per user a year', href: '/signup?plan=team&period=year' },
    features: […], action: { label: 'Start with Team', href: '/signup?plan=team' } }]} />
```
- `billing` turns the switch on; `id` is then required (the type says so) and names the radio
  group, so two Pricing blocks on one page don't share a switch.
- A `<fieldset>` above the plans: the legend for screen readers only ("Billing period" by default),
  two native radio inputs with visible labels in SegmentedControl's look. `note` sits inside the
  Yearly label as a small tag, so it is read with it. `billing.defaultPeriod` picks the period
  checked on load (`monthly` by default).
- Each plan takes an optional `yearly: { price, period?, href? }`. Both prices are in the HTML,
  each marked with `data-period`; a site.css rule using `:has(:checked)` hides the other one with
  `display: none`, which also takes it out of the accessibility tree. With `href`, the plan's button
  goes there under Yearly. A plan without `yearly` shows the same price under both.
- No state, no handlers: the part stays server-safe, and the switch works before the page's
  script runs. The choice isn't stored.
- Without the switch, Pricing renders exactly as today.

### 3.2 Pricing: one plan
- With one plan (`plans.length === 1`): one card across the wrap. From 1024px, the name,
  description, price and button take five columns on the left; the features take six on the right,
  in two columns. Below 1024px it stacks as today's cards do. The highlight label shows if given.
- The doc's "Two to four plans" becomes "One to four".

### 3.3 FAQ: two columns
- `layout="columns"`: each question sits above its answer, and the items run two across from
  1024px, row by row in the DOM's order, each ruled at the top. Below 1024px one column.
- `layout="rows"` (default) is today's: the question beside its answer.

### 3.4 FAQ: beside a contact box
```tsx
<FAQ items={…} aside={<div className={cardClasses('outline')}>…<ButtonLink href="/contact">Write to us</ButtonLink></div>} />
```
- `aside` is a slot. From 1024px the questions take eight columns and the aside three (from
  column 10), and the aside stays in view while the questions scroll: sticky below the header
  (`--nav`, `--announce`). Below 1024px it follows the questions.
- With an aside, `rows` keeps the question beside its answer inside the eight columns (three and
  five); `columns` runs two across inside them.

### 3.5 ContactDetails
```tsx
<ContactDetails ways={[
  { id: 'email', label: 'Email', value: 'hello@nordhaus.example', href: 'mailto:hello@nordhaus.example' },
  { id: 'visit', label: 'Visit', value: 'Telliskivi, Tallinn', link: { label: 'Get directions', href: '…', external: true } },
]} hours={<Hours week={…} timeZone="Europe/Tallinn" />} />
```
- A `<dl>`: each way's label (`dt`) and value (`dd`). With `href` the value is a link (`mailto:`,
  `tel:`, `https:`); `link` adds a separate link after it ("Get directions"); `external` opens a new
  tab with `rel="noopener noreferrer"`.
- `hours` is a slot under the list, for today's `Hours`.
- One column, ruled by hairlines; it sits beside ContactForm in a Grid (five and six columns) in
  the story and the README.

### 3.6 ContactForm
```tsx
<ContactForm action={sendMessage} message={state.message} tone={state.ok ? 'success' : 'danger'}
  errors={state.errors} defaultValues={state.values} note="We answer within two working days." />
```
- Three fields with visible labels: name (`autoComplete="name"`), email (`type="email"`,
  `autoComplete="email"`) and message (TextArea, six rows), all required. Name and email side by
  side from 640px, the message under them; the button under the fields, full width on a phone.
- `children` go between the message and the button: a company field, a consent checkbox.
- `action`: a URL (a plain post that works before script) or a React action; `method` defaults to
  `post`. The form data's names are `name`, `email` and `message`.
- `errors` (`{ name?, email?, message? }`): each error under its field, the field marked invalid and
  described by it; after a send, the first field in error takes focus. `defaultValues` refill the
  fields.
- `message` and `tone`: the site's answer for the whole form, under the button, in a live region.
  While a function action runs, the button shows its pending state (`useFormStatus`).
- Labels, the button ("Send message") and the note are props. The package sends and stores
  nothing.

### 3.7 Newsletter band
- No new part: `ActionBand` (either ground) with a `SignupForm` in `actions`, as a story and a
  README example. If ActionBand's actions column needs a change to hold a form, it is a class
  change that keeps today's geometry (checked against `main`).

### 3.8 NotFound
```tsx
<NotFound title="We can't find that page" lead="It may have moved, or the link may be old."
  actions={<ButtonLink href="/">Go to the home page</ButtonLink>}
  links={[{ label: 'Pricing', href: '/pricing' }, { label: 'Contact', href: '/contact' }]} search={<form …>…</form>} />
```
- One screen under the header, like a hero. From 1024px: the code ("404" by default, display size,
  `aria-hidden`; the title says it), the title as `h1`, the lead, the actions and the optional
  `search` slot on seven columns; `linksLabel` ("Pages people look for") and the links as a ruled
  list on four columns from column 9. Stacked below 1024px.
- The page must still answer with the 404 status itself (Next.js's `not-found.tsx` does); the README
  says so.

### 3.9 LogoRow: the wall
- `variant="wall"`: up to 24 logos without boxed cells, split by hairlines: six across from 1024px,
  four from 768px, three from 640px, two below. Each cell is as tall as today's; logos keep their own
  colours. Linked cells as today.
- `variant="row"` (default) is today's, up to eight.

### 3.10 PeopleRow: a bio
- `Person.bio`: two or three lines under the name and role, always showing.
- When any person in the row has a bio, the row runs three across from 1024px, two from 640px and
  one below, so the text has room. Without bios, today's four, three and two.
- A linked person: the link covers the portrait, name and role as today; the bio sits outside it.

### 3.11 Gallery
```tsx
<Gallery layout="mosaic" photos={[{ id: 'kiln', src: '/g/kiln-800.jpg', full: '/g/kiln-2000.jpg', alt: 'The kiln at night', width: 800, height: 600 }, …]} />
```
- `photos`: Photo's props plus `full`, the large image's address. `layout`: `grid` (default; three
  across from 1024px, two below, 4:3) or `mosaic` (four columns from 1024px, the first photo two
  by two; two across below, the first photo across both).
- Each tile is a real link to `full`, named by the photo's `alt` plus a hidden "Open larger"; the
  photo zooms slightly on hover (today's motion rule). Without script it opens the image itself.
- With script, a plain press opens the dialog at that photo; a press with Ctrl, Cmd, Shift or the
  middle button stays a link (a new tab).
- The dialog: React Aria's Modal, full screen, in the dark scope on a near-black ground. The photo
  as large as the screen allows (`object-contain`), loaded only when shown; "3 of 12"; Previous,
  Next and Close as IconButtons, 44px. The arrow keys move; Previous and Next wrap round. Moving
  announces the position and the photo's `alt` (a polite live region). Escape or Close closes it,
  and focus returns to the tile of the photo last shown. The page doesn't scroll behind it.
- No captions, no swipe, nothing advances on its own. Opening and moving fade under the motion
  layer and rest under reduced motion.
- Strings ("Open larger", "Previous photo", "Next photo", "Close", "{index} of {total}") are props,
  plain strings and templates only.

## 4. Architecture changes
- **Home:** every new part in `site`. ContactForm uses forms' TextField and TextArea, and Gallery
  uses React Aria directly, as SiteHeader does: no new edge.
- **The price switch:** native radios and one site.css rule set (`:has(:checked)` with
  `data-period`); no script. The fallback, where `:has` is missing, shows both prices with their
  periods.
- **Gallery's dialog:** React Aria's ModalOverlay, Modal and Dialog with its own full-screen
  layout, not overlays' `Dialog` (a titled card at most 720px wide). The tiles render on the server
  as links (Gallery is a client part that renders its grid during server rendering), so they work
  before hydration.
- **ADR-015** records the CSS switch, the gallery's link-first dialog, and ContactForm's answer
  and error contract.
- **Tokens and contrast:** no new tokens. The gallery's dialog uses the dark scope's pairs; axe
  checks it in both themes.
- **Server-safe:** ContactDetails and NotFound are new server-safe parts; Pricing, FAQ, LogoRow and
  PeopleRow stay server-safe with their new props. ContactForm and Gallery are client parts.
  check-dist's lists grow with them.
- **Inline styles (CSP):** none planned; the mosaic and the switch are classes. The server-render
  test checks every new part.
- **motion.css:** the gallery's open, move and close fades, resting under reduced motion and
  `data-motion="off"`; tiles use the existing photo hover.
- **Strings:** "Billing period", "Monthly", "Yearly", "Your name", "Email address", "Message",
  "Send message", "Pages people look for", "Open larger", "Previous photo", "Next photo", "Close",
  "{index} of {total}" are props.
- **size-limit:** `/site` (45 kB, now 37.43) takes the new parts, measured after each batch; new
  lines for ContactForm and Gallery. If wave 6 needs more room, raising `/site` comes back as a
  decision for the owner.

## 5. Quality gates
The v1 gates apply to every new part: keyboard tests, axe in light and dark, stories with every
variant in both themes and clean in the sweep, the server-render test. Plus:
- **Unchanged by default:** every existing story keeps its geometry at 390, 820 and 1440 against a
  build of `main` at `1d503f0`; every existing test passes unchanged.
- **The price switch:** the server's HTML holds both prices; one shows, and only it is in the
  accessibility tree; Tab reaches the group and the arrow keys switch; it works with script off
  (Chromium, from the server-rendered HTML); two blocks on one page switch apart; buttons follow
  the period when `yearly.href` is set.
- **One plan and FAQ:** measured at 1440, 1024, 820 and 390; the aside stays below the header with
  and without the announcement bar.
- **ContactForm:** visible labels and autocomplete; each error under its field, linked and
  announced; the first field in error focused; pending state; a URL action posts without script;
  `defaultValues` refill.
- **NotFound:** one `h1`; one screen at the four sizes.
- **Gallery:** without script every tile is a link to its image; the full image loads only when
  shown; focus moves in and stays in; Escape closes; focus returns to the last shown tile; the arrow
  keys and buttons wrap round; the position is announced; modifier presses open a tab; nothing moves
  under reduced motion.
- **The logo wall and bios:** 24 logos and a row of bios at the four sizes, hairlines on the
  columns.
- **Focus rings** on every new control.
- **Release:** a minor changeset; merged into `main` and pushed only with the owner's word; not
  published until wave 6.

## 6. Not in wave 5
- **Wave 6:** blog and articles (post cards and list, an article header, article body styles),
  legal and help pages (a long page with a sticky "On this page" list, a cookie notice bar),
  portfolio and cases (project cards, a grid filtered by tag, a case-study header with its
  figures), events and jobs (an event list with date tiles, open roles by team).
- **After that:** wave 2's list (DatePicker, DateRangePicker, Calendar, TimeField, FileUpload,
  TagInput, the React Hook Form adapter, Stepper, column resizing, ListView, Tree, DataTable).
- **Not planned:** carousels, swipe and slideshows; captions under photos; a FAQ that folds (FAQ
  keeps every answer showing; `Disclosure` is there for folding); FAQ structured data (an inline
  script); spam protection inside ContactForm; the package sending or storing form data or setting
  an HTTP status.

## 7. Risks

| Risk | Mitigation |
|---|---|
| `:has()` missing in an old browser: both prices show | Baseline since December 2023; the fallback still reads right (each price with its period) |
| Radio groups clash between two Pricing blocks | The group's name comes from the required `id`; tested with two blocks |
| The CSS switch fights React's hydration | Pricing renders no handlers and no state; `defaultChecked` only; checked in the spike |
| Focus lost when the gallery closes after moving | Focus returns to the last shown tile by its ref; the spike checks it with React Aria's focus restore |
| Heavy images | Tiles use `sizes`; the full image loads only when shown |
| A function prop from a server page into Gallery | Strings and templates only; the types allow nothing else |
| Spam through ContactForm | The site's job; the README points to a honeypot and checks on the server |
| Existing sites change on upgrade | Every new behaviour behind a prop or a new part; the geometry check against `main` |
| The `/site` budget (37.43 of 45 kB) | New lines for the two client parts; measured per batch; raising it is the owner's decision |

## 8. Order of work (Planning sets it)
1. **Spike:** the CSS switch (keyboard, `:has`, hydration, two blocks), the gallery's dialog
   (link-first, focus return to the last shown tile, the arrow keys).
2. **Pricing and FAQ:** the switch, one plan, FAQ columns and aside.
3. **Contact and 404:** ContactDetails, ContactForm, NotFound, the newsletter band.
4. **Logos, people and gallery:** the logo wall, bios, Gallery.
5. **Release prep:** stories, README, size-limit, server render, the changeset; merged and pushed
   with the owner's word, not published.
