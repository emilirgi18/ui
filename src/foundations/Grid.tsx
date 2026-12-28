import type { ComponentProps, ElementType } from 'react'
import { cn } from '../lib/cn.js'

/*
  The 12-column grid. Spans and starts are literal class strings so Tailwind finds every one of them in
  the built files. Breakpoints: base, sm (640), md (768), lg (1024), xl (1280).
*/

export type Cols = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
export type Responsive<T> = T | { base?: T; sm?: T; md?: T; lg?: T; xl?: T }

const SPAN = {
  base: [
    '',
    'col-span-1',
    'col-span-2',
    'col-span-3',
    'col-span-4',
    'col-span-5',
    'col-span-6',
    'col-span-7',
    'col-span-8',
    'col-span-9',
    'col-span-10',
    'col-span-11',
    'col-span-12',
  ],
  sm: [
    '',
    'sm:col-span-1',
    'sm:col-span-2',
    'sm:col-span-3',
    'sm:col-span-4',
    'sm:col-span-5',
    'sm:col-span-6',
    'sm:col-span-7',
    'sm:col-span-8',
    'sm:col-span-9',
    'sm:col-span-10',
    'sm:col-span-11',
    'sm:col-span-12',
  ],
  md: [
    '',
    'md:col-span-1',
    'md:col-span-2',
    'md:col-span-3',
    'md:col-span-4',
    'md:col-span-5',
    'md:col-span-6',
    'md:col-span-7',
    'md:col-span-8',
    'md:col-span-9',
    'md:col-span-10',
    'md:col-span-11',
    'md:col-span-12',
  ],
  lg: [
    '',
    'lg:col-span-1',
    'lg:col-span-2',
    'lg:col-span-3',
    'lg:col-span-4',
    'lg:col-span-5',
    'lg:col-span-6',
    'lg:col-span-7',
    'lg:col-span-8',
    'lg:col-span-9',
    'lg:col-span-10',
    'lg:col-span-11',
    'lg:col-span-12',
  ],
  xl: [
    '',
    'xl:col-span-1',
    'xl:col-span-2',
    'xl:col-span-3',
    'xl:col-span-4',
    'xl:col-span-5',
    'xl:col-span-6',
    'xl:col-span-7',
    'xl:col-span-8',
    'xl:col-span-9',
    'xl:col-span-10',
    'xl:col-span-11',
    'xl:col-span-12',
  ],
} as const

const START = {
  base: [
    '',
    'col-start-1',
    'col-start-2',
    'col-start-3',
    'col-start-4',
    'col-start-5',
    'col-start-6',
    'col-start-7',
    'col-start-8',
    'col-start-9',
    'col-start-10',
    'col-start-11',
    'col-start-12',
  ],
  sm: [
    '',
    'sm:col-start-1',
    'sm:col-start-2',
    'sm:col-start-3',
    'sm:col-start-4',
    'sm:col-start-5',
    'sm:col-start-6',
    'sm:col-start-7',
    'sm:col-start-8',
    'sm:col-start-9',
    'sm:col-start-10',
    'sm:col-start-11',
    'sm:col-start-12',
  ],
  md: [
    '',
    'md:col-start-1',
    'md:col-start-2',
    'md:col-start-3',
    'md:col-start-4',
    'md:col-start-5',
    'md:col-start-6',
    'md:col-start-7',
    'md:col-start-8',
    'md:col-start-9',
    'md:col-start-10',
    'md:col-start-11',
    'md:col-start-12',
  ],
  lg: [
    '',
    'lg:col-start-1',
    'lg:col-start-2',
    'lg:col-start-3',
    'lg:col-start-4',
    'lg:col-start-5',
    'lg:col-start-6',
    'lg:col-start-7',
    'lg:col-start-8',
    'lg:col-start-9',
    'lg:col-start-10',
    'lg:col-start-11',
    'lg:col-start-12',
  ],
  xl: [
    '',
    'xl:col-start-1',
    'xl:col-start-2',
    'xl:col-start-3',
    'xl:col-start-4',
    'xl:col-start-5',
    'xl:col-start-6',
    'xl:col-start-7',
    'xl:col-start-8',
    'xl:col-start-9',
    'xl:col-start-10',
    'xl:col-start-11',
    'xl:col-start-12',
  ],
} as const

const BREAKPOINTS = ['base', 'sm', 'md', 'lg', 'xl'] as const

function resolve(table: typeof SPAN | typeof START, value?: Responsive<Cols>) {
  if (value === undefined) return []
  if (typeof value === 'number') return [table.base[value]]
  return BREAKPOINTS.map((bp) => {
    const n = value[bp]
    return n ? table[bp][n] : ''
  })
}

export type GridProps<T extends ElementType = 'div'> = {
  /** The element to render, a div by default (`'section'`, `'ul'`). */
  as?: T
} & Omit<ComponentProps<T>, 'as'>

/** A 12-column grid row (`.grid-12`). Children are full width until a `Col` gives them a span. */
export function Grid<T extends ElementType = 'div'>({ as, className, ...props }: GridProps<T>) {
  const Tag = (as ?? 'div') as ElementType
  return <Tag className={cn('grid-12', className)} {...props} />
}

export type ColProps<T extends ElementType = 'div'> = {
  /** The element to render, a div by default (`'li'`). */
  as?: T
  /** Columns spanned: a number for every width, or per breakpoint, `{ base: 12, lg: 5 }`. */
  span?: Responsive<Cols>
  /** The column it starts on (1–12), per breakpoint like `span`. */
  start?: Responsive<Cols>
} & Omit<ComponentProps<T>, 'as'>

/** A cell on the column lines. */
export function Col<T extends ElementType = 'div'>({ as, span, start, className, ...props }: ColProps<T>) {
  const Tag = (as ?? 'div') as ElementType
  return <Tag className={cn(resolve(SPAN, span), resolve(START, start), className)} {...props} />
}
