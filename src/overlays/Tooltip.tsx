'use client'
import { useMemo, type RefObject } from 'react'
import {
  Tooltip as RACTooltip,
  TooltipTrigger as RACTooltipTrigger,
  TooltipTriggerStateContext,
  type TooltipTriggerState,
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

export type AnchoredTooltipProps = Omit<
  TooltipProps,
  'isOpen' | 'defaultOpen' | 'onOpenChange' | 'triggerRef'
> & {
  /** The element it points at. */
  triggerRef: RefObject<Element | null>
  isOpen: boolean
  /** Called when it should close on its own (the page scrolled under it). */
  onClose?: () => void
}

/**
 * A tooltip its owner opens and points at an element: one tooltip for many items (the side menu's
 * strip), where a TooltipTrigger per item can't reach the focus. Give it a `key` per element so it
 * measures the new one.
 */
export function AnchoredTooltip({ isOpen, onClose, ...props }: AnchoredTooltipProps) {
  // React Aria 1.23's Tooltip reads its trigger's state from context even when isOpen is given
  const state = useMemo<TooltipTriggerState>(
    () => ({ isOpen, shouldSkipAnimation: false, open() {}, close: () => onClose?.() }),
    [isOpen, onClose],
  )
  return (
    <TooltipTriggerStateContext.Provider value={state}>
      <Tooltip isOpen={isOpen} {...props} />
    </TooltipTriggerStateContext.Provider>
  )
}
