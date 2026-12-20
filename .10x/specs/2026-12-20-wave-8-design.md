# Wave 8: app data and input — design spec

**Date:** 2026-12-20 · **Status:** Design approved by the owner 2026-12-20; spec for review
**Feature slug:** `wave-8` · **Follows:** `2026-12-20-wave-7-design.md` and
`decisions/product-manager/roadmap.md` · **Release:** with wave 7 as 0.5.0 if Version PR #9 is
still open when wave 8 reaches `main`; otherwise 0.6.0

## 1. Purpose

The app side can show a table, a form and a dialog, but not the things an app's working screens
are made of: a file to attach, tags to type, a colour to pick, a task in steps, a list or tree to
sort by hand, a table of hundreds of rows to sort, search and resize, a card that previews a link,
a sheet from the bottom of a phone, a toolbar that fits a narrow window, and a panel beside the page
for the selected thing's details. Wave 8 adds them, and an adapter for React Hook Form:
- **Input:** FileUpload, TagInput, ColorField, Wizard, ProgressList.
- **Data:** ListView, Tree, DataTable, reordering by drag with a keyboard way and a pointer way
  without dragging.
- **Overlays and layout:** HoverCard, Sheet, Toolbar's More menu, AppShell's inspector sidebar.
- **Adapter:** `@emilirgi/ui/react-hook-form`.

Every default stays today's look and nothing is renamed: an app that upgrades and changes nothing
looks and behaves the same (Table, Toolbar, AppShell and Drawer included).

## 2. Decisions from brainstorming (2026-12-20)

"Owner" marks the owner's answers; "proposed" marks defaults for the owner to confirm in review.

| Question | Answer |
|---|---|
| Where the heavy parts go (reordering, FileUpload, ColorField and long lists add about 57 kB brotli) | The main entry, with every other app part; its size line rises from 150 kB to the measured size, at most about 210 kB (owner). This replaces ADR-017's "a further heavy group gets its own entry" for app parts: ADR-018 |
| React Hook Form | An adapter in its own entry, `@emilirgi/ui/react-hook-form`; `react-hook-form` an optional peer dependency (owner) |
| What TagInput is built on | Stable parts: our TagGroup and a text input, not React Aria's TokenField (alpha in 1.20) (owner) |
| Who sorts and filters DataTable's rows | DataTable, for rows in memory; or the app, by passing the sort, the filter and the rows to show (owner) |
| Sheet and Drawer | Sheet is a new part (bottom sheet on phones, swipe and stops); Drawer stays as it is (proposed) |
| A pointer way without dragging (WCAG 2.5.7) | Every drag handle (reorder, column width, inspector width), pressed without dragging, opens a small menu of moves (proposed) |
| Wizard in a form | Every step's panel stays in the page (hidden when not current), so one form posts all steps' fields (proposed) |
| Image previews in FileUpload | In this wave, opt-in with `previews`, since a strict content security policy must allow `img-src blob:` (owner) |
| Loading more rows on scroll | In this wave: `onLoadMore` on DataTable, ListView and Tree, with React Aria's load-more rows (owner) |
| Sending files to a server | The app's: FileUpload hands the files to the form or to the app's code and shows the app's progress (owner, from the roadmap's "Kept out") |
| How the work is built and released | One wave in four batches on one branch; one changeset (proposed) |

## 3. Components

All new parts run in the browser (`'use client'`). Every visible word is a prop with an English
default (`labels` where there are several); numbers, sizes and counts follow `locale` (default
`en-GB`). Every `href` handed to a React Aria row goes through `safeHref`.

### 3.1 Shared field rules (FileUpload, TagInput, ColorField)
- The forms frame: `label`, `description`, `errorMessage`, `isRequired`, `isDisabled`,
  `isInvalid`, `validationBehavior` as the other fields; the TextField frame's look (`min-h-11`,
  the ring while focus is inside).
- `name` posts the value with the form; `value`, `defaultValue` and `onChange` as usual.
- Error words appear under the field, as in TextField; the field is named by its label.

