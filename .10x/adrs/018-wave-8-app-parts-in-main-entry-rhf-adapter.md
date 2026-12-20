# ADR-018: Wave 8 app parts in the main entry, a React Hook Form adapter entry, a way without dragging, DataTable's two modes

**Status:** Accepted
**Date:** 2026-12-20
**Feature:** wave-8
**Author:** 10x-Team (Architect + Staff Engineer)
**Supersedes:** ADR-017's "Dependencies" line "any further heavy group gets its own entry", for app
parts only

## Context
Wave 8 (spec `2026-12-20-wave-8-design.md`) adds 13 app parts on React Aria: FileUpload, TagInput,
ColorField, Wizard, ProgressList, ListView, Tree, DataTable, reordering, HoverCard, Sheet, Toolbar's
More menu and AppShell's inspector, and a React Hook Form adapter. Four structural questions follow.
Measured with esbuild against the main entry, React Aria's side alone adds about 57 kB brotli to
"everything" (drag and drop 23, FileUpload's drop zone 14.9, ColorField with swatches 13.3, long
lists 10.6), when the all-app line is 150 kB with 133.42 used; ADR-017 said a further heavy group
gets its own entry. React Hook Form is the most used form library, but the package depends on no
form library. Dragging (reordering, column widths, the inspector's width) is out of reach for many
pointer users (WCAG 2.5.7). And a data table either owns sorting and filtering or leaves them to
the app, and apps need both.

## Decision
1. **Every wave 8 part goes in the main entry** (owner, 2026-12-20). The "everything (app set)"
   line rises to the measured size, at most about 210 kB; passing it means stopping to ask the
   owner. DataTable, ListView with reordering, FileUpload and ColorField get their own lines, so a
   part's growth can't hide in the total. Apps keep paying only for the parts they import. For
   later waves: a group of site-only or rarely used parts may still get its own entry (as `/dates`);
   app parts go in the main entry unless the owner decides otherwise.
2. **A React Hook Form adapter in its own entry,** `@emilirgi/ui/react-hook-form` (owner):
   `FormField` (a render prop mapping React Hook Form's field and state onto our props) and
   ready-wired fields. `react-hook-form` `^7.55.0` is an optional peer dependency; only the adapter
   entry imports it, and check-dist enforces that. The main entry never imports the adapter.
3. **Every drag has two other ways:** the keyboard (React Aria's) and a press without dragging. A
   drag handle (a row's grip, a column's resizer, the inspector's edge) pressed and released without
   moving opens a small menu of the same moves (Move up, Move down, Move to top, Move to bottom, Move
   out of; Narrower, Wider, Reset).
4. **DataTable owns sorting and filtering for rows in memory, or leaves them to the app** (owner):
   by default it sorts (`Intl.Collator` with numeric order, numbers, dates, empty values last) and
   filters (case and accent insensitive) the `rows` it is given; `manualSort` and `manualFilter`
   make it report the change and show `rows` as given, for server data.
5. **Wizard's panels stay in the page** (hidden when not current), so one form posts every step's
   fields; the app marks steps done (`completedSteps`, `onNext`).
6. **TagInput on stable parts** (owner): our TagGroup and a text input, not React Aria's TokenField
   (alpha since 1.20).

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| A new `/data` entry for the heavy parts | The all-app line stays under 150 kB | Two import paths for app parts; which part lives where must be learned | Owner chose one entry for app parts |
| Split the wave: light parts now, heavy later | No budget change now | Delays the parts apps need most | Owner chose the full wave |
| A README recipe instead of an adapter | No peer dependency, nothing to download | Every app writes the same glue | Owner chose the adapter |
| TokenField for TagInput | Made for tags, mentions and inline tokens | Alpha: its API may change | Owner chose stable parts |
| DataTable always manual | Smaller, one model | Every app with rows in memory writes sorting and filtering | Owner chose both |
| Keyboard as the only way without dragging | Less to build | WCAG 2.5.7 asks for a single-pointer way | A press menu is small and reuses DropdownMenu |
| A third-party table or drag-and-drop library | Feature-rich | A second model and look beside React Aria | React Aria's parts are installed and accessible |

## Consequences

### Positive
- One import path for every app part; apps tree-shake what they don't use.
- Forms built with React Hook Form need no glue code; apps without it are unaffected.
- Reordering and resizing work for keyboard, screen-reader and single-pointer users.
- DataTable serves rows in memory and server data with one look.

### Negative
- The all-app line grows by up to 60 kB; a bundler that can't tree-shake pays it all.
- An optional peer dependency to keep in step with React Hook Form's releases.
- Wizard's hidden panels stay mounted, so their fields' effects run while hidden.

### Risks
- Long lists may write inline positions into server HTML (CSP) or differ in hydration: spike first.
- The press menu may fight React Aria's own drag button: spike first; fallback a separate Move
  button.
- Sheet (React Aria 1.22) and Wizard (1.23) are new: wrapped behind our props; React Aria pinned at
  `~1.23.0`.

## Dependencies
- Builds on ADR-001 (React Aria as the base), ADR-002 (entries and `'use client'`), ADR-010 (Table's
  detail rows, kept in Table), ADR-015 (the forms frame) and ADR-017 (entries and values).
- Constrains W9–W11: app parts join the main entry; the adapter grows with each new field.

## Update 2026-12-20: built
Built as decided on branch `wave-8` (W0–W4). What the build added to the decision:
- **Layer edges** (lint, `eslint.config.js`): `data` imports `forms/SearchField`, `forms/Checkbox`
  (the box's look), `overlays/HandleMenu` and `feedback/Spinner`, `Skeleton`, `EmptyState`; `forms`
  imports `data/TagGroup` (TagInput's tags); `navigation` imports `overlays/Sheet` and
  `overlays/HandleMenu` (the inspector). The adapter is a layer of its own (`foundations` and
  `forms`; nothing imports it), and only it may import the `react-hook-form` package.
- **The press menu** (Decision 3) is `overlays/HandleMenu.tsx`, not `lib/`: `lib` imports nothing
  from the folders. It takes a `placement` so the inspector's opens beside its handle.
- **Shared looks moved down:** `surfaceStyles` and `listItemStyles` live in `lib/surface.ts`
  (`overlays/styles.ts` re-exports them), so Toolbar's More menu in `foundations` shares the menus'
  look.
- **A part carries its heavy half:** `ToolbarAction` carries the More menu and Toolbar finds it
  through its actions. With the menu inside Toolbar, a plain Toolbar went from 20 to 58 kB; now
  19.8 kB, guarded by its own size line. AppShell has no such seam: the inspector's Sheet and press
  menu come with it whether or not an app gives an `inspector`.
- **Long lists** (Decision 1's risk): React Aria's Virtualizer writes every row with inline
  positions on the server, so the server and hydration draw the first screen of rows as a plain
  list or table and the Virtualizer takes over after.
- **DataTable:** as decided, `manualSort` and `manualFilter` (with `filter` / `onFilterChange`)
  leave sorting and the search to the app.
- **The adapter** hands React Hook Form a box (`display: contents`) whose `focus()` finds the part's
  input, since our parts put `ref` on their outer box; so `render` gets no `ref`. Select and
  ComboBox use React Aria 1.23's `value` / `onChange`.
- **Sizes:** the app set 197.41 kB, its line 200 (inside the owner's 210). The app frame (AppShell,
  AppHeader, SideNav) 71.19 kB from 62.94; the owner raised its line from 65 to 74 kB. New lines:
  FileUpload 45, ColorField 60, TagInput 72, Wizard with ProgressList 47, ListView 93, Tree 88,
  DataTable 115, Toolbar without actions 22, the adapter entry 116 (the form parts it wires;
  react-hook-form is a peer).
