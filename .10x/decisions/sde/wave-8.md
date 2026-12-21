# SDE: wave-8

**Branch:** `wave-8` · **Spec:** `specs/2026-12-20-wave-8-design.md` · **ADR:** ADR-018

## W0: spikes (T0.1–T0.4)

Measured with React Aria 1.23.0 in a throwaway page (React Aria's parts alone, bundled with esbuild)
in Chromium 156 and Firefox 162, and with `renderToString` in Vitest.

- **T0.1 Long lists.**
  - **Server: React Aria's `Virtualizer` renders every row.** 1,000 rows gave 826 KB of HTML with
    3,004 inline `style` attributes (`position`, `top`, `left`, `width`, `height`, `contain` and
    more); a virtual table renders `div`s with grid roles, not `<table>`. **Decision:** a mount gate
    (`useHydrated`, moved from `src/dates/hydrated.ts` to `src/lib`): the server and the hydration
    pass draw the rows that fit `height` (`ceil(height / rowHeight) + 1`, at most 50) as a plain Table
    or GridList in the same box; the Virtualizer takes over after. The box's height is a CSS variable
    written inline on the frame (README's CSP list). The virtual table's rows are positioned by
    `TableLayout`, so its styles can't rely on table layout.
  - **Browser:** 1,000 rows in a 480px box keep 15–16 rows in the page while scrolling; the header
    stays at the box's top; React Aria's load-more row fires at the end of the box (twice when the
    end stays in view: guard with `isLoadingMore`).
  - **Load more without a box misfires:** a GridList in the page's own scroll called `onLoadMore` 5
    times on page load while the list was below the screen, and again on every re-render.
    **Decision (the spec's fallback):** without `height`, the last row is a "Load more" Button
    calling `onLoadMore`; with `height`, React Aria's load-more row. Never called while
    `isLoadingMore`.
- **T0.2 Reordering.**
  - **Pointer press without dragging:** a mouse click on React Aria's drag button (`slot="drag"`)
    runs our `onPress` (`pointerType: 'mouse'`) and starts no drag. **Decision:** the press menu
    lives on the handle itself, opened only for `mouse`, `touch` and `pen` (keyboard and virtual
    presses start React Aria's drag). No separate Move button.
  - **Keyboard:** Enter starts ("Started dragging…" announced) with focus on a drop place; Up and
    Down move between drop places; Enter drops ("Drop complete."); Escape cancels; Tab leaves for
    another drop target. "Insert between Charlie and Delta" reported `{ keys: [Bravo], target:
    Delta, dropPosition: 'before' }`.
  - **Focus after a drop fell to the page body** (the list re-rendered with the moved items).
    **Decision:** ListView, Tree and DataTable remember the moved key and focus its row's handle in
    a layout effect once the new items arrive. A test pins it.
- **T0.3 Sheet, Wizard, HoverCard.**
  - **Sheet:** headless: no size of its own (99px wide at 320). We set the width (100%, at most
    640px centred from 768) and the maximum height. It opens at the first stop (`'50%'`: half the
    sheet showing), focus moves into our Dialog inside `SheetContent`, Escape closes and focus
    returns to the trigger; no sideways scroll at 320. Native scroll snap, styled inline in the
    browser only (overlays don't render on the server). A Close button at the end of the content
    sits below the first stop, so ours is in the sheet's header.
  - **Wizard:** panels with `shouldForceMount` post every step's fields in one form (both steps'
    fields in FormData). Inactive panels get `inert` and `data-inert` but stay visible: our panel
    hides `data-[inert]`. React Aria's `slot="next"` button is disabled until the app marks the step
    done, which tells nobody why. **Decision:** `WizardButtons` renders our own Next, never
    disabled: it awaits `onNext`, marks the step done and moves (our Wizard controls the selected
    step); Previous reads `WizardStateContext`.
  - **PreviewTrigger:** opens on keyboard focus; focus stays on the link.
  - **DropZone** renders a hidden button named "DropZone": FileUpload names it (`labels.drop`).
- **T0.4 Files and sizes.**
  - A hidden `<input type="file">` given files from a `DataTransfer` posts them with `FormData` in
    Chromium 156 and Firefox 162. A synthetic `DragEvent` reached `onDrop` with no file items, so
    drops are tested in jsdom with a mocked `dataTransfer` (React Aria's own test pattern) and by
    hand in the browser.
  - A file input with no files posts one empty entry (name `''`, size 0), as every browser does; the
    README tells servers to skip it.
  - React Aria's side adds about 57 kB brotli to "everything" (esbuild, before the spikes): drag and
    drop 23, the drop zone 14.9, ColorField with swatches 13.3, long lists 10.6. Our parts' own lines
    are measured after each batch.

## W1: input (T1.1–T1.7)

Built: `FileUpload`, `TagInput`, `ColorField` (`src/forms`), `Wizard` with `WizardStepList`,
`WizardStep`, `WizardPanels`, `WizardPanel`, `WizardButtons`, and `ProgressList` with
`ProgressListItem` (`src/navigation`); `useControlled` (`src/lib/controlled.ts`), `FileIcon` and
`GripIcon`. Stories `Forms/FileUpload, TagInput, ColorField` and `Navigation/Wizard, ProgressList`;
tests `file-upload`, `tag-input`, `color-field`, `wizard`; a wave 8 block in the server-render test.

- **FileUpload.** `checkFiles`, `acceptsFile`, `formatFileSize` and `describeAccept` are pure and
  exported. One file by default (a new pick replaces it; the button reads "Choose a file"). Refusals
  read "Only PDF or DOCX files" (not "Not a PDF or Word file": it needs no article), "Too large:
  12 MB, the most is 5 MB", "Only 3 files", "Already added"; listed under the area and announced.
  Required with native validation: the hidden input is `required`; its `invalid` event is cancelled,
  the field shows "Add a file" ("Choose a file" would repeat the button) and focus goes to the
  button — no browser bubble, no console error (Chromium). React Aria's drop zone adds a hidden
  button that also takes pasted files: named "Drop or paste files". The upload's progress bar is
  drawn in the part (React Aria's ProgressBar): the layer rule keeps `forms` out of `feedback`. A
  preview the browser can't decode falls back to the file icon.
- **TagInput.** React Aria's ComboBox reads its children for list items, so with `suggestions` the
  tags sit outside it (a plain label linked by `aria-labelledby`); without suggestions a TextField
  holds everything. `labels.remove` is the verb (React Aria appends the tag's name), as Tag's
  `removeLabel`. A refused word stays in the input for fixing; the reason shows under the field
  until the next keystroke. Required only while there are no tags. **Lint edge added:** `forms` may
  import `data/TagGroup.js` (ADR-018 records it at W5).
- **ColorField.** A React Aria TextField with our hex parsing (`normalizeHex`), not React Aria's
  ColorField: that one reverts bad text on blur, and the spec wants it refused in words. The
  swatches are React Aria's `ColorSwatchPicker`; a hidden input posts `#rrggbb`. Native validation
  shows the refusal on leaving the field or submitting and clears on the next leave, as every text
  field; with `aria` it clears as soon as the text is fixed.
- **Wizard.** Our state: the selected step (`useControlled`) and the steps Next accepted, joined
  with the app's `completedSteps`. Next (ours, never disabled) awaits `onNext`, marks the step done
  and moves; focus goes to the new panel's first heading. The last step's button calls `onFinish`
  or `requestSubmit()`s the wizard's form (so `onNext` can still refuse). React Aria already marks
  the current step (`aria-current="step"`) and reads the others as "Completed" / "Not completed".
  Under 768px the list folds behind "Step 2 of 4: Payments" (a button with `aria-expanded`).
- **ProgressList.** React Aria's, which reads steps as "Completed", "Current" or "Not completed"
  (its own strings; the spec said "Done"). Each step is one image-role element named by its words.
- **Server HTML (CSP list grows):** FileTrigger's input `display: none` and the drop zone's hidden
  button; ColorSwatch `background-color` and `forced-color-adjust`; the wizard's
  `--tab-panel-width` / `--tab-panel-height`; tag cells `display: contents` (already listed).
- **Sizes after W1:** the app set 165.16 kB (was 133.42); its line set to 168 kB, inside the owner's
  210 kB. New lines: FileUpload 42.45 / 45, ColorField with swatches 56.55 / 60, TagInput 68.53 / 72,
  Wizard + ProgressList 44.02 / 47. Projection: W2 adds about 40 kB (drag and drop 23, long lists
  10.6, ours), W3 about 8: close to 210, so measured after each part of W2.
- `npm run check` green: 490 tests (48 new), check-dist 66 client and 91 server-safe modules.

## W2: data (T2.1–T2.6)

Built: `ListView` with `ListViewItem`, `Tree` with `TreeItem`, `DataTable` (`src/data`), the pure
`reorderItems` and `moveTreeItems` (`src/data/reorder.ts`, exported), the internal
`collection-parts.tsx` (move labels and actions, focus after a move, the drop line, the selection
checkbox, `firstRows`) and the internal press menu `HandleMenu` / `DragHandle`
(`src/overlays/HandleMenu.tsx`). Story `Data/ListView, Tree, DataTable`; tests `list-view`, `tree`,
`data-table`; a wave 8 batch 2 block in the server-render test.

- **Reordering.** React Aria's drag and drop with `pointerDragSource: 'handle'`: a pointer drags
  from the grip only; on the keyboard Enter on the grip starts the drag, arrows pick the place and
  Enter drops (checked in Chromium: "Post the parcels" up one place, focus back on its grip). A
  press on the grip without moving opens a menu ("Move up", "Move down", "Move to top", "Move to
  bottom", in a tree "Move out of {parent}"), showing only moves that go somewhere. Every move
  reaches the app as one `ReorderEvent {keys, target, position}`; `reorderItems` and
  `moveTreeItems` apply it to plain arrays and trees.
- **ListView.** React Aria's GridList, stacked rows (44px, 56px with a description or on touch),
  links through `safeHref`, a checkbox in multiple selection, a check mark in single. With `height`
  it scrolls inside its box and renders only the rows in view (React Aria's Virtualizer, after
  hydration); with `onLoadMore` it loads more near the end (with `height`) or shows a "Load more"
  button (without).
- **Tree.** React Aria's Tree: chevrons (`slot="chevron"`, 44px on touch), indent from React Aria's
  `--tree-item-level`, a description joined into the row's name ("Cups 12 items"), drops into a
  folder with `allowsDropInto`, `onLoadMore` on an item loads its children when opened ("Loading
  more…" status).
- **DataTable.** Columns as data (`DataTableColumn`), our Table underneath. Sorting and the search
  run in memory (`sortRows`: numbers, dates, text with a numeric collator, empty last, stable;
  `filterRows`: every word must match, accents folded, so "parnu" finds Pärnu), or the app does it
  (`manualSort`, `manualFilter`). The count reads "24 rows", "4 of 24 rows", "200 of 1,000
  rows" (`total`). Select all selects the rows shown. `height` gives a sticky header and a virtual
  body; `resizableColumns` adds React Aria's column resizers, and a press on one opens "Narrower",
  "Wider", "Reset width". Loading shows skeleton rows with `aria-busy` on the frame.
- **Deviations from the plan:**
  - The press menu lives in `overlays/HandleMenu.tsx`, not `lib/` (the layer rule lets `lib` import
    nothing). **Lint edges added for `data`:** `forms/SearchField`, `forms/Checkbox` (the box's
    look), `overlays/HandleMenu`, `feedback/Spinner`, `feedback/Skeleton`, `feedback/EmptyState`
    (ADR-018 records them at W5). `useHydrated` moved from `dates/` to `lib/hydrated.ts`.
  - Rows use React Aria's Checkbox with our box classes (`checkboxBoxStyles`, exported from
    `forms/Checkbox.tsx` but not from the package): our Checkbox reads a field context, rows
    provide React Aria's selection slot.
  - `dragAndDropHooks` is always passed, with `isDisabled` when there is no `onReorder` or a sorted
    DataTable: adding or removing the hooks between renders breaks React's hook order.
  - Reordering is off while a DataTable is sorted (unless `manualSort`): a move in a sorted view
    has no clear meaning.
  - The no-match button reads "Show all rows" ("Clear search" was taken by SearchField's own clear
    button). `aria-busy` sits on the frame (React Aria's Table drops it). Our `Table` takes a `ref`.
  - The press menu is a React Aria Menu in a Popover without a MenuTrigger, so Escape and choosing
    an item close it by hand; focus goes back to the grip. After a move across levels React Aria
    focuses the moved row a frame later, so the grip is refocused for up to six frames.
  - The width menu calls React Aria's `startResize`, `updateResizedColumns`, `endResize` in turn,
    as a drag does: with `updateResizedColumns` alone a virtual table did not redraw in Chromium
    (cause not pinned down; jsdom can't show it).
  - The DataTable's outer box is `min-w-0`, so in a grid or flex parent it scrolls inside its frame
    instead of widening the page (found at 1024 in Storybook).
- **Server HTML (CSP list grows):** `--list-height`, `--table-height`, React Aria's
  `--tree-item-level` and `--table-row-level` (listed since wave 1), the selection checkboxes'
  hidden inputs, and on a resizable table `table-layout` and the resizers' `touch-action`. The
  long views send their first screen: ListView `min(50, ceil(height / 44) + 1)` rows, DataTable by
  48px rows (40 compact). In the browser the Virtualizer writes its own position styles after
  hydration (not in the server HTML).
- **Checked in Chromium (Storybook):** pointer and keyboard drag, the menu (Escape, choose, focus),
  a move out of a folder, lazy months, search and count, load more to 400 of 1,000 with the header
  held, a width drag and the width menu; no sideways scroll at 1024, 390 and 320; axe clean in
  light and dark on the three stories. A hidden Browser pane pauses CSS animations, so the menus
  were checked with `data-motion="off"`.
- **Sizes after W2:** the app set 189.76 kB (was 165.16); its line set to 192 kB, inside the owner's
  210 kB. New lines: ListView 90.45 / 93, Tree 84.68 / 88, DataTable 112.21 / 115 (each alone
  carries React Aria's collections, drag and drop, Virtualizer and Menu; together they add 24.6 kB
  to the app set). W3 is projected at about 8 kB.
- `npm run check` green: 523 tests (33 new), check-dist 71 client and 92 server-safe modules.

## W3: overlays and layout (T3.1–T3.4)

Built: `HoverCard` with `HoverCardTrigger`, `Sheet` with `SheetTrigger` (`src/overlays`);
`ToolbarAction` and Toolbar's `overflow="menu"` with a More menu (`src/foundations`); AppShell's
inspector sidebar (`inspector`, `inspectorLabel`, `inspectorOpen` / `defaultInspectorOpen` /
`onInspectorOpenChange`, `inspectorWidth` / `defaultInspectorWidth` / `onInspectorWidthChange`,
`inspectorLabels`) with `InspectorButton` (`src/navigation/Inspector.tsx`). Stories
`Overlays/HoverCard and Sheet`, `Foundations/Toolbar More menu`, `Navigation/Inspector`; tests
`sheet` (Sheet and HoverCard), `toolbar-overflow`, `inspector`; a wave 8 batch 3 block in the
server-render test.

- **HoverCard.** React Aria's preview trigger (delay 600ms, close 200ms): it opens on pointer hover
  and on keyboard focus after the delay, Tab moves into it, Escape closes it. The trigger must be a
  React Aria Link or Button (our TextLink is). A Popover, no Dialog inside, so the card is a named
  region next to its trigger; nothing in it may be the only way to an action (README, W5).
- **Sheet.** React Aria's Sheet (1.23): bottom (default), top, start and end; `snapPoints` (the body
  scrolls only at the last stop), swipe or scroll down to dismiss unless `isDismissable={false}`, a
  title, a Close button (44px on touch) unless `showClose={false}`, a pinned `footer` (node or
  `({close})`), the grab bar on the edge it is swiped from. The backdrop's fade (`ui-sheet-fade`)
  is played by React Aria along the swipe, not on a clock.
- **Toolbar More menu.** `<Toolbar overflow="menu">` keeps one row: the widths of the items are
  measured in a layout effect (and on resize), and `ToolbarAction`s that don't fit leave from the
  end (never a `keep` one) into a More menu, in order. Separators split the menu into sections; runs
  of toggles (`isSelected`) become checkable sections. A Toolbar without `overflow` is unchanged.
- **Inspector.** From 1280px a column at the end of the shell (280 to 560px, default 320), its
  width in `--inspector-w`; its edge is a `separator` named "Resize {label}" that moves by keys
  (Left widens in LTR, Right in RTL, 16px, Shift 64, Home and End), by a pointer drag, and from a
  press without moving opens "Narrower", "Wider", "Reset width" (WCAG 2.5.7). Under 1280px the same
  panel opens as a Sheet from the end, titled by `inspectorLabel`. `InspectorButton` (in the header)
  says its state with `aria-expanded` and `aria-controls`. Without `inspector` AppShell renders as
  before (no style attribute, no button).
- **Deviations from the plan:**
  - `surfaceStyles` and `listItemStyles` moved from `overlays/styles.ts` to `lib/surface.ts`
    (`overlays/styles.ts` re-exports them), so the More menu in `foundations` can share them.
  - **Lint edges added for `navigation`:** `overlays/Sheet` and `overlays/HandleMenu` (the
    inspector's sheet and its handle's menu). `HandleMenu` took a `placement` prop (the inspector's
    menu opens beside the handle, at the press).
  - **`ToolbarAction` lives in its own file and carries the More menu** (`ToolbarAction.moreMenu`);
    Toolbar finds the menu through its actions. With the menu inside `Toolbar.tsx`, a plain Toolbar
    went from 20.33 to 57.65 kB, since React Aria's Menu and Popover came with it; now 19.80 kB.
  - Toggles in the More menu run from their section's selection change only. React Aria sends both
    `onAction` and the selection change for a checkable item, so a toggle flipped twice (found in
    the browser: Italic stayed off; the test now uses an updater, which shows it).
  - An open inspector that has no room (the window narrows under 1280px, or it was open at load on
    a narrow screen) **hides** rather than covering the page as a sheet, and the app's open state is
    left as it was: it comes back as a column at 1280px, and the button opens it as a sheet. (The
    first version closed it and told the app, so a saved "open" was lost on a phone.)
  - The Sheet's slide is React Aria's scroll, so `data-motion="off"` doesn't stop it (reduced motion
    does: React Aria scrolls at once then).
  - HoverCard has no Dialog inside (a preview, not a task).
- **Server HTML (CSP list grows):** `--inspector-w` on the shell with an inspector; React Aria's
  `-webkit-touch-callout: none` and `-webkit-user-drag: none` on a hover card's trigger. HoverCard
  and Sheet send only their triggers; Toolbar with `overflow="menu"` sends every item, clipped to one
  row until measured; an open inspector sends its column (CSS hides it under 1280px).
- **Checked in Chromium (Storybook):** the More menu at 600, 360 and 240px (items move in order,
  Escape returns focus to More, Italic turns on from the menu); a hover card opens on hover and
  closes when the pointer leaves; the bottom sheet at its half stop and expanded, Escape and focus
  back to Filters, all three sheets inside 320px with Close reachable; the inspector at 1440 (drag
  360 → 420, the press menu, Escape back to the handle), hidden at 1024 and back at 1440, and as a
  sheet at 1024 and 390 (focus inside, Escape back to the button); axe: no WCAG violations in light
  and dark, open and at rest (the region note on the skip link is the same as wave 7's frame story).
- **Sizes after W3:** the app set 197.41 kB, its line set to 200 kB (owner's 210). The app frame
  (AppShell + AppHeader + SideNav) 71.19 kB from 62.94: the Sheet and the handle's menu come with
  AppShell; the owner raised its line from 65 to 74 kB (2026-12-20). New line: Toolbar without
  actions 19.80 / 22 kB.
- `npm run check` green: 550 tests (27 new), check-dist 75 client and 93 server-safe modules.

## W4: the React Hook Form adapter (T4.0–T4.3)

Built: the entry `@emilirgi/ui/react-hook-form` (`src/react-hook-form/`, built to
`dist/react-hook-form/`): `FormField` and the ready-wired `FormTextField`, `FormTextArea`,
`FormNumberField`, `FormSelect`, `FormComboBox`, `FormCheckbox`, `FormSwitch`, `FormCheckboxGroup`,
`FormRadioGroup`, `FormTagInput`, `FormFileUpload`, `FormColorField`. Story `Forms/React Hook Form`;
test `react-hook-form` (8 tests). react-hook-form 7.94.0 installed as a dev dependency on the owner's
word (registry.npmjs.org, 1.86 MB unpacked; the lockfile gained only that package); `peerDependencies`
`react-hook-form: ^7.55.0`, optional in `peerDependenciesMeta`.

- **FormField** (`control`, `name`, `rules`, `defaultValue`, `shouldUnregister`, `disabled`,
  `render`): `render` receives `name`, `value`, `onChange`, `onBlur`, `isInvalid`, `errorMessage` (the
  rule's message), `isDisabled`, `validationBehavior="aria"`, and as a second argument React Hook
  Form's own `field` and `fieldState`. Works with any part, a `/dates` field included (ISO strings).
- **Ready-wired fields** take the part's own props plus `control`, `name`, `rules`. Values: text a
  string; NumberField a number, or **null while empty** (React Aria's NaN would pass `required`);
  Select and ComboBox the chosen option's id or null; Checkbox and Switch a boolean; CheckboxGroup
  and TagInput a `string[]`; RadioGroup a string or null; FileUpload a `File[]`; ColorField
  `#rrggbb` or ''. The rule's message wins over the part's own `errorMessage`; `isDisabled` is the
  part's or the form's.
- **Deviations from the plan:**
  - **No `ref` in `render`'s props.** Our parts put `ref` on their outer box (React Aria's), not on
    the input, so `FormField` and every ready field wrap the part in a `<div class="contents">`
    (`data-slot="form-field"`, no layout box of its own) and hand React Hook Form an object whose
    `focus()` finds the first control a person could focus inside it (skipping hidden, `tabindex=-1`,
    `aria-hidden` and disabled ones). So `shouldFocusError` works for every part: checked for a
    text field, a Select's button, a checkbox, a TagInput and a DateField's first segment.
  - Select and ComboBox use React Aria 1.23's `value` / `onChange`; `selectedKey` /
    `onSelectionChange` are deprecated there.
  - TagInput, FileUpload and ColorField have no `onBlur`: their box reports a blur when focus leaves
    it (mode `onBlur` and `onTouched` work; a test fails without it). Select's own `onBlur` already
    waits while its list is open.
  - A single Checkbox or Switch has no error text: the rule's message goes under it
    (`data-slot="field-error"`) and describes it (`aria-describedby`).
  - Lint: `react-hook-form` is a layer of its own (it imports foundations and forms; nothing imports
    it) and every other folder is refused the `react-hook-form` package. check-dist refuses
    `react-hook-form` outside `dist/react-hook-form` and counts a module that imports it as a client
    module.
- **Server HTML:** the box adds no inline style; React Hook Form's `useForm` renders on the server.
- **Checked in Chromium (Storybook):** submitting the empty form shows the seven messages and puts
  focus in Name; filled with real typing, clicks and keys, it sends `cups: 4`, `glaze: "iron"`,
  `town: "parnu"`, `date: "2027-03-12"`, arrays and booleans; axe clean in light and dark, at rest
  and with every message; nothing past 320px. (The browser tool's `type` inserts text into a date
  segment without key events and its back-to-back keys outrun the hidden pane: both tool
  artifacts, retried with single key presses.)
- **Sizes:** the adapter entry 112.91 / 116 kB (the twelve form parts it wires, 111.82 on their
  own; react-hook-form is a peer and not counted). The main entry is unchanged.
- `npm run check` green: 558 tests (8 new), check-dist 77 client and 94 server-safe modules.

## W5: release prep (T5.1)

- **README:** the wave 8 parts in "What is in it"; new sections "A details panel beside the page"
  (the inspector), "Lists, trees and tables" (reordering and its press menu, long lists,
  `onLoadMore`, built-in sorting and search or `manualSort` / `manualFilter`), "Files, tags,
  colours and steps" (FileUpload never sends; the empty file entry servers should skip; `previews`
  need `img-src blob:`), "Sheets, hover cards and crowded toolbars" (Sheet or Drawer; a HoverCard is
  never the only way; `overflow="menu"`) and "Forms with React Hook Form" (the optional peer, the
  ready fields, value kinds, focus on the first error). The CSP list gains the wave's inline styles.
  Every code sample typechecks (checked in a throwaway file, removed).
- **ADR-018:** "Update 2026-12-20: built" (layer edges, HandleMenu in overlays, `lib/surface`,
  ToolbarAction carrying the More menu, long lists' server rows, the adapter's box, the sizes and
  the owner's 74 kB app-frame line). The changeset: a minor, `wave-8-app-data-and-input.md`.
- **Found in the sweep:** the More-menu story scrolled sideways at 390. Its boxes were grid items,
  which never shrink below their content, so the 600px toolbar grew the grid to 446px instead of
  folding. Not the toolbar's to fix (`contain: inline-size` would collapse it in a flex row that
  relies on its natural width; React Spectrum's ActionGroup has the same contract): the story's
  boxes take `min-w-0` and the README says so.
- **Checks:**
  - Geometry against `main` (`4f4b643`): 157 shared stories × 390, 820, 1440 (471 views), all
    identical.
  - Chromium 149 (Chrome for Testing): the 13 new stories at 320, 390, 1440, and at 390 and 1440
    with 200% text (65 views): no sideways scroll, nothing past the edge; the one console error is
    the test server's missing `/favicon.ico`.
  - Firefox 162 (headless, WebDriver BiDi): the 13 new stories at 320, 390, 1440 (39 views): no
    sideways scroll, nothing past the edge, no console errors.
  - The project's sweep (`npm run a11y`): 170 stories × light and dark, 0 violations, no guard
    fired.
- `npm run check` green: 558 tests; check-dist 77 client and 94 server-safe modules; every size line
  holds (app set 197.41 / 200, app frame 71.19 / 74, adapter 112.91 / 116).

## After the reviews (2026-12-21, `9433321`)
- `clampInspector` falls back to 320px (`INSPECTOR_DEFAULT`) for a width that isn't a finite number;
  AppShell's default uses the same constant. Test: a width of `Number('wide')` or `Infinity`.
- The server-render test feeds `javascript:` to ListViewItem, TreeItem and DataTable's `rowHref`
  (plain and virtual); it fails without `safeHref`.
- README: check files (type by content, size, count) and every wizard step again on the server.
- `npm run check` green: 560 tests; app set 197.52 of 200, app frame 71.15 of 74.
