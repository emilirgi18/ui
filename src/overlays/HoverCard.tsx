'use client'
import type { ReactNode } from 'react'
import {
  Popover as RACPopover,
  PreviewTrigger,
  type PopoverProps as RACPopoverProps,
  type PreviewTriggerProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { surfaceStyles } from '../lib/surface.js'

export type HoverCardTriggerProps = PreviewTriggerProps

/**
 * Wraps a link or button and its `HoverCard`. The card opens after `delay` (600 ms) of hover, on
 * keyboard focus or on a long press, and closes `closeDelay` (200 ms) after the pointer and focus
 * leave it; a tap or click still follows the link. React Aria's PreviewTrigger: the trigger must be
 * one of our links or buttons (or React Aria's), which take its props.
 */
export function HoverCardTrigger(props: HoverCardTriggerProps) {
  return <PreviewTrigger {...props} />
}

export type HoverCardProps = Pick<RACPopoverProps, 'placement' | 'offset' | 'crossOffset'> & {
  /** Its name for screen readers when it holds controls; it needs none for plain text. */
  'aria-label'?: string
  /** Classes for the floating card, merged with its own. */
  className?: string
  /** What the card shows. */
  children: ReactNode
}

/**
 * A card that shows more about its trigger: a person's details, a link's page. It may hold links and
 * buttons and stays open while the pointer or focus is in it; Escape closes it. It repeats what is
 * reachable elsewhere: never put the only way to an action in it.
 */
export function HoverCard({
  placement = 'bottom start',
  offset = 8,
  className,
  children,
  ...props
}: HoverCardProps) {
  return (
    <RACPopover
      data-slot="popover"
      data-variant="hover-card"
      placement={placement}
      offset={offset}
      {...props}
      className={cn(
        surfaceStyles,
        'w-max max-w-[min(20rem,calc(100vw-2rem))] p-4 text-body text-ink',
        className,
      )}
    >
      {children}
    </RACPopover>
  )
}
