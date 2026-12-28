'use client'
import type { ReactNode } from 'react'
import {
  Label,
  ProgressBar as RACProgressBar,
  type ProgressBarProps as RACProgressBarProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass } from '../lib/compose.js'

export type ProgressBarProps = Omit<RACProgressBarProps, 'children'> & {
  /** The words above the bar; they name it for screen readers. */
  label?: ReactNode
  /** Show the value (e.g. "40%") beside the label. */
  showValue?: boolean
}

/** How far a task has got. `isIndeterminate` when the end is not known. */
export function ProgressBar({ label, showValue = true, className, ...props }: ProgressBarProps) {
  return (
    <RACProgressBar
      data-slot="progress"
      {...props}
      className={composeClass(className, 'flex w-full flex-col gap-1.5')}
    >
      {({ percentage, valueText, isIndeterminate }) => (
        <>
          {label || showValue ? (
            <div className="flex justify-between gap-4">
              {label ? <Label className="text-small font-medium text-ink">{label}</Label> : <span />}
              {showValue && !isIndeterminate ? (
                <span className="text-small text-muted">{valueText}</span>
              ) : null}
            </div>
          ) : null}
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <div
              data-slot="progress-fill"
              data-indeterminate={isIndeterminate || undefined}
              className={cn('h-full rounded-full bg-action', isIndeterminate && 'w-2/5')}
              style={isIndeterminate ? undefined : { width: `${percentage ?? 0}%` }}
            />
          </div>
        </>
      )}
    </RACProgressBar>
  )
}
