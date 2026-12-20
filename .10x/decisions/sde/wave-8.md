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
