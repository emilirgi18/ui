# SDE: wave-2

**Date:** 2026-12-12 · **Branch:** `wave-2`

## W0
- **T0.1:** the layer rule is a lint rule (`eslint.config.js`, `no-restricted-imports` per folder,
  ADR-012). Proved on a scratch file: `navigation → data/Badge` and `forms → overlays/Dialog` fail,
  `navigation → overlays/Dialog` passes. The whole repo passes.
- **T0.2 spike** (scratch tests, deleted):
  | Question | Answer |
  |---|---|
  | TableFooter beside detail rows | Works with our `Table` and `Row`: `<tfoot role="rowgroup">`, body keeps its detail row. Footer rows inherit Row's hover and selection classes, so `TableFooter` turns those off |
  | Slider in server HTML | React Aria writes `style` on the track (`position`, `touch-action`), each thumb (`left: N%`, `transform`) and the hidden range input (visually hidden). Goes on the README's CSP list |
  | Meter in server HTML | No `style` from React Aria; our fill sets one, as ProgressBar |
  | SegmentedControl in server HTML | `ToggleButtonGroup` single selection renders `role="radiogroup"` with `role="radio"` buttons; `SelectionIndicator` renders a plain `div` inside the chosen one, no `style` |
  | Palette in our modal | `Autocomplete` + `SearchField` + `Menu` inside `ModalOverlay`/`Modal`/`Dialog`: the input takes focus; `useFilter({ sensitivity: 'base' }).contains` matches "cafe" to "Café menu"; the filter's third argument is the node, so `node.value` gives keywords; the first Escape clears the text, the second closes |
  | ActionBar's observer | Standard `IntersectionObserver`; checked in Chromium with its story (W5) |
- **Found in passing (pre-existing):** React Aria's visually hidden inputs carry inline styles in
  server HTML, so the README's CSP list likely misses v1's Checkbox, Radio and Switch too. To check
  and fix in T7.1.

## W1–W3 (built)
- **W1:** `Kbd` (server-safe), `ToggleButton` (chosen = the ink-on-ground pair, the strongest
  checked contrast), `Toolbar` with `ToolbarGroup` and `ToolbarSeparator`. React Aria's toolbar does
  not pass its direction to a separator, so our `Toolbar` provides it through a small context.
  `lib/platform.ts` (`isApple`), icons `PlusIcon`, `ArrowUpIcon`, `ArrowDownIcon`.
