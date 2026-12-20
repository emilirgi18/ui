# Staff Engineer: wave-8

**Date:** 2026-12-20

## Patterns
- One component per file. `src/forms/`: `FileUpload.tsx`, `TagInput.tsx`, `ColorField.tsx`.
  `src/navigation/`: `Wizard.tsx`, `ProgressList.tsx`, `Inspector.tsx` (with AppShell's new props).
  `src/data/`: `ListView.tsx`, `Tree.tsx`, `DataTable.tsx`, `reorder.ts` (helpers and the event
  mapping). `src/overlays/`: `HoverCard.tsx`, `Sheet.tsx`. `src/foundations/Toolbar.tsx` gains
  `ToolbarAction` and `overflow`. `src/lib/handle-menu.tsx` (internal). `src/react-hook-form/`:
  `FormField.tsx`, `fields.tsx`, `index.ts`.
- Tests: `file-upload.test.tsx`, `tag-input.test.tsx`, `color-field.test.tsx` in `src/forms`;
  `wizard.test.tsx`, `progress-list.test.tsx`, `inspector.test.tsx` in `src/navigation`;
  `list-view.test.tsx`, `tree.test.tsx`, `data-table.test.tsx`, `reorder.test.ts` in `src/data`;
  `hover-card.test.tsx`, `sheet.test.tsx` in `src/overlays`; `toolbar-more.test.tsx` in
  `src/foundations`; `react-hook-form.test.tsx` in `src/react-hook-form`; the server-render block.
- Stories: `Inputs.stories.tsx` ("Forms/Files, tags and colour"), `Steps.stories.tsx`
  ("Navigation/Steps"), `Collections.stories.tsx` ("Data/Lists, trees and tables"),
  `Panels.stories.tsx` ("Overlays/Hover cards and sheets"), the More menu in `Tools.stories.tsx`, the
  inspector in `AppNavigation.stories.tsx`, `ReactHookForm.stories.tsx` ("Forms/React Hook Form").
- `data-slot` names: `file-upload`, `file-drop`, `file-list`, `file-item`, `tag-input`,
  `color-field`, `swatches`, `wizard`, `wizard-steps`, `wizard-step`, `wizard-panel`,
  `wizard-buttons`, `progress-list`, `progress-item`, `list-view`, `list-item`, `tree`, `tree-item`,
  `data-table`, `drag-handle`, `drop-line`, `load-more`, `hover-card`, `sheet`, `toolbar-more`,
  `inspector`, `inspector-handle`.
- Every visible string a prop with an English default (`labels` when several); counts and sizes by
  `locale` (`Intl.NumberFormat`, `Intl.PluralRules`).
- Defaults are today's looks: existing stories keep their geometry against `4f4b643`.
- Story data: invented names, towns only, `.example` addresses, no phone numbers; files and images
  from the existing story assets.

## Cross-cutting
- **Contrast:** no new tokens. The drop line in the action colour on bg (an existing pair); the
  current step and the selected swatch use the ring of the focus pair; done steps a check plus words,
  never colour alone.
- **Focus rings:** `focusRing` on every row, handle, swatch, tag, step and button.
- **Tap size:** 44px on touch for rows, handles, remove buttons, swatches, steps and the More button.
- **safeHref** on every `href` handed to a React Aria row (ListView, Tree, DataTable).
- **Server render:** every new part in `server-render.test.tsx`; URL props fed `javascript:`; inline
  styles only those the README lists (long lists' positions, column widths, Tree's level, the
  inspector's width).
- **Development warnings:** `warnOnce`, skipped only when `NODE_ENV` is known to be `production`.
- **Object URLs** (previews) freed on remove and unmount; no listeners left behind (ResizeObserver,
  pointer listeners on the handles).
