import type { ReactNode } from 'react'
import { Badge } from '../data/Badge.js'
import { buttonProps } from '../foundations/buttonStyles.js'
import { cn } from '../lib/cn.js'
import { fill } from '../lib/fill.js'
import { dateTimeText } from '../lib/iso-dates.js'
import type { FormAction } from './form-parts.js'
import { FormMessage } from './message.js'

export type Session = {
  id: string
  /** "Firefox on Linux": the app's words for the browser and device. */
  device: string
  /** The app's place text: "Tartu, Estonia". */
  place?: string
  /** When it was last used: an ISO date and time. */
  lastActive: string
  /** The session this page was loaded in. */
  current?: boolean
}

export type SessionListLabels = {
  current: string
  /** `{date}` is when it was last used. */
  lastActive: string
  signOut: string
  /** The sign-out button's name for screen readers; `{device}` is its device. */
  signOutOf: string
  signOutOthers: string
}

const LABELS: SessionListLabels = {
  current: 'This device',
  lastActive: 'Last active {date}',
  signOut: 'Sign out',
  signOutOf: 'Sign out on {device}',
  signOutOthers: 'Sign out of all other devices',
}

export type SessionListProps = {
  /** The signed-in devices, the current one among them. */
  sessions: readonly Session[]
  /** Where the sign-outs post: `intent=revoke` with `session`, or `intent=revoke-others`. */
  action: FormAction
  /** Where it posts with a URL `action`: post (the default) or get. */
  method?: 'post' | 'get'
  /** Hidden fields posted with each: the app's token. */
  formFields?: ReactNode
  /** For the dates: `en-GB` by default. */
  locale?: string
  /** The zone the dates are shown in: UTC by default; pass the visitor's. */
  timeZone?: string
  /** Your answer to the last post, under the list and announced. */
  message?: ReactNode
  /** `danger` shows the message as an error; `success` as done. */
  tone?: 'success' | 'danger'
  /** Its words, for another language: the current mark, the last-active date and the sign-out buttons. */
  labels?: Partial<SessionListLabels>
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * Where the account is signed in (ADR-022): each device, its place, "This device" or when it was
 * last active, and a Sign out button for the others; then "Sign out of all other devices". Each
 * button is its own small form, so it works before the script. Server-safe.
 */
export function SessionList({
  sessions,
  action,
  method = 'post',
  formFields,
  locale = 'en-GB',
  timeZone = 'UTC',
  message,
  tone,
  labels,
  className,
}: SessionListProps) {
  const text = { ...LABELS, ...labels }
  const others = sessions.filter((s) => !s.current)
  const form = (children: ReactNode, extra?: ReactNode) => (
    <form action={action} method={typeof action === 'string' ? method : undefined}>
      {formFields}
      {extra}
      {children}
    </form>
  )
  return (
    <div data-slot="session-list" className={cn('flex flex-col gap-4', className)}>
      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {sessions.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-body font-medium text-ink">{s.device}</p>
              <p className="text-small text-muted">
                {[
                  s.place,
                  s.current
                    ? null
                    : fill(text.lastActive, { date: dateTimeText(s.lastActive, locale, timeZone) }),
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            {s.current ? (
              <Badge tone="success">{text.current}</Badge>
            ) : (
              form(
                <button
                  type="submit"
                  name="intent"
                  value="revoke"
                  aria-label={fill(text.signOutOf, { device: s.device })}
                  {...buttonProps({ variant: 'secondary', size: 'sm' })}
                >
                  {text.signOut}
                </button>,
                <input type="hidden" name="session" value={s.id} />,
              )
            )}
          </li>
        ))}
      </ul>
      {others.length > 0
        ? form(
            <button
              type="submit"
              name="intent"
              value="revoke-others"
              {...buttonProps({ variant: 'secondary', className: 'max-sm:w-full' })}
            >
              {text.signOutOthers}
            </button>,
          )
        : null}
      <FormMessage message={message} tone={tone} />
    </div>
  )
}
