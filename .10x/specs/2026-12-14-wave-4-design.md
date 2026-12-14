# Wave 4: site-side variants, part 1 (heroes, header, features, quotes, closing) — design spec

**Date:** 2026-12-14 · **Status:** Approved by the owner 2026-12-14
**Feature slug:** `wave-4` · **Follows:** `2026-12-13-wave-3-design.md` · **Release:** 0.4.0, with
waves 5 and 6

## 1. Purpose

The site side (`@emilirgi/ui/site`) has one of most things: one hero (a full-bleed photo with the
words in a solid box on its calm side), a header that is always solid, FeatureGrid as a grid or a
bento, one Quote, and Closing over a footer in three looks. A second site built with it ends up
with the same first screen and the same close. Wave 4 adds the variants every marketing page
reaches for:
- **Heroes:** words beside a picture, centred words (with or without a product screenshot under
  them), the photo hero with its words centred, a signup field, a video frame.
- **Header:** see-through over the hero photo, an announcement bar, menu links as cards.
- **Feature sections:** an icon list, alternating rows, a band of figures, a centred section head,
  steps joined by a line.
- **Quotes:** a pull quote, a quote with the company's logo, a row of up to three quotes.
- **Closing and footer:** the close on the brand colour, over a photo or beside a form; a call to
  action mid-page; a one-row footer.

Every default stays today's look and nothing is renamed: a site that upgrades and changes nothing
looks the same.

## 2. Decisions from brainstorming (2026-12-14)

"Owner" marks the owner's answers; "proposed" marks defaults for the owner to confirm in review.

| Question | Answer |
|---|---|
| Which site groups | All twelve offered: heroes, closing and footer, feature sections, quotes; header, pricing and FAQ, blog and articles, contact and 404; logos, people and gallery, portfolio and cases, events and jobs, legal and help pages (owner) |
| How to split them | Three waves, each with its own spec, build and checks, released together as one 0.4.0 after wave 6 (owner) |
| What wave 4 holds | The parts every marketing page uses: heroes, header, feature sections, quotes, closing and footer. A video section, a mid-page call to action, a centred section head and joined steps fold into these groups (owner approved the design) |
| The header over the hero photo when scrolling | Turns solid once the hero has scrolled away; solid from the start where the browser can't follow the scroll (owner) |
| How the header turns solid | CSS that follows the scroll (scroll-driven animation), no script (owner approved the recommendation) |
| The brand-colour ground | One colour scope that swaps the colour roles inside it, like `.dark` (owner approved the recommendation) |
| Looks as props or as parts | As ADR-013: a new look is a prop on the part it changes, a new layout is a named part (proposed) |
| What `SignupForm` sends | Nothing itself: it posts to the URL or React action the app passes; the app passes back the success or error line (proposed) |
| Video | Nothing plays until pressed; a muted looping video is allowed only with a pause button; captions are a prop (proposed) |
| Steps | Already side by side from 1024px; the new look is numbers joined by a line (`variant="line"`) (proposed) |
| QuoteRow | Two or three quotes, never a wall; no stars, no rotation (proposed) |
| Where the announcement bar sits | Fixed above the fixed header; both move with it, and the page's offsets grow by its height (proposed) |
| Release path | Each wave merges into `main` and is pushed with the owner's word; the "Version packages" pull request for 0.4.0 stays open and gathers the three waves' changesets; it is merged once, after wave 6 (proposed) |

## 3. Components

| # | Part | Built on | Server-safe |
|---|---|---|---|
| 1 | `SplitHero` | Heading, Text, Grid | yes |
| 2 | `CentredHero` | Heading, Text | yes |
| 3 | `PhotoHero`: `calm="centre"` | today's PhotoHero | yes (as today) |
| 4 | `SignupForm` | TextField (forms), Button | no |
| 5 | `VideoFrame` | `<video>`, Button | no |
| 6 | `SiteHeader`: `over` | today's SiteHeader | no (as today) |
| 7 | `AnnouncementBar` | Text, TextLink, Button | no |
| 8 | `SiteHeader` menu cards (`NavItemMenu.cards`) | today's MenuPanel | no (as today) |
| 9 | `FeatureGrid`: `layout="list"` | today's FeatureGrid | yes (as today) |
| 10 | `FeatureRows` | Heading, Text, Grid | yes |
| 11 | `FigureBand` | Text | yes |
| 12 | `SectionHead`: `align="centre"` | today's SectionHead | yes (as today) |
| 13 | `Steps`: `variant="line"` | today's Steps | yes (as today) |
| 14 | `Quote`: `variant="pull"` | today's Quote | yes (as today) |
| 15 | `Quote`: `logo` | today's Quote | yes (as today) |
| 16 | `QuoteRow` | Quote's parts | yes |
| 17 | `Closing`: `ground="brand"` | today's Closing, the brand scope | yes (as today) |
| 18 | `Closing`: `photo` | today's Closing, Photo | yes (as today) |
| 19 | `Closing`: `aside` | today's Closing | yes (as today) |
| 20 | `ActionBand` | Heading, Text, the brand scope | yes |
| 21 | `SiteFooter`: `variant="minimal"` | today's SiteFooter | yes (as today) |

