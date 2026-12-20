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
