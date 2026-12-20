/** The one floating surface: popovers, menus, a select's list. */
export const surfaceStyles = 'rounded-box border border-line bg-surface text-ink shadow-overlay outline-none'

/** A row in a list or menu: the focused row is tinted, the selected one bold. */
export const listItemStyles = [
  'relative flex cursor-pointer items-center gap-2 rounded-[6px] px-2.5 py-2 text-body text-ink outline-none select-none',
  'pointer-coarse:min-h-11',
  'data-focused:bg-surface-2 data-pressed:bg-surface-2',
  'data-disabled:cursor-not-allowed data-disabled:opacity-50',
].join(' ')
