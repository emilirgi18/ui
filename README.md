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

```tsx
import { Button, Dialog, DialogTrigger, TextField } from '@emilirgi/ui'

export default function Page() {
  return (
    <DialogTrigger>
      <Button>Invite someone</Button>
      <Dialog title="Invite someone">
        {({ close }) => (
          <form onSubmit={close}>
            <TextField label="Email" type="email" isRequired />
            <Button type="submit">Send the invite</Button>
          </form>
        )}
      </Dialog>
    </DialogTrigger>
  )
}
```

## What is in it

| Group        | Components                                                                                                                                                                                                                         |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Foundations  | `Wrap`, `Grid`, `Col`, `Stack`, `Heading`, `Text`, `Label`, `VisuallyHidden`, `Button`, `ButtonLink`, `IconButton`, `ButtonRow`, `TextLink`, `Photo`, `IconTile`, `Mark`, `ArrowIcon`, `Disclosure`, `DisclosureGroup`, `SkipLink` |
| Forms        | `TextField`, `TextArea`, `SearchField`, `Select`, `SelectItem`, `SelectSection`, `Checkbox`, `CheckboxGroup`, `RadioGroup`, `Radio`, `Switch`                                                                                      |
| Overlays     | `Dialog`, `Drawer`, `DialogTrigger`, `Popover`, `PopoverTrigger`, `Tooltip`, `TooltipTrigger`, `DropdownMenu`, `MenuItem`, `MenuSection`, `MenuSeparator`, `MenuTrigger`, `SubmenuTrigger`                                         |
| Navigation   | `AppShell`, `AppHeader`, `SideNav`, `NavMenu`, `NavMenuGroup`, `Tabs`, `TabList`, `Tab`, `TabPanel`, `Breadcrumbs`, `Breadcrumb`, `Pagination`                                                                                     |
| Feedback     | `Alert`, `ToastRegion` with `toast()`, `Spinner`, `Skeleton`, `SkeletonText`, `ProgressBar`, `EmptyState`                                                                                                                          |
| Data display | `Badge`, `Avatar`, `AvatarGroup`, `Card`, `LinkCard`, `Table`, `TableHeader`, `Column`, `TableBody`, `Row`, `RowToggle`, `Cell`, `TruncatedCell`, `DescriptionList`                                                                |
| Helpers      | `cn`, `composeClass`, `focusRing`, `buttonVariants`, `buttonProps`, `RouterProvider`                                                                                                                                               |

### Page sections: `@emilirgi/ui/site`

`Section`, `SectionGroup`, `SectionFill`, `SectionHead`, `RuledList`, `RuledRow`, `TimelineList`,
`SiteHeader` (`centre` or `split`; a word with a `menu` opens a panel of links), `PhotoHero`,
`MediaCard`, `SiteFooter` (`columns`, `dark` or `visit`), `Closing` (the close above a `SiteFooter`). Each section is one or two screens tall, and all of
them share the same left and right edges. They need one more stylesheet, after the others:

```css
@import '@emilirgi/ui/site.css';
```

## An app's frame

```tsx
import { AppHeader, AppShell, SearchField, SideNav } from '@emilirgi/ui'

;<AppShell
  header={
    <AppHeader brand={{ name: 'Acme' }} search={<SearchField aria-label="Search" />} actions={<UserMenu />} />
  }
  nav={<SideNav currentHref={pathname} sections={sections} />}
>
  {children}
</AppShell>
```

The sidebar stands beside the page from 1024px and opens in a drawer under it. The skip link and
`<main id="main">` come with the shell. A table row opens a detail row under it:

```tsx
<Row id={order.id} detail={<OrderLines order={order} />}>
  <Cell>
    <RowToggle />
    {order.number}
  </Cell>
</Row>
```

## Dark mode

Put `class="dark"` (or `data-theme="dark"`) on `<html>`, or on any element. Everything inside it
switches. Your app decides when to set it: a toggle, the system setting or a cookie.

## Your brand

Re-point a few role colours in your own CSS, after the package's stylesheet. Set both modes:

```css
:root {
  --color-action: var(--color-sky-700);
  --color-action-ink: #ffffff;
}
.dark {
  --color-action: var(--color-sky-400);
  --color-action-ink: #0f172a;
}
```

You can also change the grounds (`--color-bg`, `--color-surface`), the lines, the radii
(`--radius-control`, `--radius-box`, `--radius-panel`) and the fonts (`--font-sans`,
`--font-display`). The status colours (`danger`, `success`, `warning`, `info`) stay the package's,
so an error looks like an error in every product.

Then check your theme:

```bash
npx ui-contrast app/theme.css
```

It checks every colour pair the components draw, in light and dark:

- text on the grounds: 7:1
- secondary and action text: 4.5:1
- control borders and the focus ring: 3:1

If a pair fails, it names the pair and exits with 1, so it can run in CI.

## Motion

Hover steps, presses, overlays and toasts animate from `motion.css`, which `styles.css` includes.

- Reduced motion: when the visitor's system asks for it, nothing moves.
- One page or the whole app: `<html data-motion="off">`.
- No motion at all: import `tokens.css` and `base.css` instead of `styles.css`.

## Links and your router

Links (`ButtonLink`, `TextLink`, `LinkCard`, menu items and so on) are React Aria links. To navigate
with your framework's router, wrap the app once:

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

A few components set CSS variables in a `style` attribute: `Section` its height, `Photo` its crop,
`ProgressBar` its fill, and React Aria a `SideNav` item's indent and a table row's level. In
server-rendered HTML a policy needs `style-src 'unsafe-inline'` for those to apply. The package
loads nothing from the network and runs no inline scripts.

## Links from data

React replaces a `javascript:` URL in a link's `href` with one that does nothing. React Aria's rows
(`SideNav` items, `Table` rows with `href`) open their link themselves, so the package does the same
for them. Other schemes pass through: check links that come from your users before you render them.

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
