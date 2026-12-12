# Senior Engineer: wave-2

**Date:** 2026-12-12

## Approach per task
- **T0.1 lint:** `no-restricted-imports` with `patterns` per folder in `eslint.config.js`:
  foundations may import no other component folder; forms may add `../overlays/Popover.js` and
  `../overlays/styles.js`; navigation may add those and `../overlays/Dialog.js` (Drawer);
  overlays, feedback and data nothing beyond foundations. Stories and tests are exempt (they
  compose freely).
- **T0.2 spike:** a scratch test renders each candidate with `renderToString` and lists `style=`
  attributes; a scratch story checks TableFooter beside a `Row detail` and the palette's Escape
  in Chromium. Answers go to `sde/wave-2.md`; the scratch files are deleted.
- **T1.1:** ToggleButton reuses `buttonVariants` with a selected look keyed on `data-selected`;
  icon-only mirrors IconButton (`label` required). Kbd is a plain `<kbd>`. `lib/platform.ts`:
  `isApple()` reads `navigator` and is only called in effects.
- **T1.2:** RAC `Toolbar`; `ToolbarGroup` is RAC `Group` with `role="group"`; separator is RAC
  `Separator` with the vertical orientation set from the toolbar's.
- **T2.1 ComboBox:** mirror `Select.tsx` (Field parts, `surfaceStyles`, `listItemStyles`), input
  styled with `inputStyles`, the chevron a RAC `Button`. `defaultFilter` from
  `useFilter({ sensitivity: 'base' }).contains`. Empty state through `allowsEmptyCollection` and
  `renderEmptyState`.
- **T2.2 NumberField:** RAC `NumberField` > `Group` > [Button slot="decrement"] Input [Button
  slot="increment"]; `isWheelDisabled` true; steps 44px on coarse pointers.
- **T2.3 Slider:** one internal `SliderBase` renders label, output, track, fill and thumbs from
  RAC's render props (`state.getThumbPercent`); `Slider` and `RangeSlider` wrap it with typed
  values. Fill from the first to the last thumb's percent.
- **T2.4 SegmentedControl:** RAC `ToggleButtonGroup selectionMode="single"
  disallowEmptySelection`; each segment a RAC `ToggleButton` with a `SelectionIndicator` inside;
  `selectedKey` mapped to a one-item `Set`.
- **T3.1:** Stat is markup; Meter reuses ProgressBar's track classes through a shared constant in
  `feedback/`.
- **T3.2:** RAC TagGroup > Label, TagList, Tag; the remove button is RAC `Button slot="remove"`;
  `href` through `safeHref`.
- **T3.3:** export a styled `TableFooter` from `Table.tsx`; footer rows use the same `Row` and
  `Cell` (no `detail` there: typed out).
- **T4.1:** RAC `ModalOverlay` and `Modal` with the Dialog's classes, a RAC `Dialog` labelled
  "Command palette", inside it `Autocomplete` > `SearchField` (our own look) + `Menu` with
  `MenuSection`s and `Header`s; `renderEmptyState` for no results.
- **T4.2:** a `useEffect` keydown listener (`mod+k` parsed once); trigger is a RAC `Button` that
  sets the open state through a small context or props.
- **T5.1:** pure `currentItem(items, href)`; RAC `Link`s; the More slot a RAC `Button` calling
  `openNav`. AppShell renders `bottomNav` after `main` and adds the bottom padding class.
- **T5.2:** a client component with `useEffect` + `IntersectionObserver`, `inert` as a boolean
  attribute (React 19 supports it), CSS transform for the slide in `motion.css`.
- **T6.x blocks:** server-safe markup with Tailwind utilities on the Grid; no hooks. Hours:
  `hours.ts` (pure) + `Hours.tsx` (`"use client"`, `useSyncExternalStore` minute clock).
- **T7.x:** extend `server-render.test.tsx` (one entry per new part, the style list),
  `app-navigation.test.tsx`'s javascript: URL test (Tag, palette, ComboBox), README sections.

## Tricky parts
- **Palette Escape:** SearchField clears on Escape and may stop it; the dialog must close on the
  second Escape (spike).
- **Slider in SSR:** React Aria positions thumbs with inline `left`; acceptable, listed in README.
- **Hours across midnight:** a range ending before it starts belongs to two dates; `statusAt`
  checks yesterday's late range first.
- **PhotoBand bleed:** negative margins from the wrap's gutter variables, never `100vw`.
- **ActionBar and the SiteHeader sheet:** z-index below the sheet's; the sheet's open state hides
  the bar through CSS (`:has()`), not JavaScript coupling.
