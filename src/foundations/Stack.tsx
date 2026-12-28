import type { ComponentProps, ElementType } from 'react'
import { cn } from '../lib/cn.js'

const GAP = {
  0: 'gap-0',
  1: 'gap-1',
  2: 'gap-2',
  3: 'gap-3',
  4: 'gap-4',
  5: 'gap-5',
  6: 'gap-6',
  8: 'gap-8',
  10: 'gap-10',
  12: 'gap-12',
  16: 'gap-16',
} as const
const ALIGN = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
  baseline: 'items-baseline',
} as const
const JUSTIFY = {
  start: 'justify-start',
  center: 'justify-center',
  end: 'justify-end',
  between: 'justify-between',
} as const

export type StackProps<T extends ElementType = 'div'> = {
  /** The element to render, a div by default (`'ul'`, `'form'`). */
  as?: T
  /** `column` (default) stacks; `row` lines up. */
  direction?: 'column' | 'row'
  /** Space between children, in 4px steps. */
  gap?: keyof typeof GAP
  /**
    How children line up across the stack: start, center, end, stretch or baseline. The browser's (stretch)
    without it.
  */
  align?: keyof typeof ALIGN
  /** How children spread along the stack: start, center, end or between. */
  justify?: keyof typeof JUSTIFY
  /** Let a row wrap onto more lines. */
  wrap?: boolean
} & Omit<ComponentProps<T>, 'as'>

/** A flex column or row with even spacing. */
export function Stack<T extends ElementType = 'div'>({
  as,
  direction = 'column',
  gap = 4,
  align,
  justify,
  wrap,
  className,
  ...props
}: StackProps<T>) {
  const Tag = (as ?? 'div') as ElementType
  return (
    <Tag
      className={cn(
        'flex',
        direction === 'column' ? 'flex-col' : 'flex-row',
        GAP[gap],
        align && ALIGN[align],
        justify && JUSTIFY[justify],
        wrap && 'flex-wrap',
        className,
      )}
      {...props}
    />
  )
}
