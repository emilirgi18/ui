import type { ReactNode } from 'react'
import { cn } from '../lib/cn.js'

export type MarkProps = {
  /** A letter or two, or an SVG drawing (in `currentColor`, which is the action ink). */
  children: ReactNode
  /** Its name for screen readers; leave it out when the name is written beside it. */
  label?: string
  /** Classes for the tile, merged with its own. */
  className?: string
}

/** A brand mark: a small rounded tile in the action colour with a letter or a drawing on it. */
export function Mark({ children, label, className }: MarkProps) {
  return (
    <span
      data-slot="mark"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        'inline-grid size-7 shrink-0 place-items-center rounded-[7px] bg-action font-display text-small font-medium leading-none text-action-ink [&>svg]:size-full',
        className,
      )}
    >
      {children}
    </span>
  )
}
