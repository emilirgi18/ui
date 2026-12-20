# Senior Engineer: wave-8

**Date:** 2026-12-20

## Approach per task
- **FileUpload:** React Aria `DropZone` (`getDropOperation` refusing when disabled; `onDrop` reads
  `isFileDropItem` items with `getFile()`) around the words and a `FileTrigger` with our Button
  (`acceptedFileTypes`, `allowsMultiple`). A pure `checkFiles(files, { accept, maxSize, maxFiles,
  kept })` returns kept and refused with reasons (MIME `type/*` and extensions, matched as the
  native input does). Kept files in state (or `value`); a hidden `<input type="file" name multiple
  hidden>` gets `input.files = dt.files` from a `new DataTransfer()` in a layout effect. The list:
  `ul` of rows with the size (`Intl.NumberFormat(locale, { style: 'unit', unit: 'megabyte' })` and
  kilobytes under 1 MB), our ProgressBar for `status(file).progress`, the error in the danger ink,
  and an IconButton to remove. Live region text from `labels`. Previews: `useMemo` of
  `URL.createObjectURL` per image file, revoked in an effect cleanup.
- **TagInput:** our `TagGroup` (removable, `onRemove`) plus an `Input` in the same frame; keydown
  on the input: Enter and `,` commit, Backspace at an empty value focuses the last tag
  (`tagGroupRef.current.querySelector('[role=row]:last-child')`). Paste splits on `,` and newlines.
  Suggestions: React Aria `ComboBox` around the input (`allowsCustomValue`, `inputValue` controlled,
  cleared after a commit), the list in our ListBox look. Hidden inputs per tag.
- **ColorField:** React Aria `ColorField` (hex) with our input frame and a `ColorSwatch` at its start;
  `ColorSwatchPicker` with `ColorSwatchPickerItem`s. Values through `parseColor(...).toString('hex')`
  lowercased; the error when `parseColor` throws on blur.
- **Wizard:** React Aria `Wizard` with our step look (like Tabs' list, numbers or a check icon);
  `WizardPanel shouldForceMount` and `hidden` when not current; `WizardButtons` reads
  `WizardStateContext` (`previousKey`, `nextKey`, `selectedKey`) and runs `onNext` before
  `state.setSelectedKey(nextKey)` after adding to `completedSteps` (ours when uncontrolled). Focus the
  panel's first heading, else the panel (`tabIndex={-1}`). The phone fold: a `Disclosure` with "Step
  n of m: title".
- **ProgressList:** React Aria `ProgressList` and `ProgressListItem` with render props
  `isCompleted`, `isCurrent`, `stepNumber`; a visually hidden "Done" on completed items.
- **Drag-handle menu (internal):** a Button with the grip icon in React Aria's drag-button slot
  (`slot="drag"`); `onPointerDown` records the point; on `pointerup` within 4px and 300 ms it opens our
  DropdownMenu (via `MenuTrigger` state) anchored to the handle, and the drag never starts. T0.2
  decides; fallback a separate "Move" IconButton.
- **reorder.ts:** map React Aria's `onReorder` and `onMove` (`{ keys, target: { key, dropPosition } }`)
  to `{ keys: Key[], target: Key, position: 'before' | 'after' | 'into' }`; `reorderItems(items,
  event, getKey)` and `moveTreeItems(tree, event, getKey, getChildren)` return new arrays and never
  mutate. The menu's moves build the same event (Move up = before the previous key).
- **ListView:** React Aria `GridList` (`layout="stack"`), `GridListItem` in the ListCard row look;
  `Virtualizer` with `ListLayout({ rowHeight })` when `height`; `GridListLoadMoreItem` with
  `onLoadMore` and `isLoading`; `useDragAndDrop({ getItems, onReorder, pointerDragSource: 'handle' })`
  when `onReorder`; `renderEmptyState` with EmptyState; `href` through `safeHref`.
- **Tree:** React Aria `Tree`, `TreeItem`, `TreeItemContent` with a chevron `Button slot="chevron"`;
  indent from `--tree-item-level` (React Aria's) as SideNav does; `useDragAndDrop` with `onMove` and
  `shouldAcceptItemDrop` for `allowsDropInto`; `TreeLoadMoreItem`.
- **DataTable:** our `Table`, `TableHeader`, `Column` (`allowsSorting`, `isRowHeader`), `TableBody`
  (`items`), `Row`, `Cell`. Shown rows: `useMemo` over `rows`, `filter`, `sort`, unless manual. The
  collator `new Intl.Collator(locale, { numeric: true, sensitivity: 'base' })`; filter text
  normalised with NFKD and marks stripped (as `slug` in ics.ts). SearchField above, the count line in
  a polite live region. `ResizableTableContainer` and `ColumnResizer` (with the press menu) when
  `resizableColumns`; `Virtualizer` with `TableLayout({ rowHeight, headingHeight })` when `height`;
  `TableLoadMoreItem`; `useDragAndDrop` when `onReorder`.
- **HoverCard:** React Aria `PreviewTrigger` with our `Popover` styles (`placement="bottom start"`,
  `max-w-80`), the trigger the app's link or button.
- **Sheet:** React Aria `SheetTrigger`, `SheetOverlay` (backdrop), `Sheet`, `SheetContent` with
  `Dialog` inside for the name and focus; the grab bar decorative; Close an IconButton; `snapPoints`
  passed through; slide keyframes in `motion.css` named for `swipeAnimation`; reduced motion fades.
- **Toolbar More:** `ToolbarAction`s render IconButtons (or text Buttons); a `ResizeObserver` on the
  toolbar and widths measured once per item in a layout effect; the count that fits leaves room for
  More (44px); hidden items get `hidden` and appear in a `DropdownMenu` (`MenuItem`s with
  `onAction`; toggles with `selectionMode="multiple"`). Before measuring: `overflow-hidden` and
  `flex-nowrap`.
- **Inspector:** AppShell gains a context for the open state; from 1280px a grid column
  `var(--inspector-w)` set by a `style` on the shell (CSP list); the handle a `div role="separator"
  tabIndex={0}` with keys, pointer capture for drags, and the press menu. Under 1280px (`useMediaQuery`
  already in AppShell) the content renders in our Sheet (`position="end"`). `InspectorButton` toggles
  through the context.
- **Adapter:** `useController({ control, name, rules })`; `FormField` builds `{ name, value,
  onChange, onBlur, ref: field.ref, isInvalid: !!fieldState.error, errorMessage:
  fieldState.error?.message, isDisabled: field.disabled, validationBehavior: 'aria' }`; the ready
  fields map their kind (Checkbox and Switch: `isSelected` and `onChange(boolean)`; Select:
  `selectedKey` and `onSelectionChange`; CheckboxGroup and TagInput: arrays; NumberField: a number;
  FileUpload: `File[]`). The ref lands on the input React Aria renders (`inputRef`) so
  `shouldFocusError` works.
