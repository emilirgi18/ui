/* The field's class strings, with no client code, so a Server Component can style its own field with them. */

/** The column every field stands in: label, control, help, error. */
export const fieldStyles = 'group flex flex-col gap-1.5'

/** Text inputs and select triggers. */
export const inputStyles = [
  'h-11 w-full min-w-0 rounded-control border border-line-strong bg-surface px-3 text-body text-ink',
  'placeholder:text-muted',
  'hovered:border-ink/60',
  'outline-none data-focused:outline-solid data-focused:outline-2 data-focused:outline-offset-2 data-focused:outline-focus',
  'data-invalid:border-danger group-data-invalid:border-danger',
  'data-disabled:cursor-not-allowed data-disabled:opacity-50',
].join(' ')