Every new part lives in `site` and is exported from `@emilirgi/ui/site`.

### 3.1 SplitHero
```tsx
<SplitHero title="Oak boards, cut in Tartu" lead="Every board is cut to order and oiled by hand; ready in five days."
  actions={<ButtonRow>…</ButtonRow>} visual={<Photo src="/workshop.jpg" alt="…" />} side="right" />
```
- The first screen alone, as PhotoHero: the words on six columns, the picture on the other six,
  filling the screen's height under the header. `side` puts the picture right (default) or left.
- `visual` is a slot: a `Photo`, an `AppFrame` with a screenshot, or a `VideoFrame`.
- Under 1024px the words come first and the picture follows; under 640 the picture is a band.

### 3.2 CentredHero
```tsx
<CentredHero title="Invoices that send themselves" lead="Nordhaus sends 1,200 invoices a month without opening a spreadsheet."
  actions={<SignupForm action="/subscribe" />} visual={<AppFrame url="app.nordhaus.example">…</AppFrame>} />
```
- The words centred on eight columns. Without `visual` it is the type-only hero: the title set at
  the largest display size, the words centred in the screen.
- With `visual` (a wide screenshot or photo) it is the product hero: the words at the top, the
  picture under them on ten or twelve columns, running past the first screen's bottom edge as a
  clean cut.

### 3.3 PhotoHero, centred
- `calm="centre"`: the solid box of words centred on the photo. Nothing else changes: under 1024px
  the photo is still a band under the header with the words below it.

