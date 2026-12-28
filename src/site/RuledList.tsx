import type { ComponentProps } from 'react'
import { cn } from '../lib/cn.js'

/**
 * Rows, each closed by one hairline (none above the first). Projects, tools, dates and prices all use
 * it, so a page has one list look.
 */
export function RuledList({ className, ...props }: ComponentProps<'ul'>) {
  return <ul data-slot="ruled-list" className={cn('flex flex-col', className)} {...props} />
}

const DENSITY = { tight: 'py-3', normal: 'py-4', loose: 'py-5' } as const

export type RuledRowProps = ComponentProps<'li'> & {
  /** The row's vertical padding. */
  density?: keyof typeof DENSITY
}

/** One row of a RuledList, closed by a hairline; `density` sets its padding. */
export function RuledRow({ density = 'normal', className, ...props }: RuledRowProps) {
  return <li className={cn('border-b border-line', DENSITY[density], className)} {...props} />
}
