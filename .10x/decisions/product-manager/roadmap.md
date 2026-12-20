# Roadmap after 0.4.0 (waves 7–11)

**Decided:** 2026-12-20, by the owner ("Yes add them and lets get started"), from a gap review of
what React Aria 1.23 offers and what the package exports (117 app parts, 47 site parts). Each wave
still gets its own brainstorm, spec and approval; this file says what goes where, not how.

The dates parts have been on every spec's "After that" list since wave 2; they moved back because
the owner chose ready-made variants (wave 3) and then the site side (waves 4–6).

## Waves

| Wave | Theme | Where |
|---|---|---|
| W7 | Dates and booking | A new `@emilirgi/ui/dates` entry (the date parts add about 33 kB brotli; the all-app budget is 150 kB, 133 used) |
| W8 | App data and input | Main entry |
| W9 | Shop and places | `/site` |
| W10 | Docs, help and updates | `/site` |
| W11 | Accounts and onboarding | Main entry |
| Charts | Bar, line, area, sparkline, each with a data table and keyboard focus | Its own `/charts` entry, after W8 |
| Recipes | Pages from parts that exist: a story and a README recipe, no new part | Any wave |

## What goes where

### W7: dates and booking
- App: DateField, TimeField, DatePicker, DateRangePicker, Calendar, RangeCalendar, TimeSlots.
- Site: a booking section (a day, a slot, a short form), a schedule or agenda (tracks, rooms), an
  event header, a course or class list.
- From the set-aside list: add to calendar (an `.ics` link plus plain Google and Outlook links, no
  outside script), an event calendar month view (EventList stays the default), spam protection (a
  hidden honeypot field the app checks; no captcha).
- Chore: move off React Aria's deprecated `Checkbox`, `Radio` and `Switch` (to `CheckboxField` +
  `CheckboxButton` and the like); the package's own API stays.

### W8: app data and input
- FileUpload, TagInput, Stepper (Wizard and ProgressList), ListView (GridList), Tree, DataTable
  (sort, filter, column resizing, long lists), reorder by drag with a keyboard way, the React Hook
  Form adapter, HoverCard (PreviewTrigger), Sheet.
- From the set-aside list: a "More" menu for Toolbar; a colour field with preset swatches (the full
  wheel only if an app needs it); a right-hand inspector sidebar, resizable with a keyboard way.

### W9: shop and places
- Product grid, product header (gallery, options, colour swatches, price, add to cart), cart and
  order summary (the package takes no payments), menu or price list, locations.
- From the set-aside list: star ratings (a display that requires the count and source, and a
  five-star radio input for reviews); a row of photos you scroll yourself (snap points, back and
  next buttons, never moves on its own); a phone frame for AppFrame. A before/after slider is
  decided in W9's brainstorm.

### W10: docs, help and updates
- Docs layout, code block with a copy button (takes highlighted HTML), callouts in Prose, help
  centre home, "Was this helpful?", changelog, status board, language and region switch, light
  and dark switch, site search.
- From the set-aside list: numbered pages for posts; cookie settings by category (the choice goes
  to the app's action, as today); structured data as helpers that return JSON (the app writes the
  script tag); share (copy link, the phone's share sheet, plain links; no outside scripts); tag
  links that also filter in place.

### W11: accounts and onboarding
- Sign-in and sign-up layout, PasswordField, OneTimeCode, onboarding checklist, account and billing
  pages, team members and invites.

### Recipes
About, services, coming soon, thank you, error 500 and maintenance, search results, author page,
job detail, sitemap, accessibility statement, integrations directory, press, trust and compliance,
pricing calculator, a grid of up to about nine quotes (no wall, no marquee), a job application form
(ContactForm + FileUpload, after W8; the app stores CVs, never the package), breadcrumbs on site
pages.

### Later, only if an app asks
Comments, display only (a thread and a reply form that posts to the app).

## Kept out (and why)
| Item | Why |
|---|---|
| Timed tabs, marquees, slideshows that move by themselves | WCAG 2.2.2; people lose their place |
| Parallax and scroll reveal | Motion sickness; content hidden until scrolled breaks find-in-page and print |
| A header that hides on scroll | Jumps under the finger, can hide the focused item (WCAG 2.4.11); the header already turns solid |
| Menus that open on hover | Open by accident; hard on touch and keyboard |
| Video with sound that plays by itself | WCAG 1.4.2 |
| The package sending or storing data, setting cookies or an HTTP status | It stays a UI package: no backend, no personal data to secure |
| A vertical slider | Rarely needed |