### 3.4 SignupForm
```tsx
<SignupForm action={subscribe} buttonLabel="Get the newsletter"
  note="One email a month. Unsubscribe any time." message={state.message} tone={state.ok ? 'success' : 'danger'} />
```
- An email field (forms' `TextField`, `type="email"`, `autoComplete="email"`) and a button in one
  row; stacked under 640px with the button full width.
- `action`: a URL (a plain form post that works before the page's script runs) or a React 19
  action (a function of `FormData`). `method` defaults to `post`; `name` to `email`.
- The label is visible by default ("Email address"); `labelHidden` keeps it for screen readers
  only, for a hero where the button names the field's purpose.
- While a function action runs, the button shows its pending state (`useFormStatus`).
- `message` and `tone` (`success` or `danger`): the app's answer, shown under the row in a live
  region. A `danger` message also marks the field invalid and describes it.
- The package sends and stores nothing. Strings are props.

### 3.5 VideoFrame
```tsx
<VideoFrame src="/tour.mp4" poster="/tour.jpg" title="A tour of the workshop"
  captions={{ src: '/tour.en.vtt', srclang: 'en', label: 'English' }} />
```
- The poster with a play button over its centre ("Play video: {title}"). Pressing it starts the
  video with the browser's own controls. `preload="none"`: nothing loads before the press.
- `loop`: a muted, looping video without sound that plays on its own, with a pause button; it
  rests on its poster under reduced motion and `data-motion="off"`.
- `captions` adds a `<track>`; the docs say a video with speech needs them.
- `ratio` (default `16/9`) keeps the frame's height before the video loads.

### 3.6 SiteHeader over the hero
```tsx
<SiteHeader over brand={…} items={…} action={…} />
<main><PhotoHero … /></main>
```
- From 1024px, at the top of the page, the header is see-through over the PhotoHero's photo: no
  ground, no hairline, its words and button in the dark colour scope (light words). The hero's
  photo gets a dark fade under the header (55% black at its top edge, gone by twice the header's
  height), so the words keep 4.5:1 even on a white photo.
- As the hero leaves the screen the header turns solid (today's ground and hairline), over the
  last 80px before the hero's bottom passes under it. It is CSS: a scroll-driven animation inside
  `@supports (animation-timeline: scroll())`. A browser without it shows the solid header from the
  start.
- Solid whenever a menu panel is open, whatever the scroll.
- Under 1024px nothing changes: the photo is already a band under the solid header.
- `over` is for a page whose first section is a PhotoHero; the docs say so.

### 3.7 AnnouncementBar
```tsx
<AnnouncementBar link={{ label: 'See the dates', href: '/workshops' }} onDismiss={hide}>
  Winter workshops open on 10 January.
</AnnouncementBar>
```
- One short line and an optional link, centred, above the header; 40px tall, one line (clamped;
  the docs ask for under 60 characters).
- Fixed with the header. It sets `--announce` on the page (CSS, from its presence), and the
  header's top, the hero's padding and anchor offsets add it. Without the bar `--announce` is 0
  and nothing moves.
- `onDismiss` adds a close button ("Hide this message"); the app removes the bar and remembers the
  choice. The package stores nothing.
- `tone`: `brand` (default, the brand scope) or `plain` (surface ground, a hairline).

### 3.8 Menu cards
```ts
{ label: 'Shop', href: '/shop', menu: { columns: […], cards: [{ title: 'Gift cards', description: 'Any amount, sent by email.', href: '/gift-cards', icon: <GiftIcon /> }] } }
```
- `NavItemMenu.cards`: links shown as cards in the panel (icon, title, one line), beside or instead
  of the link columns. In the phone sheet they are rows with the line under the title.

### 3.9 FeatureGrid as a list
- `layout="list"`: icon, title and line in two or three columns, no card boxes, hairlines between
  rows on phones.

### 3.10 FeatureRows
```tsx
<FeatureRows items={[{ id: 'cut', title: 'Cut to order', text: '…', visual: <Photo … />, action: <TextLink …/> }, …]} />
```
- Two or three rows of a picture beside words, the picture switching sides each row (`start`:
  `visual` or `text` first). Fits a two-screen Section at 1440×900.
- Under 1024px every row stacks, words first.

### 3.11 FigureBand
```tsx
<FigureBand items={[{ id: 'boards', value: '4,800', label: 'boards cut since 2019' }, …]} />
```
- Three or four figures set large with their labels, on the columns, between hairlines. Two
  columns on phones. The docs say every figure must be real and sourced.

### 3.12 SectionHead centred, Steps joined
- `SectionHead align="centre"`: the heading and intro centred on eight columns; `aside` goes under
  the intro.
- `Steps variant="line"`: the numbers sit on one hairline that joins them across; stacked, the
  line runs down the left beside the numbers.

### 3.13 Quotes
- `Quote variant="pull"`: the quote alone at the largest display size, centred, the name under it;
  a `figure` moves under the name.
- `Quote logo`: the company's logo (an image or SVG with the company's name as its text) beside the
  name, or alone when `photo` is absent.
- `QuoteRow`: two or three quotes as cards in a row (stacked on phones), each with text, name,
  role, and a photo or logo. No stars, no rotation.

### 3.14 Closing
```tsx
<Closing ground="brand" title="Order a board" action={…} brand={…} columns={…} />
<Closing photo={{ src: '/bench.jpg', alt: '…' }} title="Visit the workshop" … />
<Closing aside={<SignupForm action="/subscribe" />} title="Hear about new wood first" … />
```
- `ground="brand"`: the whole closing screen in the brand scope; the footer's links and legal row
  inside it too.
- `photo`: the close over a full-bleed photo in its upper part, its words in a solid box as in
  PhotoHero; the directory under it. Under 1024px the photo is a band above the words.
- `aside`: a form (or anything) beside the close's words from 1024px, under them below.
- The three combine, except `photo` with `ground="brand"` (the brand ground wins; a dev warning).

### 3.15 ActionBand
```tsx
<ActionBand ground="brand" title="Book a workshop seat" line="Saturdays, six people a class." actions={<ButtonRow>…</ButtonRow>} />
```
- A call to action inside a Section: a rounded panel on the columns with a title (level 2 or 3),
  a line and one or two actions; `ground` `surface` (default) or `brand`.

### 3.16 SiteFooter minimal
- `variant="minimal"`: one row with the brand, a few links (`links`) and the copyright; the legal
  row joins it. Stacked on phones.

## 4. Architecture changes
- **Home:** every new part in `site`. `site` may already import every app folder, so SignupForm's
  use of forms' TextField needs no new edge.
- **The brand scope:** a colour scope in `tokens.css` beside `.dark`, the class `ground-brand`,
  built from the brand's two colours: the ground is `action`, text is `action-ink`, and the action
  roles swap (a button on the band is `action-ink` with `action` text; links and the focus ring in
  `action-ink`; lines a mix of the two). A brand that sets its own `action` gets it for free.
- **The header's scroll state:** CSS only (scroll-driven animation in `@supports`), no script; the
  see-through state uses the dark scope.
- **Offsets:** `--announce` (0 by default) joins `--nav` in the header's top, the hero's padding
  and scroll offsets. Every default geometry stays.
- **ADR-014** records the brand scope, the scroll-driven header and the offset variable.
- **Contrast checks:** new pairs, light and dark: ink, muted and the swapped button on the brand
  ground; the see-through header's words on the fade's darkest-over-white value (4.5:1).
- **Server-safe:** SplitHero, CentredHero, FeatureRows, FigureBand, QuoteRow, ActionBand; every
  existing server-safe part stays so with its new props. check-dist's lists grow with them.
- **Inline styles (CSP):** none planned; the server-render test checks every new part.
- **motion.css:** the header's switch (rests on its end state under reduced motion), VideoFrame's
  loop (rests on the poster), the heroes' entrance (today's `hero-text` rise).
- **Strings:** "Email address", "Sign up", "Play video: {title}", "Pause the video", "Play the
  video", "Hide this message" are props.
- **size-limit:** `/site` (45 kB, now 31.5) takes the new parts; new lines for SignupForm and for
  the new server-safe blocks.

## 5. Quality gates
The v1 gates apply to every new part: keyboard tests, axe in light and dark, stories with every
variant in both themes and clean in the sweep, the server-render test. Plus:
- **Unchanged by default:** every existing story keeps its geometry at 390, 820 and 1440 against a
  0.3.0 build; every existing test passes unchanged.
- **The header over the photo:** at 1440, see-through at the top, solid once the hero has passed,
  solid with a panel open; solid from the start where `@supports` fails; unchanged at 820 and 390;
  the words' contrast on a white photo.
- **AnnouncementBar:** the header and hero move down by its height and back when it goes; the
  close button's name; a skip link still the first Tab stop.
- **SignupForm:** a visible or hidden label, the error announced and linked to the field, pending
  state, a URL action posts without script.
- **VideoFrame:** nothing loads before the press; a looping video has a working pause; rests under
  reduced motion; captions track present when given.
- **Brand scope:** every pair at 4.5:1 (3:1 for lines and the ring) in light and dark, with the
  default brand and the README's example brand.
- **Focus rings** on every new control.
- **Release:** a minor changeset; merged into `main` and pushed only with the owner's word; not
  published until wave 6.

## 6. Not in wave 4
- **Wave 5:** pricing and FAQ (a monthly/yearly switch, one plan, FAQ in two columns or beside a
  contact box), contact and 404 (a contact section, a newsletter band, a not-found section), logos,
  people and gallery (a logo wall, people cards with a bio, a gallery whose photo opens larger).
- **Wave 6:** blog and articles (post cards and list, an article header, article body styles),
  legal and help pages (a long page with a sticky "On this page" list, a cookie notice bar),
  portfolio and cases (project cards, a grid filtered by tag, a case-study header with its
  figures), events and jobs (an event list with date tiles, open roles by team).
- **After that:** wave 2's list (DatePicker, DateRangePicker, Calendar, TimeField, FileUpload,
  TagInput, the React Hook Form adapter, Stepper, column resizing, ListView, Tree, DataTable).
