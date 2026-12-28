# @emilirgi/ui

Accessible React components on [React Aria](https://react-spectrum.adobe.com/react-aria/), styled with
Tailwind CSS v4 tokens. Forms, dialogs and menus, navigation, feedback, data display, and page sections
for marketing and portfolio sites. Any brand, light and dark.

- **Accessible by default.** React Aria handles keyboard, focus and screen readers. Every story is
  checked with axe in light and dark mode, in a real browser.
- **One set of role colours.** Components use roles like `ink`, `surface` and `action`, never palette
  colours. A brand changes a few CSS variables, and a contrast checker comes with the package.
- **Works in Server Components.** Interactive components carry `"use client"`. The layout and type
  components don't, so they render on the server.
- **Motion you can switch off.** All movement lives in one stylesheet. It respects reduced motion and
  has one off switch.

## Install

```bash
npm install @emilirgi/ui
```

It needs React 19 and Tailwind CSS 4.1 or newer. In the stylesheet where you import Tailwind (in
Next.js, `app/globals.css`):

```css
@import 'tailwindcss';
@import '@emilirgi/ui/styles.css';
@source '../node_modules/@emilirgi/ui/dist'; /* relative to this file */
```

Tailwind does not scan `node_modules` by itself. Without the `@source` line the components render
unstyled.

The page sections and `Prose`, from `@emilirgi/ui/site`, need one more stylesheet after the others.
Without it they render unstyled too:

```css
@import '@emilirgi/ui/site.css';
```

Interactive parts run in the browser. A part given a function (here the dialog's contents) has to be
used from a Client Component: in Next.js, a file that starts with `'use client'`.

```tsx
'use client'
import { Button, Dialog, DialogTrigger, Stack, TextField } from '@emilirgi/ui'

export default function Page() {
  return (
    <DialogTrigger>
      <Button>Invite someone</Button>
      <Dialog title="Invite someone">
        {({ close }) => (
          <Stack
            as="form"
            gap={4}
            onSubmit={(event) => {
              event.preventDefault() // stay on the page: send the invite here, then close
              close()
            }}
          >
            <TextField label="Email" type="email" isRequired />
            <Button type="submit">Send the invite</Button>
          </Stack>
        )}
      </Dialog>
    </DialogTrigger>
  )
}
```

`Stack` spaces the form's fields. Without `preventDefault` the browser sends the form itself and
reloads the page.

## With a coding agent

The package carries a skill for coding agents in `skill/`. `SKILL.md` says what the types can't:
which part fits a need, what renders on the server, the landmarks and headings the parts already
bring, and what to check again on the server. `parts.md` lists every part and function with its
first line, written from the published types, so it matches the version you have installed.

For Claude Code, link the folder into your project's skills, so it follows the package on every
upgrade:

```bash
mkdir -p .claude/skills && ln -s ../../node_modules/@emilirgi/ui/skill .claude/skills/emilirgi-ui
```

Where a link doesn't suit you, copy the folder instead, and copy it again after an upgrade. Another
agent can read the same page: point your `AGENTS.md` at `node_modules/@emilirgi/ui/skill/SKILL.md`.

## What is in it

| Group        | Components                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Foundations  | `Wrap`, `Grid`, `Col`, `Stack`, `Heading`, `Text`, `Label`, `VisuallyHidden`, `Button`, `ButtonLink`, `IconButton`, `ButtonRow`, `TextLink`, `Photo`, `IconTile`, `Mark`, `ArrowIcon`, `Disclosure`, `DisclosureGroup`, `SkipLink`, `Kbd`, `ToggleButton`, `Toolbar`, `ToolbarGroup`, `ToolbarSeparator`, `ToolbarAction`                                                                                                                                                       |
| Forms        | `TextField`, `TextArea`, `SearchField`, `Select`, `SelectItem`, `SelectSection`, `Checkbox`, `CheckboxGroup`, `RadioGroup`, `Radio`, `Switch`, `ComboBox`, `ComboBoxItem`, `ComboBoxSection`, `NumberField`, `Slider`, `RangeSlider`, `SegmentedControl`, `SettingsSection`, `SaveBar`, `FileUpload`, `TagInput`, `ColorField`, `DateField`, `TimeField`, `DatePicker`, `DateRangePicker`, `Calendar`, `RangeCalendar`, `TimeSlots`, `PasswordField`, `OneTimeCode`, `Honeypot` |
| Overlays     | `Dialog`, `Drawer`, `DialogTrigger`, `Popover`, `PopoverTrigger`, `Tooltip`, `TooltipTrigger`, `DropdownMenu`, `MenuItem`, `MenuSection`, `MenuSeparator`, `MenuTrigger`, `SubmenuTrigger`, `CommandPalette`, `CommandPaletteTrigger`, `Sheet`, `SheetTrigger`, `HoverCard`, `HoverCardTrigger`                                                                                                                                                                                 |
| Navigation   | `AppShell`, `AppHeader`, `SideNav`, `NavMenu`, `NavMenuGroup`, `Tabs`, `TabList`, `Tab`, `TabPanel`, `Breadcrumbs`, `Breadcrumb`, `Pagination`, `BottomNav`, `PageHeader`, `InspectorButton`, `Wizard`, `WizardStepList`, `WizardStep`, `WizardPanels`, `WizardPanel`, `WizardButtons`, `ProgressList`, `ProgressListItem`                                                                                                                                                      |
| Feedback     | `Alert`, `ToastRegion` with `toast()`, `Spinner`, `Skeleton`, `SkeletonText`, `ProgressBar`, `EmptyState`, `Meter`                                                                                                                                                                                                                                                                                                                                                              |
| Data display | `Badge`, `Avatar`, `AvatarGroup`, `Card`, `CardHeader`, `CardFooter`, `LinkCard`, `StatCard`, `ProfileCard`, `SettingsCard`, `ListCard`, `Table`, `TableHeader`, `Column`, `TableBody`, `Row`, `RowToggle`, `Cell`, `TruncatedCell`, `DescriptionList`, `Stat`, `TagGroup`, `Tag`, `TableFooter`, `ListView`, `ListViewItem`, `Tree`, `TreeItem`, `DataTable`                                                                                                                   |
| Account      | `AuthLayout`, `SignInForm`, `SignUpForm`, `ForgotPasswordForm`, `ResetPasswordForm`, `VerifyCodeForm`, `OnboardingChecklist`, `PasswordChangeForm`, `SessionList`, `RecoveryCodes`, `AvatarField`, `ConfirmDelete`, `PlanCard`, `PlanPicker`, `UsageMeters`, `PaymentMethod`, `InvoiceList`, `MemberList`, `InviteForm`, `InviteList`                                                                                                                                           |
| Helpers      | `cn`, `composeClass`, `focusRing`, `buttonVariants`, `buttonProps`, `RouterProvider`, `reorderItems`, `moveTreeItems`, `checkFiles`, `acceptsFile`, `formatFileSize`, `normalizeHex`, `ruleMet`, `unmetRules`, `rulesMinLength`, `cleanCode`, `escapePattern`                                                                                                                                                                                                                   |

### Page sections: `@emilirgi/ui/site`

`Section`, `SectionGroup`, `SectionFill`, `SectionHead` (on the left edge or `align="centre"`),
`RuledList`, `RuledRow`, `TimelineList`, `SiteHeader` (`centre` or `split`; a word with a `menu`
opens a panel of links and `cards`; `end` holds a `CartLink` or a `SearchTrigger`, and `menuEnd`
the end of the phone menu), `AnnouncementBar`, `MediaCard`,
`SiteFooter` (`columns`, `dark`, `visit` or `minimal`), `Closing` (the close above a `SiteFooter`)
and `NotFound` (a missing page). Each section is one or two screens tall, and all of them share the
same left and right edges. They need one more stylesheet, after the others:

```css
@import '@emilirgi/ui/site.css';
```

`Section`, `PageTop` and the heroes keep clear of the fixed `SiteHeader` themselves. A page that
starts with another part (`DocsLayout`, `HelpHome`, `ProductHeader`) gives its first block the
`below-header` class, the header's height (and an `AnnouncementBar`'s) plus the gap a hero keeps.

Blocks go inside a `Section`, under its `SectionHead`; they bring no `<section>` and no h2, so their
own headings start at h3 (cards straight under the page's h1 take `titleLevel={2}`): `FeatureGrid`
(`grid`, `bento` or `list`), `FeatureRows`, `FigureBand`, `LogoRow` (a `row` of boxes, or a `wall`
of up to 24 split by hairlines; a company without a logo file shows its name), `Steps` (`numbers` or
`line`), `Pricing`, `ComparisonTable`, `Quote` (`default` or `pull`, with a portrait or a `logo`),
`QuoteRow` (two or three quotes), `PeopleRow` (each person with an optional `bio`; without a `photo`,
their initials: a circle beside the name when nobody has one, a 4:5 tile in the photo's place when
only some do), `PhotoPair`,
`PhotoBand` (edge to edge), `Gallery`, `AppFrame` (a `browser` or a `phone`), `VideoFrame`,
`ActionBand`, `FAQ` (every answer showing, in `rows` or `columns`, with an optional `aside` beside
them), `ContactDetails`, `ContactForm`, `Hours`, `Booking` and `EventCalendar` (see "Dates and
booking"), and the shop and place parts (see "Shop and places"). All render in a Server Component
except `Hours` and `Locations`, which work out "Open now" in the venue's time zone once the page
runs, so a cached page is never wrong, and `VideoFrame`, `SignupForm`, `ContactForm`, `Gallery`,
`Booking`, `EventCalendar`, `ProductHeader`, `Cart`, `RatingInput`, `ScrollRow` and `BeforeAfter`,
which run in the browser. The docs, help, update and settings parts are in "Docs, help and updates"
and "Theme, languages and cookies".

A page without a hero starts with `PageTop`: it clears the fixed header with the hero's top room,
draws a breadcrumb `trail` (the last item, this page, unlinked) and then its `children`. A hero
clears the header itself.

```tsx
<PageTop
  trail={[{ label: 'Home', href: '/' }, { label: 'Pricing', href: '/pricing' }, { label: 'Calculator' }]}
>
  <Heading level={1}>What Fernlow costs your studio</Heading>
</PageTop>
```

### The first screen and the last

A page opens with one hero, which fills the first screen alone:

- `PhotoHero`: a photograph across the screen, the words in a solid box on its calm side (`calm`
  `left`, `right` or `centre`).
- `SplitHero`: the words beside a photograph, a product screen in an `AppFrame` or a `VideoFrame`,
  on either `side`.
- `CentredHero`: the words centred, at the largest size alone, or above a wide product screen that
  the screen's bottom edge cuts when it is taller than the room left.

Any of them takes a `SignupForm` among its actions. Its `action` is a URL or a server function, and
`message` with `tone` shows your server's answer. With `tone="danger"`, pass the address back as
`defaultValue` so it stays in the field; the field is marked until the visitor edits it:

```tsx
<CentredHero
  title="Invoices that send themselves"
  actions={<SignupForm action={startTrial} labelHidden buttonLabel="Start a free trial" />}
  visual={<AppFrame url="app.example.com">…</AppFrame>}
/>
```

`VideoFrame` shows its poster and loads nothing until the visitor presses play, then plays with the
browser's controls and your captions. With `loop` it plays a short silent clip on its own, with a
pause button, and rests under reduced motion.

Over a `PhotoHero`, `<SiteHeader over>` is see-through from 1024px, its words white on a dark fade,
and turns solid as the hero scrolls away or when a menu opens. The fade's colour is
`--color-over-fade`; a dark of the photo's own hue blends best (keep it at least 60% opaque, so the
white words keep their contrast). It is CSS only (a scroll-driven
animation); where the browser has no scroll timelines, the header stays solid. An `AnnouncementBar`
sits above the header and moves it, the hero and anchor jumps down by its height; put it after
`SiteHeader` in the markup, so the skip link stays the first Tab stop. With `SiteHeader` on the page,
whatever the browser scrolls to (a control reached with Shift+Tab, an anchor jump, a field an error
links to) stops clear of the header. A page with a fixed header of its own sets
`scroll-padding-top` on `:root` to that header's height.

The page ends with `Closing`. `ground="brand"` puts the last screen on your brand colour, `photo`
puts the close in a box over a photograph, `aside` takes a form beside the words, and
`footerVariant="minimal"` makes the directory one row.

`ActionBar` keeps the page's main action at the bottom of a phone screen while its own buttons are
scrolled away. Place it last on the page:

```tsx
<ActionBar watch="#hero-actions, [data-slot='closing-action']">
  <ButtonLink href="/book">Book a table</ButtonLink>
  <ButtonLink href="/visit" variant="secondary">
    Get directions
  </ButtonLink>
</ActionBar>
```

### Prices, photos and contact

`Pricing` with `billing` shows a Monthly and Yearly switch above the plans. A plan's `yearly` price
and link show while Yearly is chosen. The switch is two radios and a rule in `site.css`, so it works
before any script runs and keeps no state. `id` is required with it, because it names the radios.

```tsx
<Pricing
  id="plans"
  billing={{ note: 'Two months free' }}
  plans={[
    {
      id: 'team',
      name: 'Team',
      price: '€12',
      period: 'a month',
      yearly: { price: '€120', period: 'a year', href: '/signup?plan=team-yearly' },
      features: ['Unlimited invoices', 'Five people'],
      action: { label: 'Start a free trial', href: '/signup?plan=team' },
    },
  ]}
/>
```

With one plan, the card spans the width, with its features in two columns beside the price.

`Gallery` (`grid` or `mosaic`, where the first photo is twice the size) shows each photo as a link
to its `full` image, so it works without script. A plain press opens the photo large in a dark,
full-screen dialog. Previous, Next, the arrow keys and "3 of 12" move between the photos, and
closing returns focus to the photo last shown. Only the shown photo's full image loads. A press
with Ctrl, Cmd, Shift or Alt stays a link.

`ContactDetails` lists the ways to reach you, each with an optional link, and `Hours` under them.
`ContactForm` asks for a name, an email address and a message, and posts them to your URL or server
function. The package sends and stores nothing: checking what arrives, stopping spam and limiting
sends are your server's job. Pass your server's answer back: `message` with `tone` for the whole
form, `errors` under each field (the first one is focused; each clears once the visitor edits its
field, so the form can be sent again), and `defaultValues` to fill in again what the visitor typed.
More fields go in `children`; with a FileUpload among them, a URL action takes
`encType="multipart/form-data"`:

```tsx
'use client'
import { useActionState } from 'react'
import { ContactForm } from '@emilirgi/ui/site'
import { sendMessage } from './actions' // 'use server': returns { message, tone, errors, defaultValues }

export function Contact() {
  const [answer, send] = useActionState(sendMessage, {})
  return <ContactForm action={send} {...answer} />
}
```

Text a visitor types before the page's script runs stays when it arrives, in these forms and in
every `TextField`, `TextArea`, `SearchField`, `NumberField` and `ColorField` (a field you control
gets it through `onChange`; the React Hook Form adapter passes it to the form). Two limits remain.
A `TextArea` that starts with text, such as a message filled in again after a failed send, gets that
text back as React hydrates it. `NumberField` and `ColorField` post the value they started with until
the script has run, because they post through a hidden input.

A choice made before the script stays too: a box ticked or unticked, a switch turned, a radio or a
time picked, in every `Checkbox`, `CheckboxGroup`, `Switch`, `RadioGroup` and `TimeSlots` (as in
`RatingInput` and `ProductHeader`). Until the script runs they are drawn from the native input, so
the choice shows at once and the page shows what the form will post.

A newsletter band is an `ActionBand` with a `SignupForm` in its `actions`. `NotFound` fills one
screen under the header for a missing page: the code, an h1, a way home, your search and a few
links.

### Posts, work, events and the small print

These parts make a site's other pages. All render in a Server Component except `OnThisPage`,
`ZoneNote` and `TagFilter`.

- `PostList`: posts as cards (`grid`, the first one large with `featured`) or as dated `rows`.
- `ArticleHeader`: a post's first screen: its tag, the h1, the lead, a byline, and a cover the
  screen's edge cuts. Without a cover it is as tall as its words.
- `Prose`: the look for the HTML your Markdown tool writes. It styles plain tags and adds no
  classes, so any class you write inside wins. A part inside it keeps its own look; the text a part
  holds for you (a `Callout`'s or an `Alert`'s body, a `Disclosure`'s panel, a `TabPanel`, a
  `Card`, an `FAQ` answer, a `DescriptionList`'s terms and values) takes Prose's again.
- `OnThisPage`: the post's contents. It marks the heading being read and stays in view beside the
  text from 1024px; on a phone it is a folded list above the text. It runs in the browser.
- `ProjectGrid`, `TagFilter` and `CaseHeader`: a portfolio two across, links to each tag's own page
  (your server renders that page's list, so filtering needs no script; with `onChange` it filters in
  place, see "Theme, languages and cookies"), and a case study's first screen with its facts and
  results.
- `EventList`: coming events with a date tile, the time, the place and a booking link. `timeZone`
  is the venue's. A date with `Z` or an offset is a moment, shown in that zone; one without is the
  venue's own time as written. Pass the events to show: the list hides none by date.
  `price` shows beside the status; `when` puts your own words in place of the date line (a course:
  "Tuesdays from 2 March, 6 weeks").
- `EventHeader`: one event's first screen: the h1, the lead, the date and time on the venue's
  clock, the place, the main button and `AddToCalendar`, and a cover the screen's edge cuts.
- `AddToCalendar`: "Add to calendar" opens four plain links in a native `<details>`: Apple Calendar
  and Outlook take an `.ics` file, Google Calendar and Outlook.com open their own page with the event
  filled in. It needs no script. Pass `icsUrl`, a route of yours that serves `toIcs(event)`; without
  it the file is built into the page as a `data:` link, which some phones handle less well.
- `Schedule`: a programme by day. From 1024px, with `tracks`, a column per track with each session
  as tall as it runs; below that, one list by start time. A day with more than 6 tracks or 48 start
  and end times, or with two sessions at once in one track, shows as the list (with a warning while
  you develop).
- `ZoneNote`: "Times are Tallinn time", for a visitor whose clock differs from the venue's. It shows
  only after the page runs; `Schedule`, `EventHeader` and `Booking` hold one already.
- `OpenRoles`: a careers page's jobs by team, with a count (`countLabel` and `locale` for your
  language). A team with no roles is left out.
- `CookieBar`: a cookie notice with Accept and Reject of the same look, a form that posts
  `consent=accepted` or `consent=rejected` to your URL or server function. The package sets no
  cookie: your server keeps the choice and stops rendering the bar. `settings` adds a link after the
  buttons to your page with `CookieSettings`.

The lists' titles are h3, for a list under a section's h2. On an index page, where they sit right
under the page's h1, pass `titleLevel={2}`.

```tsx
<ArticleHeader title={post.title} lead={post.lead} date={post.date} author={post.author} photo={post.cover} />
<div className="wrap py-16">
  <Grid>
    <Col span={{ base: 12, lg: 3 }} start={{ lg: 10 }} className="lg:row-start-1">
      <OnThisPage items={post.headings} />
    </Col>
    <Col span={{ base: 12, lg: 7, xl: 6 }} start={{ lg: 3, xl: 4 }} className="max-lg:mt-8 lg:row-start-1">
      <Prose dangerouslySetInnerHTML={{ __html: post.html }} />
    </Col>
  </Grid>
</div>
```

The text sits in the middle columns with "On this page" beside it: `Prose` keeps lines to 68
characters, so on eight columns from the left a wide screen would show a gap between the two.
`OnThisPage` takes each heading's `id`, so your Markdown tool must write ids on the headings.

**Sanitise the HTML you pass to `Prose`.** `dangerouslySetInnerHTML` writes it as it is, scripts
and `javascript:` links included. HTML from your own files is yours; HTML that people other than
you can write goes through a sanitiser (DOMPurify, or your Markdown tool's own) before it renders.

A wide table or a long code block in `Prose` scrolls sideways inside its box. Give each one
`tabindex="0"` (most Markdown tools have an option or a plugin) so keyboard users can scroll it.

`Prose` tells a part from plain HTML by `data-slot` on the part's outer element, which every part
of the package carries. A component of your own placed in `Prose` takes its look like plain tags;
to keep its own, give its outer element a `data-slot` (any name), and give a box inside it whose
text `Prose` should style again `data-prose-text`.

`CookieBar` sticks to the bottom of the screen: place it last on the page. On a page shorter than
the screen it sits under the last section instead. While it shows, the page keeps `--cookie-room`
(10rem, 6rem from 768px) at the bottom, so a control that takes focus scrolls above the bar; raise
it if your text makes the bar taller. `ActionBar` waits until the bar is gone.

An event's calendar file from your own route (Next.js shown), so phones open it in their calendar:

```ts
// app/events/[slug]/event.ics/route.ts
import { toIcs } from '@emilirgi/ui/site'

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const event = await getEvent((await params).slug) // { title, start, end, timeZone, place, url }
  return new Response(toIcs(event), { headers: { 'content-type': 'text/calendar; charset=utf-8' } })
}
```

`ContactForm`, `SignupForm` and `Booking` take `honeypot="website"`: a field people never see or
reach, which a bot that fills every field fills too. It is off unless you name it. Your server drops
a post where it isn't empty:

```ts
if (formData.get('website')) return { message: 'Thanks!' } // a bot: answer as if sent, send nothing
```

### Dates and booking

`DateField`, `TimeField`, `DatePicker`, `DateRangePicker`, `Calendar`, `RangeCalendar` and
`TimeSlots` come from the main entry with the other fields; `Booking` and `EventCalendar` are page
sections, from `/site`. All run in the browser.

```tsx
import { DatePicker } from '@emilirgi/ui'
import { Booking } from '@emilirgi/ui/site'
```

- **Values are ISO strings**, in and out: a date `'2027-03-12'`, a time `'10:00'`, a date and time
  on the venue's clock `'2027-03-12T10:00'`, a range `{ start, end }`. A value with `Z` or an offset
  is a moment, shown in `timeZone`. `name` posts the same string in the form's data. A string that
  isn't one of these counts as empty, with a warning while you develop.
- **Today** is read from your `today` prop (the venue's date, from your server), else worked out in
  the browser once the page runs. The calendars render a still copy of the month on the server and
  the live one after, so a server in another time zone never disagrees with the browser.
- **A date of birth:** `pickers` puts month and year menus in the calendar's heading, and the year
  menu lists every year from `minValue` to `maxValue`:
  `<DatePicker label="Date of birth" pickers minValue="1900-01-01" maxValue={today} />`. The year can
  also be typed in the field.
- **Booking** takes your `availability` (each day's times, taken ones marked) and posts `date`,
  `time` and `timeZone` with name, email, the note and your own `children` fields to your URL or
  server function. It shows your answer like `ContactForm`: `message`, `tone`, `errors` (`date` and
  `time` too) and `defaultValues`. Check on your server that the posted date and time are still one
  of your free times: a post can carry any values. The calendar and times need the page's script:
  put a line with your email or phone page near it for visitors without.
- `EventCalendar` takes `EventList`'s events, marks each day that has some and lists the picked
  day's events under the month.

React Aria brings its words ("Next", "Today") for 30-odd languages. If your site uses a few, its
build plugin (for Vite, Rollup, webpack and esbuild) drops the rest:

```ts
// vite.config.ts
import optimizeLocales from '@react-aria/optimize-locales-plugin'

export default {
  plugins: [{ ...optimizeLocales.vite({ locales: ['en-GB', 'et-EE'] }), enforce: 'pre' }],
}
```

### Shop and places

The shop's parts show what your server works out and post back to it. The package keeps no cart,
counts no stock and never adds up money.

- `ProductGrid` and `ProductCard`: products two across, three from 768px, four from 1280px, each
  with its photo, name (the only link), price, a small `Rating`, badges and up to four colour dots.
- `ProductHeader`: one product's first screen: photos, name, rating, price, options and "Add to
  cart". From 1024px the photos stay in view beside the details, and "Open larger" opens them in
  `Gallery`'s dialog.
- `Cart`: one form of lines (photo, name, options, price, quantity, Remove, total) with your
  `OrderSummary` beside it.
- `OrderSummary`: your rows, the total, a note, a discount code field and the way to checkout.
- `CartLink`: the cart icon and its count, for `SiteHeader`'s `end`.
- `Price` and `Rating`: a reduced price reads "Was €30.00, now €24.00". A rating needs its `count`
  and `source` ("4.6 out of 5 from 128 reviews on Google"), because a score alone says nothing.
- `RatingInput`: five stars that are radios, for a review form.
- `PriceList`: a menu or a price list by section, with marks ("V", "GF") and their key.
- `Locations`: your places with today's hours, "Open now" in each place's zone and a link for
  directions to your own map address. No map is loaded.
- `ScrollRow`: photos or cards side by side that the visitor scrolls, with Previous and Next once
  the page runs. Nothing moves by itself.
- `BeforeAfter`: two photos split by a divider that the visitor drags, moves with the arrow keys, or
  clicks. On a phone the page still scrolls up and down over it; a sideways drag or a tap moves it.

**Prices are your strings.** Format them on your server, in your currency and language, and pass
the totals too:

```ts
const euro = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' })
euro.format(24) // "€24.00"
```

**Each form posts fixed names** to its `action`, with your `formFields` (a CSRF token) inside:

| Part                  | Posts                                                                                     |
| --------------------- | ----------------------------------------------------------------------------------------- |
| `ProductHeader`       | `product`, each option by its `name`, `quantity`, `variant` once the page runs            |
| `Cart`                | `line` and `quantity` in pairs (`getAll` both), then `intent=update` or `remove` (a line) |
| `OrderSummary`'s code | `code`                                                                                    |
| `RatingInput`         | `rating` (or its `name`), a number from 1 to 5                                            |

The forms work before the page's script runs when `action` is a URL or a server function (`'use
server'`, or `useActionState` around one). A function that runs only in the browser posts nothing
until the page has run. Before then, `ProductHeader` posts the chosen options without `variant`:
work the variant out from them. What a visitor chooses or types before the script arrives is kept
when it does. **Check every post on your server**, since a post can carry any values:

- the product and variant exist and match the options;
- each quantity is a whole number from 1, and in stock;
- each `line` and `remove` is a line of this visitor's own cart, never found by its id alone;
- a discount code can be tried only a few times a minute;
- a rating is a whole number from 1 to 5, one per person.

```tsx
'use client'
import { useActionState } from 'react'
import { ProductHeader } from '@emilirgi/ui/site'
import { addToCart } from './actions' // 'use server': checks the post, returns { message, tone }

export function Product({ product }: { product: ShopProduct }) {
  const [answer, add] = useActionState(addToCart, {})
  return <ProductHeader {...product} action={add} formFields={<CsrfField />} {...answer} />
}
```

- **Options are never disabled.** A value that the other choices don't make is marked "Not
  available" and stays choosable; choosing it moves them to the first combination that has it, and
  a status line says "Size changed to M". A sold-out combination turns the button into "Sold out".
  Disabled radios would be skipped by the keyboard.
- **Photos follow the options:** give a photo the option value it shows (`value: 'sage'`) and it
  shows while that value is chosen, with the photos that have none.
- **A swatch's `color`** is a CSS colour. One with `url(` (or a backslash) is drawn empty: in a fill,
  Chromium fetches the file it names, from any site.
- **The cart posts by itself only with a function `action`:** a changed quantity posts 600 ms after
  the last change, and "Update cart" hides. With a URL it would load a new page mid-change, so
  "Update cart" stays. Pass back the new `lines`, and `message` ("Cart updated") to announce. A
  Remove posts every line's quantity too: apply them as an update does. After a Remove, focus moves
  to the next line once the new lines arrive.

`SiteHeader`'s `end` stays in the bar beside the menu button on a phone. On a 320px screen with
text at 200% a long name, a cart and the menu don't fit in one bar: keep the name short there, or
pass only a `mark`.

`AppFrame device="phone"` shows a phone screen: an app's screen at a phone's width.

### Docs, help and updates

These parts make a product's documentation, help centre, release notes and status page. All render
in a Server Component except `CodeBlock`, `SiteSearch`, `SearchTrigger`, `Helpful` and `Share`,
which run in the browser.

- `DocsLayout`: the docs' frame. Your navigation in groups on the left from 768px, the page in the
  middle, and an `aside` (an `OnThisPage`) on the right from 1024px. A page's own pages fold under
  it. The page being read (`current`, its href) is marked, and its group stays open. On a phone the
  navigation is a folded "Docs menu" above the page, naming the page being read.
- `CodeBlock`: code with a title, its language and a Copy button that appears once the page runs.
  It scrolls sideways (or `wrap`s its lines) and takes keyboard focus only when it scrolls. Pass
  `code` as plain text, or `html` from your highlighter too (below).
- `Callout`: a `note`, `tip`, `warning` or `danger` box with its icon and title. `Prose` draws the
  alerts a Markdown tool writes for `> [!NOTE]` (GitHub's `.markdown-alert` markup) the same way.
- `PostPager`: Previous and Next at the end of a docs page or a post.
- `HelpHome`: a help centre's first screen: the h1, your search, topic cards with their article
  counts, the most read articles, and a way to write to you.
- `Helpful`: "Was this helpful?" with Yes and No; then a thanks and, with `comment`, a box for a
  few words.
- `SiteSearch`, `SearchTrigger` and `SearchResults`: search (below).
- `Changelog`: release notes, newest first. Each version has its date, a title, your own words and
  its changes under Added, Changed, Fixed, Removed and Security, and an id to link to (`v1.4.0`).
- `StatusBoard`: a status page. One sentence for the worst status now, each system with its status
  as an icon and a word, current incidents with their updates, then past ones. Your app checks the
  systems; the package draws what it is given.
- `Share`: your share links, then Copy link and the device's share sheet once the page runs.
  `shareLinks({ url, title })` makes plain links for email, LinkedIn, X, Bluesky, Facebook and
  WhatsApp: pass all of them or a few. Nothing loads from those sites.

**Highlighted code** is HTML your build makes from your own code, as with `Prose`: never HTML a
visitor wrote. With Shiki's two themes the dark colours follow the page's theme. Take the
`-default` pair: over the docs site's examples its colours keep 4.5:1 on CodeBlock's grounds, where
`github-light`'s orange and red fall to 3:1 and `github-dark`'s comments to 2.8:1:

```ts
import { codeToHtml } from 'shiki'

const html = await codeToHtml(code, {
  lang: 'ts',
  themes: { light: 'github-light-default', dark: 'github-dark-default' },
  structure: 'inline',
})
// <CodeBlock code={code} html={html} language="ts" title="count.ts" />
```

Copy copies `code`, or the block's text without it. Shiki writes its colours in `style`
attributes: see "Content security policy".

**Search is yours; the package draws it.**

- `SiteSearch` is a form that sends `q` to your search page with GET, so it works before the page's
  script runs. `SearchResults` is that page's list: the count, then each hit with where it is and a
  sentence around the match, your `empty` words when nothing matched, and your `pagination`.
- Give it `onSearch` and Ctrl+K, ⌘K and `/` open a search dialog that shows results as the visitor
  types. Your function gets the query and an `AbortSignal` after a 150 ms pause. A newer query
  aborts the last, and only the newest answer shows. The last item, "See all results", opens your
  search page.
- `SearchTrigger` is a header button for the dialog, showing its shortcut. Before the script runs,
  and without `onSearch`, it links to the search page.
- A hit is plain text: `title`, `href`, `path` ("Glazes › Firing") and `excerpt`. The package marks
  the query's words itself, ignoring case and accents ("creme" marks "Crème"), and never renders
  HTML from a hit.

```tsx
'use client'
import { SiteSearch, type SearchHit } from '@emilirgi/ui/site'

async function search(query: string, signal: AbortSignal): Promise<SearchHit[]> {
  const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal })
  if (!res.ok) throw new Error('search failed') // the dialog says "Search isn't working right now"
  return res.json()
}

export function HeaderSearch() {
  return <SiteSearch action="/search" onSearch={search} />
}
```

```tsx
// app/search/page.tsx, a Server Component
export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams
  const { hits, total } = await searchIndex(q) // yours
  return (
    <main id="main" className="wrap py-16">
      <h1 className="text-h2 text-ink">Search</h1>
      <SiteSearch action="/search" defaultValue={q} className="mt-6 max-w-xl" />
      <SearchResults
        className="mt-10"
        query={q}
        hits={hits}
        total={total}
        empty={<p>Try a shorter word.</p>}
      />
    </main>
  )
}
```

**Structured data** for search engines: each helper returns a schema.org object (`articleData`,
`breadcrumbData`, `faqData`, `organizationData`, `localBusinessData` with `Hours`' week,
`productData`, `eventData`), and `jsonLd` turns one or a list into the text of the tag, escaped so
that nothing in it can end the tag. The package renders no script; you write the tag:

```tsx
import { articleData, jsonLd } from '@emilirgi/ui/site'

export function PostData({ post }: { post: Post }) {
  const data = articleData({ headline: post.title, url: post.url, datePublished: post.date })
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
}
```

### Theme, languages and cookies

- `ThemeSwitch`: System, Light and Dark. A choice shows at once (`data-theme` on `<html>`); then
  `onChange` gets it, `action` posts it as `theme`, or both. See "Dark mode" for keeping it. With
  `compact` it shows the icons alone.
- `LanguageSwitch`: this page in your other languages, each named in its own language
  (`label: 'Eesti'`), with `hrefLang` and `lang`. A `menu` (for a header) is a native `<details>`,
  so it opens before the page's script runs; once it runs, Escape and a press outside close it. A
  `list` (for a footer or the phone menu) shows the links in a row. The package detects no language
  and redirects nowhere.
- `CookieSettings`: the cookie settings page's form. Each kind of cookie with what it does, "Always
  on" for the ones the site needs, a switch for each of the others, and Save choices, Accept all and
  Reject all. The switches are native checkboxes, so the form works the same before the page's
  script runs. `CookieBar`'s `settings` links to it.
- `TagFilter` with `onChange` filters in place. A plain click calls it with the tag's `id`
  (`undefined` for All), puts the tag's `href` in the address bar and marks the tag; Back and
  Forward call it again. A Ctrl, ⌘, Shift or middle click opens the tag's page as a link does, so
  serve those pages too. A tag on another site stays a plain link. `resultsLabel` ("8 projects")
  shows under the tags and is announced.

A header with search and languages. `menuEnd` sits at the end of the menu under 1024px, never in the
bar: on a 390px phone with large text the bar has room for one more button beside the menu button.

```tsx
<SiteHeader
  brand={{ name: 'Savi Studio' }}
  items={items}
  end={
    <>
      <SearchTrigger action="/search" onSearch={search} compact="phone" />
      <LanguageSwitch languages={languages} className="max-md:hidden" />
    </>
  }
  menuEnd={<LanguageSwitch variant="list" languages={languages} />}
/>
```

**These forms post fixed names** too, with your `formFields`:

| Part             | Posts                                                                                  |
| ---------------- | -------------------------------------------------------------------------------------- |
| `SiteSearch`     | `q` (or its `name`), with GET                                                          |
| `Helpful`        | `page` and `helpful` (`yes` or `no`); after the answer, `comment` with `helpful` again |
| `ThemeSwitch`    | `theme`: `system`, `light` or `dark`                                                   |
| `CookieSettings` | `intent` (`save`, `accept` or `reject`) and each ticked kind as `cookies`              |
| `CookieBar`      | `consent`: `accepted` or `rejected`                                                    |

They work before the page's script runs when `action` is a URL or a server function, as the shop's
forms do. Pass the answer back as `answered` (`Helpful`), `value` (`CookieSettings`) and `message`. Check
each post on your server: `theme` and `intent` are one of their words, each `cookies` is one of
your kinds, and `helpful` is `yes` or `no`, at most once per page and visitor. `accept` and
`reject` mean every kind or none, whatever is ticked; the kinds the site needs are never posted.
After a React action (a server function or your own), React resets the form to the `value` you pass
back: pass what the visitor chose even when saving fails, or their switches go back.

## An app's frame

```tsx
import { AppHeader, AppShell, SearchField, SideNav } from '@emilirgi/ui'

;<AppShell
  header={
    <AppHeader brand={{ name: 'Acme' }} search={<SearchField aria-label="Search" />} actions={<UserMenu />} />
  }
  nav={<SideNav currentHref={pathname} sections={sections} />}
  bottomNav={<BottomNav currentHref={pathname} items={tabs} more="Menu" />}
>
  {children}
</AppShell>
```

The sidebar stands beside the page from 1024px and opens in a drawer under it. Under 768px
`bottomNav` puts three to five pages along the bottom of the screen; its `more` slot opens the
drawer. The skip link and `<main id="main">` come with the shell.

For search across pages and actions, put a `CommandPalette` in the header's `search` slot. It opens
with ⌘K on Apple devices and Ctrl K elsewhere:

```tsx
<AppHeader
  brand={{ name: 'Acme' }}
  search={
    <CommandPalette sections={[{ id: 'pages', title: 'Pages', items: pages }]}>
      <CommandPaletteTrigger label="Search or jump to" />
    </CommandPalette>
  }
/>
```

A table row opens a detail row under it. Build a long `Table` in a client component, its rows from
`TableBody`'s `items`: rows written in a Server Component stream in parts, and React Aria's
collection holds only the rows that have arrived, so the later ones can be lost.

```tsx
<Row id={order.id} detail={<OrderLines order={order} />}>
  <Cell>
    <RowToggle />
    {order.number}
  </Cell>
</Row>
```

### A menu that folds to icons

```tsx
<AppShell
  collapsible
  collapsed={collapsed}
  onCollapsedChange={(next) => {
    setCollapsed(next)
    document.cookie = `menu=${next ? 'folded' : 'full'}; path=/; max-age=31536000; samesite=lax`
  }}
  navVariant="inset"
  header={…}
  nav={
    <SideNav
      currentHref={pathname}
      sections={sections}
      header={<WorkspaceSwitcher />}
      headerCompact={<WorkspaceMark />}
      footer={<AccountMenu />}
      footerCompact={<AccountAvatar />}
    />
  }
>
```

With `collapsible`, a button at the foot of the menu folds it to a 64px strip of icons from 1024px;
from 768 to 1023px the menu is always the strip, and the header's menu button opens it in full. In
the strip each name shows in a tooltip, a badge becomes a dot (its words stay in the name), and a
group opens the full menu. `header` and `footer` sit above and below the items; their `Compact`
forms take their place in the strip, and without one the slot hides there.

The package stores nothing. To remember the choice, keep it in a cookie and read it on the server
(`collapsed={cookies().get('menu')?.value === 'folded'}`), so the first HTML is already right; from
`localStorage` the menu would jump once the page runs. `defaultCollapsed` works without storing.
`navVariant="inset"` draws the menu as a rounded panel 8px from the edges. Your own slots can style
themselves for the strip with the `nav-strip:` variant (it comes with `tokens.css`).

### A page's header and a settings page

```tsx
<PageHeader
  title="Orders"
  description="Everything sold this year."
  breadcrumbs={<Breadcrumbs>…</Breadcrumbs>}
  actions={<Button>New order</Button>}
  tabs={[
    { id: 'all', label: 'All', href: '/orders' },
    { id: 'open', label: 'Open', href: '/orders/open', count: 4 },
  ]}
  currentHref={pathname}
/>

<form id="settings" onSubmit={save}>
  <SettingsSection id="profile" title="Profile" description="How others see you.">
    <TextField label="Name" />
  </SettingsSection>
  <SettingsSection id="notices" title="Notices">
    <SettingsCard title="Weekly summary" control={<Switch aria-label="Weekly summary" />} />
  </SettingsSection>
</form>
<SaveBar dirty={isDirty} formId="settings" isSaving={saving} onDiscard={reset} />
```

`PageHeader`'s tabs are links to sub-pages, each with its own address; for views inside one page use
`Tabs`. `SaveBar` goes last in the page: it shows while the form has changes, says "Unsaved
changes" once, and sticks to the bottom of the screen above a `BottomNav`.

### A details panel beside the page

```tsx
<AppShell
  header={<AppHeader brand={{ name: 'Acme' }} actions={<InspectorButton />} />}
  nav={…}
  inspector={<OrderDetails order={current} />}
  inspectorLabel="Order details"
  inspectorOpen={open}
  onInspectorOpenChange={setOpen}
  defaultInspectorWidth={320}
  onInspectorWidthChange={saveWidth}
>
```

From 1280px the panel is a column at the end of the page, 280 to 560px wide. Its edge is a handle:
drag it, use the arrow keys (16px, 64 with Shift; Home and End for the limits), or press it without
moving for "Narrower", "Wider" and "Reset width". Under 1280px the same panel opens as a `Sheet` from
the end. `InspectorButton` opens and closes it and says which. An open panel that has no room
(the window narrows, or it opens on a phone from a saved choice) waits closed until asked for or until
the window is wide again; `inspectorOpen` keeps your value. Keep the width as you keep `collapsed`.

## Lists, trees and tables

```tsx
import { DataTable, ListView, ListViewItem, reorderItems, type DataTableColumn } from '@emilirgi/ui'

;<ListView aria-label="Today’s work" items={jobs} onReorder={(e) => setJobs((list) => reorderItems(list, e))}>
  {(job) => <ListViewItem title={job.name} description={job.town} />}
</ListView>

const columns: DataTableColumn<Order>[] = [
  { id: 'customer', label: 'Customer', sortable: true, isRowHeader: true },
  { id: 'total', label: 'Total', sortable: true, align: 'end', render: (o) => money.format(o.total) },
]
;<DataTable aria-label="Orders" columns={columns} rows={orders} searchable selectionMode="multiple" />
```

- **Reordering.** With `onReorder`, each row (`ListView`, `Tree`, `DataTable`) gets a grip: drag it,
  or press Enter on it and use the arrow keys. Pressed without dragging, the grip opens "Move up",
  "Move down", "Move to top", "Move to bottom" (and "Move out of …" in a tree), so a drag is never
  the only way. Every move reaches you as one event; `reorderItems` and `moveTreeItems` apply it to
  an array or a tree.
- **Long lists.** Give `ListView` or `DataTable` a `height` and only the rows in view are drawn. The
  server sends the first screen of rows and the browser takes over. `onLoadMore` asks for more near
  the end, or shows a "Load more" button without a `height`. `total` makes the count read "200 of
  1,000 rows".
- **Sorting and the search** run in memory: numbers, dates and text, empty last; a search matches
  every word, ignoring accents ("parnu" finds Pärnu). For rows from a server, pass `manualSort`
  and `manualFilter`: the table reports the sort and the words (`onSortChange`, `onFilterChange`)
  and shows `rows` as you give them.
- `Tree` shows folders with chevrons; `onLoadMore` on an item loads its children when it opens.
  `resizableColumns` adds column handles, with "Narrower", "Wider" and "Reset width" on a press.
- `Pagination` pages a long list as links or as buttons (`onPageChange`). Its `href` is a function
  or a pattern, `/search?q=tea&page={page}`, which a Server Component can pass; `labels.page` takes
  `Page {page}` the same way. A `page` from the URL is kept to a whole page that exists.

## Files, tags, colours and steps

```tsx
<form action={send}>
  <FileUpload name="sketch" label="Sketch" accept={['image/*', '.pdf']} maxSize={5_000_000} />
  <TagInput name="tags" label="Tags" suggestions={['gift', 'blue', 'large']} />
  <ColorField name="rim" label="Rim colour" swatches={['#1f6feb', '#2f855a']} />
</form>
```

- **FileUpload never sends files.** With `name`, the kept files post with the form, like a file
  input. Until the page's script runs, the field is the browser's own file input (labelled, with
  `accept` and `required`), so the form posts its file without a script; once the script runs the
  same input hides and the drop zone shows, and a file picked before then is kept. To upload as soon as they are picked, take them from `onChange` and show each one's
  progress or error through `status`. A form with an empty file field posts one empty entry (name
  `''`, size 0), as every browser does: skip it on your server. Refusals are in words ("Too large:
  12 MB, the most is 5 MB"). These checks help people choose; a post can carry any file, so check
  the type (by its content, not its name), the size and the count again on your server. `previews`
  shows a thumbnail of each image; a strict content security policy must allow `img-src blob:` for
  it.
- **Slider** and **RangeSlider** post under `name`, with or without the script; a RangeSlider posts
  both values, the lower first.
- **TagInput** adds a tag on Enter or a comma, takes "a, b, c" pasted as three, and posts one value
  per tag. `validate` refuses a tag in words, as an email list would.
- **ColorField** takes "1f6feb", "#1F6FEB" or "#1f6" and posts `#rrggbb`; other text is refused in
  words.
- **Wizard** puts steps in order: `WizardStepList`, `WizardPanels` and `WizardButtons`, whose Next
  awaits your `onNext` before it moves. Every panel stays in the page, so all steps' fields post
  together. `onNext` runs in the browser, so check every step's fields again on your server.
  `ProgressList` shows steps that run by themselves (an import, a setup).

## Sheets, hover cards and crowded toolbars

- **Sheet or Drawer.** `Drawer` is a side panel on any screen. `Sheet` is a phone's panel: from the
  bottom (the default), the top or a side, with a grab bar, `snapPoints` (`['50%', '100%']`), swipe
  or Escape to close, and a `footer` that stays in view. From 768px a bottom sheet is at most 640px
  wide, centred.
- **HoverCard** shows more about a link or button after a short hover or keyboard focus:
  `<HoverCardTrigger><TextLink href="/people/liis">Liis Tamm</TextLink><HoverCard>…</HoverCard></HoverCardTrigger>`.
  Touch screens never see it, so it must never be the only way to an action or a fact; link to the
  full page.
- **A toolbar's More menu.** `<Toolbar overflow="menu">` keeps one row: `ToolbarAction`s that don't
  fit move into a More menu from the end, in order (never one marked `keep`), toggles as checkable
  items. It folds to the width its box gives it: in a grid or a flex row, let that box shrink
  (`min-w-0`), or it grows to fit every action. A toolbar without `overflow` wraps as before.

## Accounts and onboarding

The account parts are the forms and lists of your sign-in, settings, billing and team pages. They
post to your URL or server function and show what your server answers. The package never signs
anyone in, keeps a session, sends an email or reads a card.

```tsx
import { AuthLayout, SignInForm, TextLink } from '@emilirgi/ui'

export default function SignIn({ answer }) {
  return (
    <AuthLayout
      brand={{ name: 'Ladu', href: '/' }}
      title="Sign in"
      footer={
        <>
          New here? <TextLink href="/sign-up">Create an account</TextLink>
        </>
      }
    >
      <SignInForm action={signIn} forgotHref="/forgot" remember {...answer} />
    </AuthLayout>
  )
}
```

Every form takes `action` (a URL with `method`, or a server function), `formFields` (your hidden
token), `message` and `tone` (your answer, read out when it shows) and `errors` by field name (each
under its field; the first takes focus). Links in `AuthLayout`'s `footer` are `TextLink`s: the
action colour is too faint on the frame's fill.

| Part                  | Posts                                                                    | Autocomplete                       |
| --------------------- | ------------------------------------------------------------------------ | ---------------------------------- |
| `SignInForm`          | `email`, `password`, `remember=yes` (with `remember`)                    | `username`, `current-password`     |
| `SignUpForm`          | `name` (with `name`), `email`, `password`, `terms=yes` (with `terms`)    | `name`, `email`, `new-password`    |
| `ForgotPasswordForm`  | `email`                                                                  | `email`                            |
| `ResetPasswordForm`   | `username` (hidden, with `email`), `password`                            | `username`, `new-password`         |
| `VerifyCodeForm`      | `code`, and `intent=verify` or `intent=resend` (with the code empty)     | `one-time-code`                    |
| `PasswordChangeForm`  | `username` (hidden, with `email`), `currentPassword`, `newPassword`      | `current-password`, `new-password` |
| `SessionList`         | `intent=revoke` with `session`, or `intent=revoke-others`                |                                    |
| `OnboardingChecklist` | `intent=dismiss` (with `dismissAction`)                                  |                                    |
| `ConfirmDelete`       | `intent=delete`, and `confirm` (with `word`)                             |                                    |
| `AvatarField`         | `avatar` (a file) with your form, or `intent=remove-avatar`              |                                    |
| `PlanPicker`          | `plan`, and `interval` (with `intervals`)                                |                                    |
| `MemberList`          | `intent=role` with `member` and `role`, or `intent=remove` with `member` |                                    |
| `InviteForm`          | `emails`, `role`                                                         |                                    |
| `InviteList`          | `intent=resend` or `intent=revoke`, with `invite`                        |                                    |

Check again on your server:

- **Passwords.** `PasswordField` ticks your `rules` as the visitor types, and the browser holds
  back a password shorter than the rules ask. Check with the same rules: `unmetRules(rules,
password)` lists the ones a password misses. No form sends a password back after a failed post.
- **Codes.** Once the page runs, `OneTimeCode` drops spaces and dashes ("123 456" is "123456");
  before, the code comes as typed. Clean it on the server too: `cleanCode(code, 6)`.
- **Addresses.** `InviteForm` posts one `emails` field. The browser checks each address and drops
  the spaces round the commas; split on commas, trim and check each again.
- **Who may do what.** `MemberList` shows a visitor only what they may change (`canEdit`, and never
  their own row's Remove), and `ConfirmDelete`'s `pattern` only stops a slip. Check every change.
- **Who has an account.** Answer a sign-in link, a reset or a sign-up the same way whether or not
  the address has an account ("If that address has an account, we've sent a link"), so the form
  never tells a stranger who signed up. `SignUpForm`'s `honeypot` names a field a bot fills.
- **Photos.** `AvatarField` posts with your form: give it `encType="multipart/form-data"`, and check
  the file's type and size.

Each part works before the page's script: every action is a form with a button. Once the page runs,
`RecoveryCodes` adds Copy all and Download (a text file made in the browser), `AvatarField` shows
the chosen photo before it is posted, and `MemberList` shows Save once a role has changed (a select
that posted on change would post every role a keyboard passes through). Anything typed, ticked or
chosen before the script stays when it runs.

`PlanPicker`'s interval switch shows each plan's price for the chosen interval in CSS, before the
script too. Prices, amounts and dates are your strings, as in the shop, and `PaymentMethod` shows a
card only as text ("Visa ending 4242"): card fields belong to your payment provider's own page or
script. Nothing else in the package imports the account parts; their styles are in
`@emilirgi/ui/account.css`, which `styles.css` takes in.

## Charts: `@emilirgi/ui/charts`

Charts drawn in our own SVG, with no chart library underneath: ready-made charts for the common
jobs, and a `Chart` frame you fill with layers when a ready-made is not enough. They take your rows
as they are, draw on the server (a cached page shows the chart before any script), and read in
light and dark from the `chart-*` colour tokens. Nothing else in the package imports them, so an
app that never draws a chart never loads one.

```tsx
import { LineChart } from '@emilirgi/ui/charts'

export function Orders({ rows }) {
  return (
    <LineChart
      title="Orders a week"
      description="Shop and app, from the order book"
      data={rows}
      x="week"
      y={['shop', 'app']}
      format={{ maximumFractionDigits: 0 }}
    />
  )
}
```

| Chart                               | For                                                                                                 |
| ----------------------------------- | --------------------------------------------------------------------------------------------------- |
| `BarChart`                          | Amounts by category: grouped, stacked, 100% or diverging; `orientation="horizontal"` for long names |
| `LineChart`, `AreaChart`            | Change over time or any ordered x; `band` shades a low–high range; areas stack or show shares       |
| `PieChart`, `DonutChart`            | One whole in up to 6 parts plus "Other", each labelled with its share                               |
| `SegmentedBar`                      | The same as a pie in one thin bar, where a card has no room (server-safe)                           |
| `ScatterChart`                      | Two numbers a row; `size` makes bubbles, `trend` adds a least-squares line a group                  |
| `Histogram`, `BoxPlot`, `StripPlot` | How values spread: bins, quartiles and outliers, or every value as a dot                            |
| `Heatmap`, `CalendarHeatmap`        | A value for each row and column, or each day, by colour; `midpoint` for change either side          |
| `WaterfallChart`                    | How a total is built from rises and falls                                                           |
| `FunnelChart`                       | Stages in order, each with its share of the one before                                              |
| `BulletChart`, `DumbbellChart`      | A measure against ranges and a target; two values a row and the gap between them                    |
| `SmallMultiples`                    | One small chart a group, on one shared scale (server-safe)                                          |
| `Sparkline`                         | A small line beside a number, with no axes (server-safe)                                            |

**Data.** `data` is your rows; `x` and `y` name fields, or are functions of the row. `x` may be
dates (ISO strings, `Date` or milliseconds), numbers or categories, found from the values or set
with `xScale`; times are placed in `timeZone` (UTC unless you set one, so the server and the page
agree) and words and numbers written for `locale` (`en-GB` by default). `y` takes one field,
several (`['shop', 'app']`, one series each) or series objects (`{ key, y, label, color }`);
`seriesBy` splits long rows (one row a series a date) into series instead, and `aggregate` adds up
rows that share an x. A missing or non-numeric value is a gap: a line breaks (`gaps="connect"`
joins it), a bar draws nothing and the table says "No value". Series past `maxSeries` (8) fold into
"Other". A series keeps its colour by key across charts and filters; `colors` pins a key to a slot
and `highlight` greys the rest.

**No second axis.** Two measures with different units get two charts (`SmallMultiples`), or
`index` sets every series to 100 at its first value (or `index={{ at, base }}`), so they share one
scale honestly.

**Your own mix.** `Chart` takes the same options and draws its layers on one set of axes:
`Bars`, `Line`, `Area`, `Band`, `ReferenceLine`, `Points` and the rest are exported, and every
ready-made is a few lines over them.

```tsx
import { Bars, Chart, Line, ReferenceLine } from '@emilirgi/ui/charts'

;<Chart
  title="Rainfall and the average"
  data={months}
  x="month"
  format={{ style: 'unit', unit: 'millimeter' }}
>
  <Bars y="rain" />
  <Line y={[{ key: 'normal', y: 'normal', label: '1991–2020 average' }]} />
  <ReferenceLine y={50} label="Flood watch" />
</Chart>
```

**Reading it without the picture.** Every chart has a plain summary as its name, a "Show the data as
a table" view of every value (with a CSV download once the page runs) and a legend for two or more
series that also names lines at their ends when they sit apart, so no series is told by colour
alone. The plot is one stop in the tab order: the arrow keys move value to value (and series to
series), Home and End jump to the ends, Escape hides the readout, and what the readout shows is read
out. A pointer or a tap shows the same readout. Every word the charts write is in `labels` (all of
them exported as `chartLabels`) for another language.

**Live data.** `useRollingData` keeps a moving window of rows your app pushes from its own source
(a socket, polling) and lands every push within a frame as one update; `live` on a chart adds a
Pause button that holds the drawing still while rows go on arriving, and keeps the keys on the same
x value as the window moves. Arriving values are not read out; the readout and the table give the
current ones.

```tsx
const [rows, push] = useRollingData({ keep: 600 })
useEffect(() => {
  const source = new EventSource('/readings')
  source.onmessage = (e) => push(JSON.parse(e.data))
  return () => source.close()
}, [push])
return <LineChart title="Requests a second" data={rows} x="t" xScale="time" y="requests" live />
```

**Large data.** Lines and areas of any length stay SVG, cut to each pixel column's first, lowest,
highest and last values, which draws exactly what every point would. Scatter and strip marks move to
a canvas past 5,000 once the page runs (`renderer="svg"` or `"canvas"` to choose), coloured from
the same tokens and drawn again when the theme changes; before the script, the server sends one dot
a 4px cell. The table shows the first 1,000 rows and says how many there are; the CSV download has
every row.

**When not to draw one.** A single number reads best as a `Stat` or `StatCard`, with a `Sparkline`
beside it. A whole in more than six parts, or parts close in size, reads better as ranked bars
(`BarChart` with `orientation="horizontal"`) than as a pie; in a tight card, a `SegmentedBar`. Two
measures that seem to need two axes are two charts. Charts never animate.

## Forms with React Hook Form

```bash
npm install react-hook-form
```

```tsx
'use client'
import { useForm } from 'react-hook-form'
import { DatePicker, SelectItem } from '@emilirgi/ui'
import { FormField, FormSelect, FormTextField } from '@emilirgi/ui/react-hook-form'

const { control, handleSubmit } = useForm<Order>({ defaultValues: { name: '', glaze: null, date: null } })

;<form onSubmit={handleSubmit(save)}>
  <FormTextField control={control} name="name" label="Name" rules={{ required: 'Enter your name' }} />
  <FormSelect control={control} name="glaze" label="Glaze" rules={{ required: 'Choose a glaze' }}>
    <SelectItem id="moss">Moss</SelectItem>
  </FormSelect>
  <FormField control={control} name="date" render={(props) => <DatePicker {...props} label="Ready by" />} />
</form>
```

The adapter is its own entry and `react-hook-form` (7.55 or newer) an optional peer: install it only
if you use the adapter. Ready-wired fields: `FormTextField`, `FormTextArea`, `FormNumberField`,
`FormSelect`, `FormComboBox`, `FormCheckbox`, `FormSwitch`, `FormCheckboxGroup`, `FormRadioGroup`,
`FormTagInput`, `FormFileUpload` and `FormColorField`. Each takes the part's own props with
`control`, `name` and `rules`, and gives the form a value of its kind: a string, a number (null while
empty), an option's id, a boolean, a list, `File[]` or `#rrggbb`. `FormField` wires any other part,
the date fields included (ISO strings). The rule's message shows under the field, the first
invalid field takes focus on submit, and the browser's own bubbles stay off.

## Recipes

Whole pages built from the parts, for one invented company: Fernlow, invoices and bookings for small
studios. Each is a typed file in the repository's [`recipes/`](recipes/) folder, rendered by a story
and tested on every check. They are not in the package: copy one and change the words.

| Page                    | File                                                       | Shows                                                                                                                                     |
| ----------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| About                   | [`about.tsx`](recipes/about.tsx)                           | `SplitHero` with a product screen in an `AppFrame`, `FeatureGrid`, `FigureBand`, `PeopleRow` without photos, `TimelineList`, `ActionBand` |
| Services                | [`services.tsx`](recipes/services.tsx)                     | `CentredHero`, `Steps`, `Pricing` for fixed-price services, `FAQ`, `ActionBand`                                                           |
| Coming soon             | [`coming-soon.tsx`](recipes/coming-soon.tsx)               | `CentredHero`, `SignupForm` with its honeypot, a preview of the product; no countdown                                                     |
| Thank you               | [`thank-you.tsx`](recipes/thank-you.tsx)                   | What happened, `Steps` for what to do next, `ActionBand`                                                                                  |
| Error 500               | [`server-error.tsx`](recipes/server-error.tsx)             | `NotFound` with `code="500"`, a retry slot, the status page                                                                               |
| Maintenance             | [`maintenance.tsx`](recipes/maintenance.tsx)               | `NotFound` with `code={null}`, when it is back with its time zone, no header or footer                                                    |
| Search results          | [`search-results.tsx`](recipes/search-results.tsx)         | `SiteSearch`, `SearchResults`, `Pagination` with a `{page}` link pattern, nothing found                                                   |
| Author                  | [`author.tsx`](recipes/author.tsx)                         | An `Avatar` header, `PostList` in rows, older posts                                                                                       |
| Sitemap                 | [`sitemap.tsx`](recipes/sitemap.tsx)                       | Every page, grouped, as 48px link rows                                                                                                    |
| Accessibility statement | [`accessibility.tsx`](recipes/accessibility.tsx)           | `OnThisPage`, `Prose`, what does not work yet, `ContactDetails`, `DescriptionList`                                                        |
| Press                   | [`press.tsx`](recipes/press.tsx)                           | `FigureBand` facts, releases as `PostList`, the press kit, `ContactDetails`, `LogoRow` with names as text                                 |
| Trust and data          | [`trust.tsx`](recipes/trust.tsx)                           | `FeatureGrid`, `DescriptionList` with a `Badge`, `Callout` for security reports, `FAQ`                                                    |
| Integrations            | [`integrations.tsx`](recipes/integrations.tsx)             | `TagFilter` as links (`?kind=`), `FeatureGrid` cards with a `Mark` and h2 titles                                                          |
| Job detail              | [`job.tsx`](recipes/job.tsx)                               | `Prose`, the terms as a `DescriptionList`, the way to apply                                                                               |
| Job application         | [`job-application.tsx`](recipes/job-application.tsx)       | `ContactForm` with `encType`, `TextField`, `FileUpload`, `Checkbox`; a CV posted without a script                                         |
| Pricing calculator      | [`pricing-calculator.tsx`](recipes/pricing-calculator.tsx) | `SegmentedControl`, `NumberField` and `Slider` feeding a total, beside `Pricing`                                                          |
| Quotes                  | [`quotes.tsx`](recipes/quotes.tsx)                         | Nine quotes in rows of three with `QuoteRow`, never moving                                                                                |

- **What to bring along.** Each page says at its top. Most need `company.ts` (the facts, the plans
  and the price rule) and `shell.tsx` (`SiteHeader`, `PageTop` with the trail on pages without a
  hero, `SiteFooter`); the prices use `receipt.tsx`. In Next.js the shell belongs in your root layout.
- **Where the pages live.** Every address the recipes write is built from `base` in `company.ts`
  (`sitePath('/press')`): `''` at your domain's root, `'/company'` for pages under a folder. A page's
  note also lists the pages it links to that no recipe makes (the journal posts, the press releases,
  an integration's own page, the services' booking page): write them, or drop those links.
- **The quotes, figures, press mentions and customers are invented,** in `company.ts` under a comment
  that says so. Replace them with your own, or leave them out; never publish them.
- **What the package does not have: an icon set.** The integrations page marks each tool with a
  letter in a `Mark`; put the tools' own logos there, with the right to use them.
- **Imports as your app writes them:** `@emilirgi/ui` and `@emilirgi/ui/site`, and relative imports
  without `.js`. A copied file needs no change.
- **Server first.** Every page renders in a Server Component. What needs state sits in a small
  `'use client'` file beside it: the calculator's inputs. A client part gets strings, never a
  function: `Pagination` takes its links as `/search?q=tea&page={page}`.
- **Forms post to your `action`,** a URL or a React action. The job application posts its CV as
  `multipart/form-data` to a URL with or without a script: until the script runs, `FileUpload` is
  the browser's own file input. The form sends one `cv` entry. Check the file's type and size again
  on your server: `accept` and the 5 MB limit are only the browser's, and without a script the 5 MB
  limit is not checked at all. Your server also drops a send whose `website` (the honeypot) is
  filled in.

```tsx
// app/error.tsx in Next.js: the error page with a retry
'use client'
import { Button } from '@emilirgi/ui'
import { ServerErrorPage } from '@/recipes/server-error'

export default function Error({ reset }: { reset: () => void }) {
  return <ServerErrorPage retry={<Button onPress={reset}>Try again</Button>} />
}
```

The pages set no HTTP status: send 500 from the error page's route, and serve the maintenance page as
a static file with `503` and `Retry-After` while you work.

## Looks

A look is a prop, with today's look as the default; the root carries it as a data attribute, so
your CSS can target it too.

| Component                              | Prop                       | Looks                         |
| -------------------------------------- | -------------------------- | ----------------------------- |
| `Card`, `LinkCard` and the ready cards | `variant` (`data-variant`) | `outline`, `filled`, `raised` |
| `Tabs`                                 | `variant` (`data-variant`) | `underline`, `pills`          |
| `Table`                                | `density` (`data-density`) | `comfortable`, `compact`      |
| `EmptyState`                           | `size` (`data-size`)       | `compact`, `default`, `page`  |
| `AppShell`                             | `navVariant`               | `plain`, `inset`              |

The ready-made cards put parts together: `StatCard` (a `Stat` with an icon and a link at its foot),
`ProfileCard` (`stacked` or `row`), `SettingsCard` (a setting and its control; `tone="danger"`) and
`ListCard` (a few rows and "See all"). `CardHeader` and `CardFooter` line up with the card's
`padding`.

## Dark mode

Put `class="dark"` (or `data-theme="dark"`) on `<html>`, or on any element. Everything inside it
switches. `data-theme="system"` follows the device's setting in CSS alone: it needs no script and
changes when the device does. `data-theme="light"`, or nothing, is light.

The dark theme is one neutral charcoal: the ground `#202023`, raised surfaces `#2a2a2e`, text
`#f4f4f5` and secondary text `#a1a1aa`, with lines and quiet fills drawn from the text colour. The
orange action is the same in both modes. To change it, re-point `--color-bg` and `--color-surface` in
the dark blocks, as [Your brand](#your-brand) shows for the action, and run `npx ui-contrast` on your
file.

To let visitors choose, keep the choice in a cookie and render `<html data-theme>` from it, so the
first paint is already right. `ThemeSwitch` starts from that attribute and posts each choice:

```tsx
// app/layout.tsx
import { cookies } from 'next/headers'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const saved = (await cookies()).get('theme')?.value
  const theme = saved === 'light' || saved === 'dark' ? saved : 'system'
  return (
    <html lang="en" data-theme={theme}>
      <body>{children}</body>
    </html>
  )
}
```

```ts
// app/actions.ts
'use server'
import { cookies } from 'next/headers'

export async function saveTheme(formData: FormData) {
  const theme = formData.get('theme')
  if (theme !== 'system' && theme !== 'light' && theme !== 'dark') return
  const jar = await cookies()
  jar.set('theme', theme, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' })
}
```

Then `<ThemeSwitch action={saveTheme} defaultValue={theme} />` in the footer, with the theme you
rendered on `<html>`, so the right button is pressed before the page's script runs, and without it.

With a server function (or a URL) as `action` the switch works before the page's script runs.
Kept in the browser instead (`onChange={(t) => localStorage.setItem('theme', t)}`), the server
can't know the choice: the page shows the device's theme until your script calls
`applyTheme(saved)`.

## Touch screens

On a touch screen (`pointer: coarse`) every control outside running text takes a finger: 44px or
more. Buttons, fields and rows grow. A control that stays small to the eye (a breadcrumb link, a
tag's Remove, a toast's action, a standalone arrow link) gets an invisible 44px touch area centred
on it instead, so nothing around it moves. Your own small controls can use the same `touch-target`
class. A link inside a sentence stays the height of its line.

## Your brand

Re-point a few role colours in your own CSS, after the package's stylesheet. Set both modes:

```css
:root {
  --color-action: var(--color-sky-700);
  --color-action-ink: #ffffff;
}
.dark,
[data-theme='dark'] {
  --color-action: var(--color-sky-400);
  --color-action-ink: #202023;
}
@media (prefers-color-scheme: dark) {
  [data-theme='system'] {
    --color-action: var(--color-sky-400);
    --color-action-ink: #202023;
  }
}
```

The last block is for `data-theme="system"` on a dark device; leave it out if you don't use
`system`.

A brand ground (`Closing ground="brand"`, `ActionBand ground="brand"`, the `AnnouncementBar`, or
the `ground-brand` class on any box) paints the box in `--color-action` and its words in
`--color-action-ink`, and swaps the two colours on the buttons inside it. The pair is the one your
buttons already use, so the contrast check covers it.

You can also change the grounds (`--color-bg`, `--color-surface`), the lines, the radii
(`--radius-control`, `--radius-box`, `--radius-panel`) and the fonts (`--font-sans`,
`--font-display`). The status colours (`danger`, `success`, `warning`, `info`) stay the package's,
so an error looks like an error in every product.

Then check your theme:

```bash
npx ui-contrast app/theme.css
```

It checks every colour pair the components draw, in light and dark:

- text on the grounds, and on the status tints an `Alert` or a `Callout` is painted with: 7:1
- secondary and action text: 4.5:1
- control borders and the focus ring: 3:1

If a pair fails, it names the pair and exits with 1, so it can run in CI.

## Motion

Hover steps, presses, overlays and toasts animate from `motion.css`, which `styles.css` includes,
and so do the folding menu's width and the `SaveBar` rising into view.

- Reduced motion: when the visitor's system asks for it, nothing moves.
- One page or the whole app: `<html data-motion="off">`.
- No motion at all: import `tokens.css` and `base.css` instead of `styles.css`.

## Links and your router

Links (`ButtonLink`, `TextLink`, `LinkCard`, menu items and so on) are React Aria links. The site
parts that send no script (`SiteFooter`, `PageTop`'s trail, `PostList`, `PostPager` and the like)
render plain `<a>` links, which load the next page as the browser does. To navigate with your
framework's router, wrap the app once:

```tsx
'use client'
import { RouterProvider } from '@emilirgi/ui'
import { useRouter } from 'next/navigation'

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  return <RouterProvider navigate={router.push}>{children}</RouterProvider>
}
```

You can also give the button look to your framework's own link:

```tsx
import Link from 'next/link'
import { buttonProps } from '@emilirgi/ui'

;<Link href="/pricing" {...buttonProps({ variant: 'secondary' })}>
  See the pricing
</Link>
```

## Toasts

Mount the region once, near the root, then call `toast()` from anywhere:

```tsx
import { ToastRegion, toast } from '@emilirgi/ui'

;<ToastRegion />
toast({ title: 'Saved', description: 'Your changes are live.', tone: 'success' })
```

- A toast leaves after 5 seconds, and its timer pauses while the pointer or focus is on it.
- An error toast, or one with an action button, stays until someone closes it.

## Content security policy

Some components write a `style` attribute:

- CSS variables: `Section` its height, `Photo` its crop, and React Aria a `SideNav` item's indent
  and a table row's level.
- Positions: `ProgressBar` and `Meter` (so `UsageMeters`) their fill's width; `Slider` and `RangeSlider` their fill and
  thumbs (`left`, `width`, `transform`, `touch-action`).
- `BeforeAfter` its photos' split (`--split`) and its track's `touch-action`.
- React Aria's native inputs inside `Checkbox`, `Radio`, `Switch`, `Slider`, `RangeSlider`,
  `TimeSlots`, `RatingInput` and `ProductHeader`'s options, hidden from sight with `position`,
  `clip`, `width` and the like; `display` in a few collections.
- The date and time fields: each segment's `caret-color` and `unicode-bidi`, and React
  Aria's hidden input for autofill (`top`, `left` and the hiding properties). The calendars, the
  `Schedule` grid and the other site parts write none: `Schedule` places its sessions with
  attributes that `site.css` styles.
- The app's lists and panels: `ListView` and `DataTable` their box's height with `height`
  (`--list-height`, `--table-height`), React Aria a `Tree` item's level, a resizable table its
  `table-layout`, column widths and its handles' `touch-action`, the selection checkboxes' hidden
  inputs, `Wizard` its panel's size (`--tab-panel-width`, `--tab-panel-height`), and `AppShell`
  the open inspector's width (`--inspector-w`).
- `CodeBlock`'s `html` from Shiki: its colours (`color`, `--shiki-dark`).
- `FileUpload` without `name`: React Aria's file input (`display: none`) and the drop zone's hidden
  button. With `name` the server sends the browser's own file input and the drop zone comes with the
  script, so that HTML has no `style` attribute. `ColorField` each
  swatch's `background-color` and `forced-color-adjust`; a `HoverCardTrigger`'s link or button
  `-webkit-touch-callout` and `-webkit-user-drag`. Long lists place their rows after the page runs,
  so those styles never reach the server's HTML.

In server-rendered HTML a policy needs `style-src-attr 'unsafe-inline'` (or `style-src
'unsafe-inline'`) for those to apply; without it the hidden inputs show beside their controls.
Styles set after the page runs go through the DOM, which a policy doesn't block. The package loads
nothing from the network and runs no inline scripts. `FileUpload`'s `previews` and `AvatarField`'s
preview show images from `blob:` URLs: allow `img-src blob:` to use them. The account forms write no
`style` attribute: their checkboxes are native. A `<script type="application/ld+json">` with
`jsonLd`'s text is data the browser never runs.

## Links from data

React replaces a `javascript:` URL in a link's `href` with one that does nothing. `toIcs` and the
calendar links leave out an event `url` that isn't `http(s)` or a path. React Aria's rows
(`SideNav` items, and `Table` rows and `Tag`s with `href`) open their link themselves, so the package
does the same for them, and `Quote` drops such a `cite`. Other schemes pass through: check links that come from your users before you render them. Search hits, status updates and change notes are text: the package
never renders HTML from them.

## Develop

```bash
npm install
npm run storybook     # docs and every component state on http://localhost:6006
npm run check         # typecheck, lint, format, tests, contrast, build, package lint, size
npm run check:full    # plus the Storybook build and the real-browser accessibility sweep
npm run changeset     # describe a change for the next release
```

## Licence

MIT
