import type { ReactNode } from 'react'
import { buttonProps } from '../foundations/buttonStyles.js'
import { cn } from '../lib/cn.js'
import type { FormAction } from './form-parts.js'
import { FormMessage } from './message.js'
import { escapePattern } from './pattern.js'

export type ConfirmPanelProps = {
  action: FormAction
  method?: 'post' | 'get'
  /** Hidden fields: the intent, the ids, the app's token. */
  fields: ReactNode
  /** The words of the button that opens it ("Delete account"). */
  summary: ReactNode
  /** What will be lost. */
  children?: ReactNode
  /** A word the visitor types to confirm, posted as `confirm`. */
  word?: string
  /** "Type {word} to confirm": `{word}` is shown bold. */
  prompt: string
  /** The final button's words. */
  submit: ReactNode
  /** Open from the start: after a failed post. */
  open?: boolean
  size?: 'sm' | 'md'
  message?: ReactNode
  tone?: 'success' | 'danger'
  /** The field's id (a page may hold several). */
  id: string
  className?: string
}

/**
 * A destructive step behind a `<details>` panel (ADR-022 §6), working before the script: the button
 * opens the panel with what will be lost, the typed word when asked (its `pattern` is the word, so
 * the browser posts only when it matches) and the final danger button. Focus stays where it is.
 * Server-safe.
 */
export function ConfirmPanel({
  action,
  method = 'post',
  fields,
  summary,
  children,
  word,
  prompt,
  submit,
  open,
  size = 'md',
  message,
  tone = 'success',
  id,
  className,
}: ConfirmPanelProps) {
  const typed = word?.trim()
  const [before, after = ''] = prompt.split('{word}')
  return (
    <details data-slot="confirm" open={open || undefined} className={cn('group', className)}>
      <summary
        {...buttonProps({
          variant: 'secondary',
          size,
          className: 'w-fit list-none text-danger hovered:bg-danger/8 [&::-webkit-details-marker]:hidden',
        })}
      >
        {summary}
      </summary>
      <form
        action={action}
        method={typeof action === 'string' ? method : undefined}
        className="mt-3 flex flex-col gap-4 rounded-box border border-danger/40 bg-surface p-4"
      >
        {fields}
        {children ? <div className="text-small text-ink">{children}</div> : null}
        {typed ? (
          <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="text-small font-medium text-ink">
              {before}
              <strong className="font-semibold">{typed}</strong>
              {after}
            </label>
            <input
              id={id}
              name="confirm"
              required
              pattern={escapePattern(typed)}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck={false}
              className="h-11 w-full min-w-0 rounded-control border border-line-strong bg-surface px-3 text-body text-ink outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus focus-visible:outline-solid user-invalid:border-danger"
            />
          </div>
        ) : null}
        <button type="submit" {...buttonProps({ variant: 'danger', size, className: 'w-fit max-sm:w-full' })}>
          {submit}
        </button>
        <FormMessage message={message} tone={tone} />
      </form>
    </details>
  )
}
