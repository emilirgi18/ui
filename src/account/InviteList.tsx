import type { ReactNode } from 'react'
import { Badge } from '../data/Badge.js'
import { buttonProps } from '../foundations/buttonStyles.js'
import { cn } from '../lib/cn.js'
import { fill } from '../lib/fill.js'
import { dayText } from '../lib/iso-dates.js'
import type { FormAction } from './form-parts.js'
import { FormMessage } from './message.js'

export type Invite = {
  id: string
  email: string
  /** The role's words, as the app shows them. */
  role: string
  /** When it was sent: an ISO date. */
  sent: string
  expired?: boolean
}

export type InviteListLabels = {
  /** `{date}` is when it was sent. */
  sent: string
  expired: string
  resend: string
  /** `{email}`. */
  resendOf: string
  revoke: string
  /** `{email}`. */
  revokeOf: string
}

const LABELS: InviteListLabels = {
  sent: 'Sent {date}',
  expired: 'Expired',
  resend: 'Resend',
  resendOf: 'Resend the invite to {email}',
  revoke: 'Revoke',
  revokeOf: 'Revoke the invite to {email}',
}

export type InviteListProps = {
  /** The invites still open, newest first as given. */
  invites: readonly Invite[]
  /** Where it posts: `intent=resend` or `intent=revoke`, with `invite`. */
  action: FormAction
  /** Where it posts with a URL `action`: post (the default) or get. */
  method?: 'post' | 'get'
  /** Hidden fields posted with it: a CSRF token, where to go next. */
  formFields?: ReactNode
  /** Sets how dates and numbers are written. Default `en-GB`. */
  locale?: string
  /** The zone the dates are shown in: UTC by default; pass the visitor's. */
  timeZone?: string
  /** Your answer to the last post, under the list and announced. */
  message?: ReactNode
  /** `danger` shows the message as an error; `success` as done. */
  tone?: 'success' | 'danger'
  /** Its words, for another language: the sent date, the expired mark and the buttons. */
  labels?: Partial<InviteListLabels>
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * Invites not yet taken up (ADR-022 §9): the address, the role, when it was sent (or "Expired"), and
 * Resend and Revoke, each row a small form that works before the script. Server-safe.
 */
export function InviteList({
  invites,
  action,
  method = 'post',
  formFields,
  locale = 'en-GB',
  timeZone = 'UTC',
  message,
  tone,
  labels,
  className,
}: InviteListProps) {
  const text = { ...LABELS, ...labels }
  return (
    <div data-slot="invite-list" className={cn('flex flex-col gap-4', className)}>
      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {invites.map((inv) => (
          <li key={inv.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-body font-medium break-all text-ink">{inv.email}</p>
              <p className="flex flex-wrap items-center gap-2 text-small text-muted">
                <span>{inv.role}</span>
                <span aria-hidden="true"> · </span>
                {inv.expired ? (
                  <Badge tone="warning" size="sm">
                    {text.expired}
                  </Badge>
                ) : (
                  <span>{fill(text.sent, { date: dayText(inv.sent, locale, timeZone) })}</span>
                )}
              </p>
            </div>
            <form
              action={action}
              method={typeof action === 'string' ? method : undefined}
              className="flex flex-wrap gap-2"
            >
              {formFields}
              <input type="hidden" name="invite" value={inv.id} />
              <button
                type="submit"
                name="intent"
                value="resend"
                aria-label={fill(text.resendOf, { email: inv.email })}
                {...buttonProps({ variant: 'secondary', size: 'sm' })}
              >
                {text.resend}
              </button>
              <button
                type="submit"
                name="intent"
                value="revoke"
                aria-label={fill(text.revokeOf, { email: inv.email })}
                {...buttonProps({ variant: 'ghost', size: 'sm' })}
              >
                {text.revoke}
              </button>
            </form>
          </li>
        ))}
      </ul>
      <FormMessage message={message} tone={tone} />
    </div>
  )
}
