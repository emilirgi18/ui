# Architect: wave-8

**Date:** 2026-12-20 · **ADR:** ADR-018 · **Spec:** `specs/2026-12-20-wave-8-design.md`

## Components and boundaries
- **Main entry** (`src/index.ts`) gains: `forms` FileUpload, TagInput, ColorField; `navigation`
  Wizard (with WizardStepList, WizardStep, WizardPanels, WizardPanel, WizardButtons),
  ProgressList (with ProgressListItem), InspectorButton and AppShell's inspector props; `data`
  ListView (ListViewItem), Tree (TreeItem), DataTable, `reorderItems`, `moveTreeItems`; `overlays`
  HoverCardTrigger, HoverCard, SheetTrigger, Sheet; `foundations` ToolbarAction and Toolbar's
  `overflow`. All client modules.
- **New entry `react-hook-form`** (`@emilirgi/ui/react-hook-form`, `src/react-hook-form/`):
  FormField and the ready-wired fields. It imports the main entry's modules and `react-hook-form`;
  nothing else imports it.
- **Edges:** `data` may import `forms` (DataTable's SearchField, ListView's checkboxes), `overlays`
  (the press menus), `feedback` (Spinner, Skeleton, EmptyState); `navigation` may import `overlays`
  (the inspector's Sheet). `site` and `dates` are untouched.
- **Shared drag-handle menu:** one internal part (`src/lib/handle-menu.tsx`) for the press menu of
  rows, columns and the inspector.

## Geometry
- **Fields** (FileUpload, TagInput, ColorField) sit in forms like TextField: full width of their
  column, label above. FileUpload's drop area at least 120px tall from 768px; the button alone on
  touch.
- **ListView, Tree, DataTable** fill their container; with `height` they scroll inside a box of that
  height with a sticky header (DataTable). Rows 44px at least (touch 44, pointer 40 for Tree rows as
  SideNav's).
- **Wizard:** the step list above the panels (horizontal from 768px), Previous and Next at the
  panel's foot, Next at the end edge.
- **Sheet:** bottom by default, at most 640px wide and centred from 768px; side sheets 360px, full
  width under 400px.
- **AppShell with an inspector:** from 1280px a third grid column `var(--inspector-w)` (280–560,
  default 320) on the right, sticky under the header; under 1280px the inspector is a Sheet. The
  existing columns don't move.
- **Toolbar with `overflow="menu"`:** one row, `overflow: hidden` until measured, the More button
  last.

## Data flow
- **FileUpload:** picks or drops → checks (`accept`, `maxSize`, `maxFiles`) → kept files in state
  and in the hidden file input (`DataTransfer`) → `onChange(files)`; the app's `status(file)` drives
  each row's progress or error. Nothing is sent by the package.
- **TagInput:** typed text → split on Enter, comma and paste → checks (empty, duplicate, `maxTags`,
  `validate`) → `onChange(tags)` and one hidden input per tag.
- **DataTable:** `rows` → filter (unless `manualFilter`) → sort (unless `manualSort`) → shown rows →
  Virtualizer when `height`. `onSortChange`, `onFilterChange`, `onColumnResize`, `onLoadMore` and
  `onReorder` report to the app.
- **Reorder:** React Aria's `onReorder` / `onMove` → our event `{ keys, target, position }` → the app
  applies it with `reorderItems` or `moveTreeItems` (pure) and passes new items.
- **Wizard:** the app owns `completedSteps`; Next awaits `onNext(step)` → marks done → moves → focus
  to the panel's heading.
- **Adapter:** `useController` → our props (value, onChange, onBlur, ref to the input, isInvalid,
  errorMessage, `validationBehavior="aria"`).

## Failure modes
- A refused file or tag: kept out, with the reason in words; never a throw.
- `DataTransfer` missing: the hidden input stays empty; `onChange` still gives the files; a
  development warning.
- A sort key that isn't text, a number or a date: compared as text.
- The press menu and React Aria's drag button disagree: fallback a separate Move button (spike).
- Server render: long lists, the More menu and the inspector's width render a stable first frame
  and settle after hydration (spike decides each).