- **Not planned:** carousels and marquees, a header that hides while scrolling down, parallax,
  video with sound that plays on its own, star ratings, the package sending or storing form data.

## 7. Risks

| Risk | Mitigation |
|---|---|
| Colour tokens are plain custom properties: a scroll-driven animation switches them at once rather than fading | Spike first: fade the ground and the hairline, switch the words at one point; check in Chromium at 1440 |
| Scroll-driven animations missing in a visitor's browser | Gated by `@supports`; the solid header is the fallback. Support confirmed on MDN in the spike (reported Baseline since Firefox 159, October 2026) |
| White header words over a light photo | The fade's darkest value guarantees 4.5:1 on white; a contrast pair checks it |
| The announcement bar's offset leaves a gap or an overlap | One variable from the bar's presence (`:has`); geometry checked with and without the bar at 390, 820 and 1440 |
| The brand scope fails contrast with a light brand colour | The checker runs the default and the README's example brand; the README says to pick `action-ink` for 4.5:1 |
| Existing sites change on upgrade | Every new behaviour behind a prop; the geometry check against 0.3.0 |
| A video that plays on its own | Only muted, only with a pause button, resting under reduced motion |
| A long gap between building and publishing (0.4.0 after wave 6) | Each wave is merged and pushed with its own checks; the open Version PR shows what 0.4.0 holds |
| The `/site` budget | Measured per batch; new lines keep the client and server-safe parts apart |

## 8. Order of work (Planning sets it)
1. **Spike:** the header's scroll-driven switch, the brand scope's contrast, the announcement
   bar's offset.
2. **Shared parts:** the brand scope and its contrast pairs, SignupForm, VideoFrame.
3. **Heroes:** SplitHero, CentredHero, PhotoHero centred.
4. **Header:** `over`, AnnouncementBar, menu cards.
5. **Features and quotes:** FeatureGrid list, FeatureRows, FigureBand, SectionHead centred, Steps
   joined, Quote pull and logo, QuoteRow.
6. **Closing and footer:** Closing's three props, ActionBand, SiteFooter minimal.
7. **Release prep:** stories, README, size-limit, server render, the changeset; merged and pushed
   with the owner's word, not published.
