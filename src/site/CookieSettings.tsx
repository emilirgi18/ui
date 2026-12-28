import type { ReactNode } from 'react'
import { buttonProps } from '../foundations/buttonStyles.js'
import { cn } from '../lib/cn.js'

export type CookieCategory = {
  /** Posted as a `cookies` value when chosen: `analytics`. */
  id: string
  label: ReactNode
  /** What the cookies do, in a sentence. */
  description?: ReactNode
  /** Needed for the site to work: shown as "Always on", never a choice, never posted. */
  required?: boolean
}

export type CookieSettingsLabels = {
  alwaysOn?: string
  save?: string
  accept?: string
  reject?: string
}

export type CookieSettingsProps = {
  /** The kinds of cookie, each with its switch, in order; one may be always on. */
  categories: CookieCategory[]
  /** The ids the visitor chose before: their switches start on. */
  value?: readonly string[]
  /**
   * Where the choice goes: a URL (a plain form post, working before the page's script runs) or a
   * React action. It receives `intent` (`save`, `accept` or `reject`) and, with `save`, each chosen
   * id as `cookies` (`formData.getAll('cookies')`). The package stores nothing and sets no cookie.
   */
  action: string | ((formData: FormData) => void | Promise<void>)
  /** For a URL action. */
  method?: 'post' | 'get'
  /** Hidden fields posted with the choice: a token, the page to return to. */
  formFields?: ReactNode
  /** Your answer after a save, shown under the buttons and announced. */
  message?: ReactNode
  /** `danger` shows the message as an error. */
  tone?: 'success' | 'danger'
  /** Prefix for the ids that tie each switch to its words; unique on the page. */
  id?: string
  /** Its words, for another language: the always-on mark and the buttons. */
  labels?: CookieSettingsLabels
  /** Classes for the `<form>`, merged with its own. */
  className?: string
}

const LABELS = {
  alwaysOn: 'Always on',
  save: 'Save choices',
  accept: 'Accept all',
  reject: 'Reject all',
}

/**
 * The cookie settings page's form: each kind of cookie with what it does, a switch for each optional
 * kind, and Save choices, Accept all and Reject all. The switches are native checkboxes, so the page
 * works the same before its script runs and after. Server-safe.
 */
export function CookieSettings({
  categories,
  value = [],
  action,
  method = 'post',
  formFields,
  message,
  tone = 'success',
  id = 'cookie-settings',
  labels,
  className,
}: CookieSettingsProps) {
  const text = { ...LABELS, ...labels }
  const failed = tone === 'danger' && message != null && message !== ''
  const button = (variant: 'primary' | 'secondary') => buttonProps({ variant, className: 'max-sm:w-full' })
  return (
    <form
      data-slot="cookie-settings"
      action={action}
      method={typeof action === 'string' ? method : undefined}
      className={cn('flex flex-col gap-6', className)}
    >
      {formFields}
      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {categories.map((c) => {
          const label = `${id}-${c.id}`
          const line = c.description ? `${label}-line` : undefined
          return (
            <li key={c.id} className="flex items-start justify-between gap-6 py-5">
              <div className="flex min-w-0 flex-col gap-1">
                <span id={label} className="text-body font-medium text-ink">
                  {c.label}
                </span>
                {c.description ? (
                  <p id={line} className="max-w-[60ch] text-small text-pretty text-muted">
                    {c.description}
                  </p>
                ) : null}
              </div>
              {c.required ? (
                <span className="inline-flex min-h-11 shrink-0 items-center text-small font-medium text-muted">
                  {text.alwaysOn}
                </span>
              ) : (
                <span
                  data-slot="cookie-switch"
                  className="relative inline-flex h-11 w-10 shrink-0 items-center"
                >
                  <input
                    type="checkbox"
                    role="switch"
                    name="cookies"
                    value={c.id}
                    defaultChecked={value.includes(c.id)}
                    aria-labelledby={label}
                    aria-describedby={line}
                    className="peer absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0"
                  />
                  {/* our Switch's look, on the native box: it follows `checked` without the script */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none h-6 w-10 rounded-full border border-line-strong bg-surface-2 peer-checked:border-action peer-checked:bg-action peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus peer-focus-visible:outline-solid"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-1 size-4 -translate-y-1/2 rounded-full bg-muted transition-[left] peer-checked:left-5 peer-checked:bg-action-ink motion-reduce:transition-none"
                  />
                </span>
              )}
            </li>
          )
        })}
      </ul>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-3">
          <button type="submit" name="intent" value="save" {...button('primary')}>
            {text.save}
          </button>
          <button type="submit" name="intent" value="accept" {...button('secondary')}>
            {text.accept}
          </button>
          <button type="submit" name="intent" value="reject" {...button('secondary')}>
            {text.reject}
          </button>
        </div>
        <p
          role={failed ? 'alert' : 'status'}
          data-slot="cookie-settings-message"
          className={cn('text-small font-medium empty:sr-only', failed ? 'text-danger' : 'text-success')}
        >
          {message}
        </p>
      </div>
    </form>
  )
}
