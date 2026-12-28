'use client'
import type { ReactNode } from 'react'
import { Label, Meter as RACMeter, type MeterProps as RACMeterProps } from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass } from '../lib/compose.js'

export type MeterProps = Omit<RACMeterProps, 'children'> & {
  /** The words above the bar; they name the meter for screen readers. */
  label?: ReactNode
  /** Where the fill turns to warning and to danger, as shares of the whole (0 to 1). */
  thresholds?: { warning?: number; danger?: number }
}

/**
 * How full something is: storage, a quota, seats taken. Not progress (that is ProgressBar). The fill
 * is a quiet grey, turns warning from 80% and danger from 95%; the value text always shows, so colour is never the
 * only sign. `valueLabel` words it: "7.2 of 10 GB".
 */
export function Meter({ label, thresholds, className, ...props }: MeterProps) {
  const warning = thresholds?.warning ?? 0.8
  const danger = thresholds?.danger ?? 0.95
  return (
    <RACMeter
      data-slot="meter"
      {...props}
      className={composeClass(className, 'flex w-full flex-col gap-1.5')}
    >
      {({ percentage, valueText }) => {
        const share = percentage / 100
        const level = share >= danger ? 'danger' : share >= warning ? 'warning' : 'normal'
        return (
          <>
            <div className="flex justify-between gap-4">
              {label ? <Label className="text-small font-medium text-ink">{label}</Label> : <span />}
              <span className="text-small text-muted tabular-nums">{valueText}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-2">
              <div
                data-slot="meter-fill"
                data-level={level}
                className={cn(
                  'h-full rounded-full',
                  level === 'danger' ? 'bg-danger' : level === 'warning' ? 'bg-warning' : 'bg-muted',
                )}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </>
        )
      }}
    </RACMeter>
  )
}
