import { Meter } from '../feedback/Meter.js'
import { cn } from '../lib/cn.js'
import { fill } from '../lib/fill.js'
import { dayText } from '../lib/iso-dates.js'

export type Usage = {
  id: string
  label: string
  used: number
  limit: number
  /** "GB", "seats": after the numbers. */
  unit?: string
  /** When it starts again: an ISO date. */
  resets?: string
}

export type UsageMetersLabels = {
  /** `{used}`, `{limit}` and `{unit}`. */
  value: string
  /** `{date}` is when it starts again. */
  resets: string
}

const LABELS: UsageMetersLabels = { value: '{used} of {limit} {unit}', resets: 'Resets {date}' }

export type UsageMetersProps = {
  /** What is used against each limit, a meter each. */
  usage: readonly Usage[]
  /** Where each turns warning and danger, as shares of the limit: 0.8 and 0.95 by default. */
  thresholds?: { warning?: number; danger?: number }
  /** Sets how dates and numbers are written. Default `en-GB`. */
  locale?: string
  /** The zone the dates are shown in: UTC by default; pass the visitor's. */
  timeZone?: string
  /** Its words, for another language: the value line and the reset date. */
  labels?: Partial<UsageMetersLabels>
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * What the plan allows and how much is used (ADR-022): a Meter each, "7.2 of 10 GB" in words beside
 * the colour, and when it resets. Server-safe: each Meter is a client part.
 */
export function UsageMeters({
  usage,
  thresholds,
  locale = 'en-GB',
  timeZone = 'UTC',
  labels,
  className,
}: UsageMetersProps) {
  const text = { ...LABELS, ...labels }
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })
  return (
    <ul data-slot="usage-meters" className={cn('flex flex-col gap-6', className)}>
      {usage.map((u) => (
        <li key={u.id} className="flex flex-col gap-1.5">
          <Meter
            label={u.label}
            value={u.used}
            minValue={0}
            maxValue={Math.max(u.limit, 0.000001)}
            thresholds={thresholds}
            valueLabel={fill(text.value, {
              used: number.format(u.used),
              limit: number.format(u.limit),
              unit: u.unit ?? '',
            }).trim()}
          />
          {u.resets ? (
            <p className="text-small text-muted">
              {fill(text.resets, { date: dayText(u.resets, locale, timeZone) })}
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