- **W2:** `ComboBox` (Select's popover and rows; `ComboBoxItem` and `ComboBoxSection` are Select's),
  `NumberField` (step buttons out of the Tab order, React Aria's), `Slider` and `RangeSlider` on one
  internal base, `SegmentedControl` (`ToggleButtonGroup` → `radiogroup`; the pill slides by its CSS
  transition on `translate`, which React Aria's shared-element code relies on).
  - **Deviation:** React Aria's group takes focus like a toolbar: the first Tab lands on the first
    option, not the chosen one. Kept (ADR-001: focus is React Aria's).
  - The test setup stubs `Element.getAnimations` (jsdom has no Web Animations).
- **W3:** `Stat` (server-safe), `Meter`, `TagGroup` and `Tag`, `TableFooter` (rows in it drop
  hover, selection look, `href` and `detail` through a footer context).
  - **Deviation:** the Meter's normal fill is `muted`, not `action`: with an orange action colour,
    normal and warning looked the same.
  - **Deviation:** only Tag needs `safeHref`. React Aria writes `data-href` only for Tag, GridList
    and Table rows; ListBox and Menu items render real `<a>`, which React guards.
- **Bug found and fixed (pre-existing, v1):** focus rings never drew. Tailwind v4's `outline-none`
  sets `--tw-outline-style: none`, which `outline-2` reads. `focusRing` and `inputStyles` now add
  `outline-solid`; a unit test pins it; a patch changeset says so.

## W4–W6 (built)
- **W4:** `CommandPalette` and `CommandPaletteTrigger` on Autocomplete + SearchField + Menu inside
  Dialog's modal parts. Key hints sit in React Aria's `Keyboard` slot, which describes an item
  (`aria-describedby`) without joining its name. The trigger reads the shortcut through a context
  and shows ⌘ or Ctrl after mount (`useSyncExternalStore`, Ctrl on the server).
  - **Deviation:** the palette uses React Aria's `SearchField` with its own look (not ours from
    `forms`), so the layer rule holds; Escape clears, then closes, as the spike showed.
- **W5:** `BottomNav` (`currentItemId` is pure and exported from the module for tests) and AppShell's
  `bottomNav` slot (`main` padded under 768px). `ActionBar` reads its watch through
  `useSyncExternalStore` over one IntersectionObserver: the hooks linter rejects a synchronous
  setState in an effect, and the store keeps server and first render the same (hidden when there
  is something to watch). Closing's button gained `data-slot="closing-action"` so it can be watched.
  - The current tab's colour is chosen in code: `hovered:text-ink` beat `aria-[current]:text-action`.
- **W6:** the 11 server-safe blocks and `Hours`.
  - **Deviation:** PhotoBand bleeds with `100vw` and `margin-inline: calc(50% - 50vw)`; site.css
    gives its Section `overflow-x: clip`, so a classic scrollbar can't cause sideways scroll (checked
    at 1440 with a 15px scrollbar: the band is clipped 7.5px each side, no scroll).
  - **Deviation:** PhotoBand is 16:9 from 640px (the spec named only 21:9 and 4:5; 4:5 at tablet
    width is taller than a screen).
  - **Deviation:** ComparisonTable takes `caption: string` (the frame's name) and a `hideCaption`
    flag; a group's title is `scope="rowgroup"`. The frame is `relative`: without it the
    visually hidden "Included" texts (absolutely positioned) widened the page to 589px at 390.
  - Hours: special days show after load too (the window depends on today); times use two-digit
    hours when the locale's clock is 24-hour ("08:00"), else the locale's own ("8:00 AM").
- **Checked in Chromium (Storybook):** every new story at 1440 and 390 for sideways overflow (none
  after the table fix), bars at 390 and 820, palette at 375 in dark, light and dark looks.
  - The browser pane ran hidden, which throttles animations and observers; timings seen there
    (a slow close, a late observer) were re-checked with motion off or a longer wait.

## W7 (release prep, built)
- **T7.1 server render:** `server-render.test.tsx` renders every wave 2 part (plus v1's Checkbox,
  Radio and Switch) with evil hrefs where a part takes one. It pins, part by part, the inline style
  properties each writes, checks no runnable `javascript:` URL, and that Hours' status line, the open
  palette and a shown ActionBar stay out of server HTML (the bar renders `inert`).
  - **Confirmed v1 gap:** React Aria's hidden inputs in Checkbox, Radio, Switch, Slider and
    RangeSlider write `position`, `clip`, `width` and the like inline. Without `'unsafe-inline'` for
    style attributes they show beside their controls. The README's CSP section now lists every
    inline style and names `style-src-attr`.
  - **Found:** `Quote` passed a `javascript:` `cite` straight into `<blockquote cite>` (React guards
    `href`, not `cite`). Quote now drops such a source from both the attribute and the name's link.
  - The jsdom link test now covers Tag (`data-href`, through `safeHref`), palette items and ComboBox
    rows (real `<a>`, React's guard).
- **T7.2:** README (component table, blocks and ActionBar, `bottomNav`, CommandPalette in the
  header, CSP, links from data), three size lines (form trio 70.6/80 kB, palette 52.1/60 kB,
  server-safe blocks 22.5/26 kB), minor changeset `wave-2.md` beside the patch `focus-ring-visible.md`.
  - **Deviation (reverted):** a `--bar` rule so phone sections clear the ActionBar pushed the hero
    to 1.05 screens at 390 and added 69px under every section. ActionBar's own spacer already keeps
    the footer clear, so the rule was dropped (`be97408`).
- **T7.3 `check:full`:** green. Fixes it needed: a disabled Slider faded its label and value to 50%
  (axe contrast), now only the track fades; the palette's Open story rendered nothing into the story
  root (its dialog portals out), so the sweep timed out without naming it; the story now renders its
  trigger and the sweep names a story that renders nothing.
- **Found in review:** the palette's Ctrl K did nothing on a Cyrillic or Greek layout (`event.key`
  is another letter). It now compares the physical key when the typed key is not a Latin letter and
  the shortcut's is (`e00d772`); Latin layouts, Dvorak included, still match the letter typed.

## Totals
181 tests (125 before wave 2), 74 stories (54 before) × 2 themes with 0 axe violations, check-dist
41 client / 55 server-safe modules with every export present, every size budget met. No dependency
added. Tech debt: none new; the phone keyboard over a field under a fixed bar is unverified (QA).
