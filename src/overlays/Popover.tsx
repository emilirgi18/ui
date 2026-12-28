'use client'
import type { ReactNode } from 'react'
import {
  Dialog as RACDialog,
  DialogTrigger,
  Heading as RACHeading,
  OverlayArrow,
  Popover as RACPopover,
  type PopoverProps as RACPopoverProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass } from '../lib/compose.js'
import { surfaceStyles } from './styles.js'

export type PopoverProps = Omit<RACPopoverProps, 'children'> & {
  /** A heading at the top, which also names the popover for screen readers. */
  title?: ReactNode
  /** Its name when there is no title. */
  'aria-label'?: string
  /** A small arrow pointing at the trigger. */
  showArrow?: boolean
  /** Classes for the content box inside. */
  dialogClassName?: string
  /** What the popover shows. */
  children: ReactNode
}

/**
 * A non-modal panel anchored to its trigger. Put a button and the popover in a `PopoverTrigger`.
 * Focus moves into it, Escape or a click outside closes it, and focus returns to the trigger.
 */
export function Popover({
  title,
  'aria-label': ariaLabel,
  showArrow,
  dialogClassName,
  className,
  children,
  offset,
  ...props
}: PopoverProps) {
  return (
    <RACPopover
      data-slot="popover"
      offset={offset ?? (showArrow ? 12 : 8)}
      {...props}
      className={composeClass(className, cn(surfaceStyles, 'max-w-sm'))}
    >
      {showArrow ? <PopoverArrow /> : null}
      <RACDialog aria-label={ariaLabel} className={cn('p-4 outline-none', dialogClassName)}>
        {title ? (
          <RACHeading slot="title" className="mb-2 text-body font-medium text-ink">
            {title}
          </RACHeading>
        ) : null}
        {children}
      </RACDialog>
    </RACPopover>
  )
}

/**
 * The arrow from a popover to its trigger, turned to the side the popover opens on. Popover draws it
 * with `showArrow`; put it inside your own React Aria popover for the same look.
 */
export function PopoverArrow() {
  return (
    <OverlayArrow className="group">
      <svg
        width={12}
        height={12}
        viewBox="0 0 12 12"
        aria-hidden="true"
        className="block fill-surface stroke-line group-data-[placement=bottom]:rotate-180 group-data-[placement=left]:-rotate-90 group-data-[placement=right]:rotate-90"
      >
        <path d="M0 0 L6 6 L12 0" />
      </svg>
    </OverlayArrow>
  )
}

/** Wraps a trigger (a Button) and its Popover; opens on press. React Aria's DialogTrigger. */
export const PopoverTrigger = DialogTrigger
