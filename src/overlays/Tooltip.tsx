'use client'
import {
  Tooltip as RACTooltip,
  TooltipTrigger as RACTooltipTrigger,
  type TooltipProps as RACTooltipProps,
  type TooltipTriggerComponentProps,
} from 'react-aria-components'
import { composeClass } from '../lib/compose.js'

export type TooltipProps = RACTooltipProps

/**
 * A short label shown on hover or keyboard focus. Never the only place a control is named: an icon
 * button still needs its own label.
 */
export function Tooltip({ offset = 8, className, ...props }: TooltipProps) {
  return (
    <RACTooltip
      data-slot="tooltip"
      offset={offset}
      {...props}
      className={composeClass(
        className,
        'max-w-64 rounded-control bg-ink px-2.5 py-1.5 text-small text-bg shadow-overlay',
      )}
    />
  )
}

/** Wraps the trigger and its Tooltip. Opens after 600ms of hover, at once on keyboard focus. */
export function TooltipTrigger({ delay = 600, closeDelay = 200, ...props }: TooltipTriggerComponentProps) {
  return <RACTooltipTrigger delay={delay} closeDelay={closeDelay} {...props} />
}
