export type HoneypotProps = {
  /** The field's name in the form data: something a bot wants to fill, such as 'website'. */
  name: string
  /** Its label, for bots that read labels. Default: the name, capitalised. */
  label?: string
}

/**
 * A field people never meet: visually hidden, hidden from screen readers, out of the Tab order and
 * without autofill. A bot that fills every field fills it too; the app drops a post where it isn't
 * empty. Classes only, no inline style (CSP).
 */
export function Honeypot({ name, label = name.charAt(0).toUpperCase() + name.slice(1) }: HoneypotProps) {
  return (
    <div data-slot="honeypot" aria-hidden="true" className="sr-only">
      <label>
        {label}
        <input type="text" name={name} defaultValue="" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  )
}