### 3.2 FileUpload
- A drop area (React Aria `DropZone`) holding "Drop files here or" and a **Choose files** button
  (`FileTrigger`). On touch screens only the button shows; it never depends on dragging.
- Props: `accept` (MIME types or extensions), `multiple` (default false), `maxSize` (bytes),
  `maxFiles`, `value` / `defaultValue` (`File[]`), `onChange(files)`, `status?: (file) =>
  { progress?: number; error?: string } | undefined` for the app's own upload.
- The chosen files list under the area: name, size (`Intl.NumberFormat`, "2.4 MB"), the app's
  progress (a ProgressBar) or error, and a **Remove** button named "Remove {file}". A refused file
  shows why in plain words ("Too large: 12 MB, the most is 5 MB", "Not a PDF or Word file", "Only 3
  files") and is not kept. A polite live region says "2 files added" and "{file} removed"; removing
  moves focus to the next file's button, or to Choose files.
- **Sending:** FileUpload never sends the files itself; it hands them over in two ways. In a form,
  a real `<input type="file" name multiple>` holds the kept files (set through `DataTransfer`), so
  they post with the other fields to the app's URL or server function. To send them as soon as they
  are picked, the app's code takes them from `onChange` and reports each file's progress or error
  through `status`, which FileUpload shows beside the file.
- **Previews:** with `previews`, each image (`image/*`) shows a 40px square thumbnail before its
  name (`URL.createObjectURL`, freed when the file is removed or the field leaves the page; `alt=""`,
  as the row names the file). Off by default, since a strict content security policy must allow
  `img-src blob:` (README).

### 3.3 TagInput
- A field holding the tags (our `TagGroup`, removable) and a text input after them.
- **Adding:** Enter or a comma adds the typed word, trimmed; pasting "a, b, c" adds three. An empty
  word, a duplicate (case-insensitive, `allowsDuplicates` false by default) or one past `maxTags` is
  not added; the field says why for a moment ("Already added", "Up to 5 tags").
- **Removing:** each tag's remove button ("Remove {tag}"); Backspace in an empty input moves focus to
  the last tag, and Backspace or Delete there removes it; arrow keys move between tags (TagGroup's
  own keys). Removing announces "{tag} removed".
- `suggestions?: string[]`: a list under the input filtered as you type (React Aria's ComboBox
  behaviour: arrows, Enter picks, Escape closes); picking adds the tag. `validate?: (tag) => string
  | true` refuses a tag with the given words (an email list).
- Value `string[]`; posts one hidden input per tag under `name` (`formData.getAll(name)`).

### 3.4 ColorField
- A hex text field with a swatch of the current colour before it (React Aria `ColorField` and
  `ColorSwatch`), and an optional row of `swatches` (`ColorSwatchPicker`): strings or `{ color,
  label }`, each 32px, 44px on touch, named by its label or React Aria's colour name.
- Accepts `1f6feb`, `#1F6FEB` and `#1f6`; shows and gives `#rrggbb` (lowercase) on blur. Anything
  else shows "Enter a colour like #1f6feb". No alpha; no wheel or colour area (Not in wave 8).
- Value a hex string; posts it under `name`.

### 3.5 Wizard
- Names follow React Aria's: `Wizard`, `WizardStepList`, `WizardStep`, `WizardPanels`,
  `WizardPanel`, plus our `WizardButtons`.
- `completedSteps` (keys) is the app's: it marks a step done when its fields are valid. Steps up to
  the one after the last done step can be chosen; later ones are locked
  (`allowsSelectingIncompleteSteps` lifts it). `selectedStep` / `defaultSelectedStep` /
  `onStepChange`.
- **Steps list:** a number, or a check once done; the current step marked (`aria-current="step"`);
  locked steps muted. Under 768px the list folds to one line, "Step 2 of 4: Payments", with the
  steps on a disclosure.
- **WizardButtons:** Previous and Next (labels). Next first calls the app's `onNext(step)`, which
  checks the step and returns `true` (or a promise of it) to mark it done; then it moves and focus
  goes to the new panel's heading. Without `onNext`, Next marks the step done and moves. On the last step it becomes `finishLabel` (default "Finish"): a
  submit button inside a form, else `onFinish`.
- Every panel stays in the page, hidden when not current, so one form posts all steps.

### 3.6 ProgressList
- A read-only ordered list of steps (React Aria `ProgressList`): `ProgressListItem` with `title`,
  optional `description` and a time. `currentStep` (key): steps before it read "Done" to screen
  readers and show a check; the current one is marked; later ones are muted.
- `orientation`: `vertical` (default) or `horizontal` from 768px (vertical under it).

### 3.7 ListView
- React Aria `GridList` in the ListCard look: rows in a bordered box split by hairlines.
- `ListViewItem`: `title`, `description`, `start` (an Avatar or icon), `end` (a Badge, a button or
  a DropdownMenu), `href`, `textValue`. Rows 44px tall at least (56 with a description).
- `selectionMode` `none` / `single` / `multiple` (checkboxes); `selectedKeys`, `onSelectionChange`,
  `onAction`, `disabledKeys`; `renderEmptyState` with an EmptyState by default ("Nothing here yet").
- `height` draws only the visible rows (React Aria `Virtualizer`), as DataTable.
- `onLoadMore` and `isLoadingMore` (3.10).
- `onReorder` (3.9).

### 3.8 Tree
- React Aria `Tree` (already used inside SideNav): nested rows that expand with a chevron button
  (44px on touch), `expandedKeys` / `defaultExpandedKeys` / `onExpandedChange`, `selectionMode`,
  `href`, `onAction`.
- `TreeItem`: `title`, `description` (React Aria 1.23's slot), `start`, `end`, child items. Each
  level indents 16px.
- `onReorder` (3.9), with dropping into an item (`allowsDropInto`).
- `onLoadMore` and `isLoadingMore` per item, for children fetched when an item opens (3.10).

### 3.9 Reordering
- `onReorder({ keys, target, position })` on ListView, Tree and DataTable: `position` is `before`
  or `after` the `target` row, or `into` it in a Tree. Two pure helpers apply it: `reorderItems(items,
  event)` and `moveTreeItems(tree, event)`.
- **Pointer:** a drag handle at the row's start (a grip icon, "Drag {title}"), so text stays
  selectable (`pointerDragSource: 'handle'`). The drop place shows as a 2px line in the action colour.
- **Keyboard:** React Aria's: Enter on the handle starts, the arrow keys move between drop places,
  Enter drops, Escape cancels; each step announced.
- **Pointer without dragging (WCAG 2.5.7):** pressing the handle without moving opens a menu: Move
  up, Move down, Move to top, Move to bottom; in a Tree also Move out of {parent}. Each calls
  `onReorder`.

### 3.10 DataTable
- Built on our Table (unchanged; detail rows stay a Table feature). Props: `aria-label`, `columns`,
  `rows`, `rowKey` (default `row.id`).
- **Columns:** `{ id, label, sortable, align, width, minWidth, maxWidth, isRowHeader, render(row),
  sortValue(row), filterValue(row) }`; without `render` the cell shows `row[id]`.
- **Sorting:** a sortable header sorts by `sortValue` or the field: text with `Intl.Collator(locale,
  { numeric: true })`, numbers, dates; empty values last; `sort` / `defaultSort` / `onSortChange`.
  With `manualSort` it reports the change and shows `rows` as given.
- **Filtering:** `searchable` puts a SearchField above ("Search", `labels.search`) that keeps rows
  whose `filterValue` (or text value) contains the words, ignoring case and accents; `filter` /
  `defaultFilter` / `onFilterChange`; `manualFilter` leaves it to the app. A polite line reads "12 of
  240 rows" (`total` for server data); no match shows "No rows match “{words}”" with a Clear button.
- **Selection:** `selectionMode` with checkboxes; select all takes the shown rows only.
- **Column widths:** `resizableColumns` (React Aria `ResizableTableContainer` and `ColumnResizer`):
  a pointer drag, the keyboard (Enter on the resizer, arrows, Enter), or the handle's menu (Narrower,
  Wider, Reset); `onColumnResize(widths)` to keep them.
- **Long lists:** `height` scrolls the rows in a box of that height under a sticky header and draws
  only the visible rows (`Virtualizer` with `TableLayout`). On a phone the table scrolls sideways
  inside its box, as Table does.
- **Loading more:** `onLoadMore` is called when the last row scrolls into view (React Aria's
  `TableLoadMoreItem`, `GridListLoadMoreItem` and `TreeLoadMoreItem`), inside the `height` box or
  the page; `isLoadingMore` shows a "Loading more…" row with a Spinner, announced politely. With
  `total` the count line reads "40 of 240 rows" as rows arrive.
- `onRowAction`, `rowHref(row)`, `isLoading` (skeleton rows), `renderEmptyState`, `onReorder`.

### 3.11 HoverCard
- `HoverCardTrigger` (React Aria `PreviewTrigger`; `delay` 600 ms, `closeDelay` 200) around a link
  or button and a `HoverCard` (our Popover's look, at most 320px wide, below the trigger).
- Opens on hover, keyboard focus or a long press; a tap still follows the link. The card may hold
  links and buttons, and stays open while focus or the pointer is in it; Escape closes it.
- It shows more about something reachable elsewhere; it is never the only way to an action (README).

### 3.12 Sheet
- `SheetTrigger` and `Sheet` (React Aria `Sheet`): `title` (its heading and name), `children`, a
  `footer` pinned at the bottom as Drawer's, `position` `bottom` (default), `start`, `end` or `top`,
  `snapPoints` (for example `[0.5, 1]`), `isDismissable` (default true).
- A bottom sheet has a grab bar and a visible Close button; swipe down, the backdrop or Escape
  closes it. From 768px a bottom sheet is at most 640px wide, centred. Under reduced motion it fades.
- Drawer is unchanged; the README says which to use (Drawer for side panels on any screen, Sheet for
  a phone's bottom panel).

### 3.13 Toolbar's More menu
- `<Toolbar overflow="menu" moreLabel="More">` with `ToolbarAction` items (`id`, `label`, `icon`,
  `onAction`, `isDisabled`, `isSelected` for toggles, `keep`) and `ToolbarSeparator`s.
- Items that don't fit leave from the end (never a `keep` item) and appear, in order, in a More
  menu (an IconButton opening a DropdownMenu; toggles as checkable items). Separators at an edge
  hide. The row never wraps; until it is measured it shows one clipped row, so its height never
  jumps.
- A Toolbar without `overflow` wraps as today.

### 3.14 The inspector sidebar
- AppShell props: `inspector` (the panel), `inspectorLabel` (its region name and Sheet title),
  `inspectorOpen` / `defaultInspectorOpen` / `onInspectorOpenChange`, `inspectorWidth` /
  `defaultInspectorWidth` (320) / `onInspectorWidthChange`, between 280 and 560px. `InspectorButton`
  opens and closes it from anywhere in the shell (`aria-expanded`).
- From 1280px: a column on the right, sticky under the header and scrolling on its own. Its left
  edge is a resize handle (`role="separator"`, `aria-valuenow` / `min` / `max`, "Resize
  {inspectorLabel}"): a pointer drag, Left to widen and Right to narrow by 16px (Shift 64; mirrored
  in right-to-left), Home and End for the limits, or the handle's menu (Narrower, Wider, Reset). Keep the width in a cookie, as `collapsed`.
- Under 1280px it opens as a Sheet from the end, full height.
- AppShell without `inspector` is unchanged.

### 3.15 The React Hook Form adapter (`@emilirgi/ui/react-hook-form`)
- `FormField({ control, name, rules, render })`: `render` gets our props, already mapped from React
  Hook Form's field and state: `name`, `value`, `onChange`, `onBlur`, the input's ref (so
  `shouldFocusError` focuses the first invalid field), `isInvalid`, `errorMessage`, `isDisabled`,
  and `validationBehavior="aria"`. It works with any part, the `/dates` fields included (they take
  ISO strings).
- Ready-wired fields, each taking `control`, `name` and `rules` with the part's own props:
  `FormTextField`, `FormTextArea`, `FormSelect`, `FormComboBox`, `FormCheckbox`,
  `FormCheckboxGroup`, `FormRadioGroup`, `FormSwitch`, `FormNumberField`, `FormTagInput`,
  `FormFileUpload`, `FormColorField`. Each maps its kind of value: text, a boolean, a list of keys,
  a number, `string[]`, `File[]`, a hex string.
- `react-hook-form` `^7.55.0`, an optional peer dependency; version 8 once it is stable.

## 4. Architecture changes
- **Homes:** FileUpload, TagInput and ColorField in `src/forms`; Wizard and ProgressList in
  `src/navigation`; ListView, Tree, DataTable and the reorder helpers in `src/data`; HoverCard and
  Sheet in `src/overlays`; the More menu in `src/foundations/Toolbar.tsx`; the inspector in
  `src/navigation`. The adapter in `src/react-hook-form/`, built to `dist/react-hook-form/` and
  exported as `@emilirgi/ui/react-hook-form`; the README's `@source` line already covers it.
- **ADR-018** records: the heavy app parts in the main entry and its new size line (owner); the
  adapter entry and its optional peer; the drag handle's menu as the way without dragging; DataTable's
  built-in or manual sorting and filtering; Wizard's panels kept in the page.
- **Dependencies:** `react-hook-form` as an optional peer (`peerDependenciesMeta`) and a dev
  dependency for the tests: 7.94.0 from registry.npmjs.org, 1.86 MB unpacked; installed only after
  the owner's word on that download. Nothing else; check-dist confirms the adapter is the only
  module importing it.
- **CSS:** Tailwind classes; Sheet's slide in `motion.css`; no new tokens. The drop line, the
  current step and the selected swatch use existing colour pairs, checked by the contrast script.
- **Inline styles (CSP):** new ones are React Aria's row positions in long lists (`position`, `top`,
  `left`, `width`, `height`), column widths (`width`), Tree's level variable, and the inspector's
  width variable; the README's CSP list grows with them. The spike checks whether long lists write
  them in server HTML. FileUpload's `previews` need `img-src blob:` in a strict policy (README).
- **Strings:** "Drop files here or", "Choose files", "Remove {file}", the refusal reasons, "{n} files
  added", "Already added", "Up to {n} tags", "Enter a colour like #1f6feb", "Step {n} of {total}",
  "Previous", "Next", "Finish", "Done", "Drag {title}", "Move up", "Move down", "Move to top", "Move
  to bottom", "Move out of {parent}", "Search", "{shown} of {total} rows", "No rows match “{words}”",
  "Clear", "Loading more…", "Narrower", "Wider", "Reset", "More", "Close", "Resize {label}",
  "Nothing here yet".
- **size-limit:** "everything (app set)" set to the measured size, at most 210 kB (owner's line;
  passing it means stopping to ask); new lines for DataTable, ListView with reordering, FileUpload,
  ColorField and the adapter entry, each set from its measurement; every other line unchanged.

## 5. Quality gates
The v1 gates apply to every new part: keyboard tests, axe in light and dark, stories with every
variant in both themes and clean in the story sweep (all four browser guards, 200% text included),
the server-render test. Plus:
- **Unchanged by default:** every existing story keeps its geometry at 390, 820 and 1440 against a
  build of `main` at `4f4b643`; every existing test passes unchanged; Table, Toolbar, AppShell and
  Drawer render the same without the new props.
- **FileUpload:** accept, size and count refusals with their words; FormData holds the kept files;
  remove and focus; works with the button alone; with `previews` each image gets a thumbnail whose
  URL is freed on remove and unmount, and nothing else does.
- **TagInput:** Enter, comma, paste, duplicates, `maxTags`, Backspace twice, suggestions by keyboard;
  FormData holds every tag.
- **ColorField:** the three accepted forms, the refusal, a swatch sets the value, FormData holds hex.
- **Wizard:** locked steps, `onNext` refusing and accepting, focus to the new panel, the last step's
  submit, every step's fields in FormData; the folded list under 768px.
- **ListView, Tree, DataTable:** selection, links through `safeHref`, empty states; reordering by
  keyboard and by the handle's menu calls `onReorder` with the right target; the helpers apply it.
- **DataTable:** sorting text (accents, numbers in text), numbers and dates, empty last; filtering
  ignores case and accents; the count line; manual modes leave `rows` alone; column widths by
  keyboard and menu; 1,000 rows with `height` keep under 60 rows in the page.
- **Loading more:** DataTable, ListView and Tree call `onLoadMore` once when the end comes into view
  (with and without `height`), not again while `isLoadingMore`; the loading row is announced; the
  keyboard reaches the new rows.
- **HoverCard:** opens on focus and after the delay, stays while focus is inside, Escape closes, the
  trigger's link still works.
- **Sheet and the inspector:** at 320px the sheet fits and its Close button is reachable; the
  inspector's handle by keys and menu, its limits, its width reported; under 1280px it is a Sheet.
- **Toolbar's More menu:** at 320, 768 and 1440 items move into More in order and run from there;
  `keep` items stay; the row's height never changes.
- **The adapter:** with React Hook Form, each ready-wired field shows its error, the first invalid one
  takes focus, and the submitted values have the right types.
- **Browsers:** the new stories in Chromium and Firefox at 320, 390 and 1440 (no sideways scroll,
  nothing past the edge, no console errors).
- **Focus rings** on every new control; 44px targets on touch.
- **Release:** a minor changeset; merged into `main` and pushed only with the owner's word; published
  by merging the Version PR, only with the owner's word.

## 6. Not in wave 8
- **Later (roadmap):** W9 shop and places, W10 docs and updates, W11 accounts, charts (its own
  entry, after this wave).
- **Not planned:** sending files to a server (FileUpload hands them to the form or to the app's
  code); cropping or editing images; a colour wheel, colour area or alpha (the roadmap: only when an
  app asks); mentions and inline tokens (TokenField); editable cells (no React Aria part; a wave of
  its own), column hiding and moving columns; dragging between two lists or trees; React Hook Form 8
  before it is stable; adapters for other form libraries.

## 7. Risks

| Risk | Mitigation |
|---|---|
| Long lists (`Virtualizer`) render differently on the server, or write inline positions into server HTML | Spike first; if so, the server draws the first rows as a plain table and the list goes live after hydration (as the calendars) |
| The drag handle's press menu fights React Aria's own drag button | Spike first; fallback: a separate "Move" menu button beside the handle |
| Sheet (React Aria 1.22) and Wizard (1.23) are new and may change | Wrap them behind our own props; pin React Aria's minor range (`~1.23.0`); spike both at 320px |
| `DataTransfer` cannot set a file input's files in an old browser | Feature-checked; `onChange` still gives the files; the README says to send them with `fetch` there |
| The load-more row misfires with the page's own scroll (no `height`) | Spike it with and without `height`; fallback: a "Load more" button row in place of the scroll trigger |
| The app set passes 210 kB | Measured after every batch; the owner decides before it is raised again |
| The More menu's measuring makes the toolbar flicker | One clipped row until measured; measured in a layout effect before paint |
| React Hook Form's API drifts within 7.x | Peer `^7.55.0`; tests on 7.94.0; only `useController` and `Controller`'s documented props are used |

## 8. Order of work (Planning sets it)
1. **Spike:** long lists on the server and in hydration; keyboard reordering and the handle's menu;
   Sheet at 320px; posting dropped files; first size readings.
2. **Batch 1, input:** FileUpload, TagInput, ColorField, Wizard, ProgressList.
3. **Batch 2, data:** ListView, Tree, reordering, DataTable.
4. **Batch 3, overlays and layout:** HoverCard, Sheet, Toolbar's More menu, the inspector sidebar.
5. **Batch 4, the adapter:** after the owner's word on the `react-hook-form` download.
6. **Release prep:** stories, README (the new parts, the CSP list, a React Hook Form section, Sheet
   or Drawer), size-limit, server render, ADR-018, the changeset; merged and pushed with the owner's
   word; published by merging the Version PR, with the owner's word.
