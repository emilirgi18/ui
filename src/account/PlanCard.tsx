import type { ReactNode } from 'react'
import { Badge } from '../data/Badge.js'
import { buttonProps } from '../foundations/buttonStyles.js'
import { cn } from '../lib/cn.js'
import { fill } from '../lib/fill.js'
import { CheckIcon } from '../lib/icons.js'
import { dayText } from '../lib/iso-dates.js'
import { safeHref } from '../lib/safe-href.js'

export type PlanStatus = 'active' | 'trial' | 'past-due' | 'cancels'

export type PlanCardLabels = {
  active: string
  /** `{date}` is when the trial ends. */
  trial: string
  /** A trial with no `statusDate`. */
  trialNoDate: string
  pastDue: string
  /** `{date}` is when the plan stops. */
  cancels: string
  /** A plan that stops, with no `statusDate`. */
  cancelsNoDate: string
}

const LABELS: PlanCardLabels = {
  active: 'Active',
  trial: 'Trial ends {date}',
  trialNoDate: 'Trial',
  pastDue: 'Past due',
  cancels: 'Cancels {date}',
  cancelsNoDate: 'Cancels at the end of the period',
}

const TONE = { active: 'success', trial: 'info', 'past-due': 'danger', cancels: 'warning' } as const

export type PlanCardProps = {
  /** The plan's name: the card's heading. */
  name: ReactNode
  /** The app's price text: "€24.00 a month". */
  price?: ReactNode
  /**
    Where the plan stands: active, trial (until `statusDate`), past-due or cancels (on `statusDate`). No line
    without it.
  */
  status?: PlanStatus
  /** For `trial` and `cancels`: an ISO date. */
  statusDate?: string
  /** What the plan includes, a line each. */
  features?: readonly ReactNode[]
  /** The app's links: "Change plan", "Cancel plan". */
  actions?: readonly { label: string; href: string }[]
  /** 2 by default. */
  headingLevel?: 2 | 3 | 4
  /** Sets how dates and numbers are written. Default `en-GB`. */
  locale?: string
  /** The zone the dates are shown in: UTC by default; pass the visitor's. */
  timeZone?: string
  /** Its words, for another language: the status lines. */
  labels?: Partial<PlanCardLabels>
  /** More under the features: the next charge, a note. */
  children?: ReactNode
  /** Classes for the card, merged with its own. */
  className?: string
}

/**
 * The plan in use (ADR-022): its name, price, a status badge with a word (never colour alone), what
 * it includes and the app's links. The package adds nothing up: the price is the app's text.
 * Server-safe.
 */
export function PlanCard({
  name,
  price,
  status,
  statusDate,
  features = [],
  actions = [],
  headingLevel = 2,
  locale = 'en-GB',
  timeZone = 'UTC',
  labels,
  children,
  className,
}: PlanCardProps) {
  const text = { ...LABELS, ...labels }
  const Heading = `h${headingLevel}` as const
  const date = statusDate ? dayText(statusDate, locale, timeZone) : ''
  const word =
    status === 'active'
      ? text.active
      : status === 'trial'
        ? date
          ? fill(text.trial, { date })
          : text.trialNoDate
        : status === 'past-due'
          ? text.pastDue
          : status === 'cancels'
            ? date
              ? fill(text.cancels, { date })
              : text.cancelsNoDate
            : null
  return (
    <section
      data-slot="plan-card"
      className={cn('flex flex-col gap-4 rounded-box border border-line bg-surface p-5 sm:p-6', className)}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-col gap-1">
          <Heading className="font-display text-lead font-semibold text-ink">{name}</Heading>
          {price ? <p className="text-body text-ink">{price}</p> : null}
        </div>
        {status && word ? (
          <Badge tone={TONE[status]} dot className="max-w-full whitespace-normal leading-tight">
            {word}
          </Badge>
        ) : null}
      </div>
      {features.length ? (
        <ul className="flex flex-col gap-2 text-small text-ink">
          {features.map((f, i) => (
            <li key={i} className="flex items-start gap-2">
              <CheckIcon className="mt-0.5 size-4 shrink-0 text-muted" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {children}
      {actions.length ? (
        <div className="flex flex-wrap gap-3">
          {actions.map((a, i) => (
            <a
              key={i}
              href={safeHref(a.href)}
              {...buttonProps({ variant: i === 0 ? 'secondary' : 'ghost', size: 'sm' })}
            >
              {a.label}
            </a>
          ))}
        </div>
      ) : null}
    </section>
  )
}
