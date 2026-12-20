# CTO: wave-8

**Date:** 2026-12-20 · **Spec:** `.10x/specs/2026-12-20-wave-8-design.md` (approved 2026-12-20)

## Problem
The app side stops at a table, a form and a dialog. The working screens of an admin, a CRM or a
back office need more: attaching files, typing tags, picking a brand colour, a task in steps, a list
or tree sorted by hand, a table of hundreds of rows to sort, search and resize, link previews, a
phone's bottom sheet, a toolbar that fits a narrow window, a details panel beside the page, and
forms wired to React Hook Form. Each is hand-built per project today, and each is where keyboard,
screen-reader and touch bugs cluster (drag and drop most of all).

## Build or buy
| Option | Verdict |
|---|---|
| A table library (TanStack Table, AG Grid) | No. A second model beside React Aria's Table; AG Grid is heavy and licensed per feature; TanStack brings logic, not accessible markup. |
| A drag-and-drop library (dnd-kit) | No. React Aria's drag and drop is already installed, keyboard and screen-reader ready, and shares the collection model. |
| An upload service widget (Uppy, Filestack) | No. Third-party script and storage; the package sends and stores nothing (roadmap "Kept out"). |
| A colour-picker library | No. React Aria's ColorField and swatches fit the forms frame. |
| **React Aria's parts (already installed) wrapped in the house look, plus an adapter entry for React Hook Form** | **Yes.** Same model, checks and look as the rest. |

## Tech direction
- Everything in the main entry (owner): about 57 kB of React Aria code plus ours; the all-app line
  rises to the measured size, at most about 210 kB. Apps still pay only for the parts they import.
- One optional peer dependency, `react-hook-form`, used only by the new adapter entry; its dev
  install is a download and waits on the owner's word.
- React Aria's newest parts (Sheet 1.22, Wizard and ProgressList 1.23, PreviewTrigger 1.20) sit
  behind our own props, so a change in theirs stays inside the package. TokenField (alpha) is not
  used.
- ADR-018 records the main-entry decision (replacing ADR-017's rule for app parts), the adapter
  entry, the way without dragging, and DataTable's built-in or manual model.
