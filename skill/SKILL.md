---
name: emilirgi-ui
description: Build pages and apps with @emilirgi/ui, the React Aria component library styled with Tailwind 4 tokens (app parts, page sections in /site, charts in /charts, account forms). Use when code imports @emilirgi/ui, when adding a page, form, dashboard, chart or site section to a project that has it installed, or when choosing which of its parts fits a need.
---

# Building with @emilirgi/ui

The package has about 300 parts. Most mistakes are not in the props (the types document every one)
but in what the types can't say: which part already exists, where it may render, and what it
already brings. Read this page before writing UI with the package, and check the result against it.

## Find the part, then read its props

1. Look the need up in [parts.md](parts.md): every part by import path and group, with its first
   line, and `(browser)` on the parts that run in the browser. Use the part that exists. A pricing
   table, an FAQ, a cookie bar, a cart, opening hours, a sign-in form or a chart are all in it;
   don't build your own.
2. Read its props in its installed types, `node_modules/@emilirgi/ui/dist/**/<Part>.d.ts`
   (`dist/foundations/Button.d.ts`, `dist/site/Pricing.d.ts`). Every prop has a doc comment that
   says what it does, its values and any default.
3. For a longer how-to (dark mode with a cookie, a brand, charts, account forms, the content
   security policy), read the installed `node_modules/@emilirgi/ui/README.md`.

parts.md comes with the package version that wrote it. If this file is a copy rather than a link,
read `node_modules/@emilirgi/ui/skill/parts.md` instead, which matches what is installed.

## Set up once

- In the stylesheet that imports Tailwind:

  ```css
  @import 'tailwindcss';
  @import '@emilirgi/ui/styles.css';
  @import '@emilirgi/ui/site.css'; /* only with parts from @emilirgi/ui/site, after the others */
  @source '../node_modules/@emilirgi/ui/dist'; /* relative to this file */
  ```

  Without the `@source` line every part renders unstyled. `styles.css` already takes in the
  account parts' CSS and the motion.

- `<ToastRegion />` once near the root, if anything calls `toast()`.
- `RouterProvider` once in a client file, with the framework's `navigate` (Next.js:
  `router.push`), so the package's links use the router.
- Dark mode is an attribute: `data-theme="light" | "dark" | "system"` (or `class="dark"`) on
  `<html>`, rendered on the server from a cookie. `ThemeSwitch` posts the choice.

## Server and browser

- Pages are Server Components. The layout, type and most site parts render there; the parts
  marked `(browser)` in parts.md carry `'use client'` themselves.
- Don't add `'use client'` to a file just because it uses a part. Add it only when the file itself
  has state or effects, or passes a function.
- A part given a function (a render prop, `onPress`, `onChange`, a chart's `format` function)
  must be used from a Client Component. From a server page, pass data: a link pattern
  (`Pagination`'s `/search?q=tea&page={page}`), `Intl` options for a `format`, plain strings for
  `labels`.

## The words

- Every word a part writes or reads out is a prop or sits in its `labels`, plain strings with
  `{placeholders}`. The defaults are English. For another language pass `labels`, and pass
  `locale` (the default is `en-GB`).
- Dates and times: pass ISO strings (`'2027-03-12'`, `'2027-03-12T09:30'`) and the `timeZone` they
  belong to (a venue's IANA zone for `Hours`, `EventList` and the like; UTC where a part says it is
  the default), so the server's HTML and the browser agree.
- Don't hide, replace or add a part's words with CSS.

## What the parts already bring

- **Landmarks.** `SiteHeader` is the `<header>`; `SiteFooter`, or `Closing` with one inside, is
  the `<footer>`; `AnnouncementBar` is an `<aside>` named by its `label`. `Section` is a `<section>`:
  name it with `aria-labelledby` pointing at its `SectionHead`'s `id`. Don't wrap any of them in
  another landmark or section.
- **Headings.** A page has one h1: a hero's `title`, or a `<Heading level={1}>` in `PageTop`.
  `SectionHead` writes the section's h2,
  and the blocks inside a `Section` (`FeatureGrid`, `Pricing`, `FAQ`, `Steps`...) bring no section
  and no h2: their own headings start at h3. Straight under the h1 they take `titleLevel={2}`.
- **Room under the fixed header.** `Section`, `PageTop` and the heroes keep clear of `SiteHeader`
  themselves. A page that starts with another part (`DocsLayout`, `HelpHome`, `ProductHeader`)
  gives its first block the `below-header` class. Never write the header's height as padding.
- **A page without a hero** starts with `PageTop`: its breadcrumb `trail`, then your h1.
- **Touch.** Controls are 44px on a touch screen already. Give a small control of your own the
  `touch-target` class.

## Forms

- Forms post to `action`: a URL (with `method`) or a server function. They work before the page's
  script runs. Pass your hidden fields (a CSRF token) in `formFields`, and your server's answer
  back as `message`, `tone` and `errors` (by field name).
- The browser's checks are only a convenience. Check again on the server with the package's
  helpers, which are server-safe: `checkFiles` and `formatFileSize` for uploads, `cleanCode` for
  one-time codes, `unmetRules` for password rules. Drop a send whose `Honeypot` field is filled in.
- The package never signs anyone in, keeps a session, sends an email or reads a card. That stays
  the app's.

## The look

- Colour with the role tokens, never palette colours: `text-ink`, `text-muted`, `bg-bg`,
  `bg-surface`, `border-line`, `bg-action text-action-ink`, and `danger`, `success`, `warning`,
  `info` for status. Type with the scale: `text-body`, `text-small`, `text-label`, `text-lead`,
  `text-h1` to `text-h3`. Then dark mode and a brand work without extra work.
- A brand re-points CSS variables (`--color-action`, `--color-action-ink`, grounds, radii,
  fonts) in both modes, and `npx ui-contrast <file>` checks the pairs.
- A part's look is a prop (`variant`, `size`, `density`, `tone`, `ground`), not new CSS.
  `className` merges with the part's own classes; use it for placement (margins, grid columns), not
  to restyle.
- An article's HTML goes in `Prose`. Parts inside it keep their own look and the text they hold
  takes Prose's, told apart by `data-slot` on a part's outer element: give one to a component of
  your own that must keep its look inside `Prose`, and `data-prose-text` to its text box.
- Motion comes from the package; `<html data-motion="off">` switches it off.

## Charts (`@emilirgi/ui/charts`)

- Pass the rows as they are, naming fields: `x="week"`, `y={['shop', 'app']}`. Give every chart a
  `title` that says what it shows and a `description` with the source.
- `format` and `xFormat` take `Intl` options, which work from a server page; a function only from a
  client file.
- One value axis. Two measures of different size are two charts, `SmallMultiples`, or `index` (each
  series against its own start).
- A series keeps its colour by its key: pin one with `colors`, grey the rest with `highlight`. Past
  `maxSeries` (8) the smallest fold into "Other".

## Links and data

- `buttonProps({ variant })` gives the framework's own link (`next/link`) the button look.
- React drops `javascript:` hrefs, but other schemes pass through: check links that come from
  users before passing them to a part.
- A strict content security policy needs `style-src-attr 'unsafe-inline'`, and `img-src blob:` for
  upload previews (README, "Content security policy").

## Before calling it done

- The page renders without a script (forms post, links land) and with one.
- Tab through it: every control is reachable and named, focus is visible, a dialog takes and
  returns focus.
- Look at it at 390px and 1440px, light and dark, and at 200% text.
- After changing theme CSS, run `npx ui-contrast` on it.
