# Engineering Manager: wave-8

**Date:** 2026-12-20 · **Branch:** `wave-8` · **Release:** with wave 7 as 0.5.0 if Version PR #9 is
still open when wave 8 reaches `main`, else 0.6.0; published only on the owner's word

## Plan: W0–W5, 27 tasks (half a day or less each)
| Batch | Task | Depends on |
|---|---|---|
| W0 Spike | T0.1 Long lists: Virtualizer with our Table and GridList; server HTML (inline styles?), hydration, sticky header, 1,000 rows; the load-more row with and without `height` | — |
| | T0.2 Reordering: `useDragAndDrop` with `pointerDragSource: 'handle'` in GridList, Tree and Table; keyboard moves in jsdom; a press-without-drag menu on the handle beside React Aria's drag button | — |
| | T0.3 Sheet at 320 and 390 (stops, swipe, Close, inline styles, reduced motion); Wizard panels kept mounted and posting in one form; PreviewTrigger on focus | — |
| | T0.4 Files: DropZone and FileTrigger; setting a file input's files with `DataTransfer` in Chromium and Firefox; FormData; first size readings for each heavy part with real code | — |
| W1 Input | T1.1 FileUpload with refusals, the list, removal and focus | T0.4 |
| | T1.2 FileUpload previews | T1.1 |
| | T1.3 TagInput | — |
| | T1.4 ColorField and swatches | — |
| | T1.5 Wizard and WizardButtons | T0.3 |
| | T1.6 ProgressList | — |
| | T1.7 Tests and stories for W1; sizes measured, FileUpload and ColorField lines | T1.1–T1.6 |
| W2 Data | T2.1 The drag-handle press menu; `reorder.ts` (event mapping, `reorderItems`, `moveTreeItems`) | T0.2 |
| | T2.2 ListView (selection, links, empty, long lists, load more, reorder) | T0.1, T2.1 |
| | T2.3 Tree (expand, selection, links, reorder with drop into, load more) | T2.1 |
| | T2.4 DataTable: columns, sorting, filtering, the count line, selection | — |
| | T2.5 DataTable: column widths (keys and the press menu), long lists, load more, reorder | T0.1, T2.1, T2.4 |
| | T2.6 Tests and stories for W2; sizes measured, DataTable and ListView lines | T2.1–T2.5 |
| W3 Overlays and layout | T3.1 HoverCard | T0.3 |
| | T3.2 Sheet | T0.3 |
| | T3.3 Toolbar's More menu | — |
| | T3.4 The inspector sidebar (AppShell props, resize handle with keys and the press menu, Sheet under 1280px) | T2.1, T3.2 |
| | T3.5 Tests and stories for W3; sizes measured | T3.1–T3.4 |
| W4 Adapter | T4.0 The owner's word on the `react-hook-form` download; install | — |
| | T4.1 The entry, FormField and the value mappings | T4.0 |
| | T4.2 The ready-wired fields | T4.1, W1 |
| | T4.3 Tests and a story; check-dist allows `react-hook-form` only in the adapter | T4.2 |
| W5 Release prep | T5.1 Server render, README, size-limit, ADR-018 final, changeset; `check`, geometry against `4f4b643`, sweeps in Chromium and Firefox, 200% text | W1–W4 |

## Risks to the plan
- T0.1 and T0.2 may change T2.2–T2.5 (fallbacks in the spec's §7).
- The all-app line: measured after each batch; past about 210 kB, stop and ask.
- T4.0 waits on the owner; W5 can start its docs meanwhile.
