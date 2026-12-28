import type { ComponentProps, ElementType, ReactNode } from 'react'
import { cn } from '../lib/cn.js'

/*
  Type. One size per kind of element; headings at weight 400 with tight tracking (size carries them,
  never bold); text people read at 16px or more.
*/

const HEADING_SIZE = {
  hero: 'text-hero tracking-display-xl font-normal',
  h1: 'text-h1 tracking-display-xl font-normal',
  h2: 'text-h2 tracking-display font-normal',
  h3: 'text-h3 tracking-display font-normal',
  card: 'text-lead font-medium tracking-normal',
} as const

export type HeadingSize = keyof typeof HEADING_SIZE

export type HeadingProps = Omit<ComponentProps<'h2'>, 'children'> & {
  /** The outline level (h1–h6). Pick it for the document; pick the look with `size`. */
  level: 1 | 2 | 3 | 4 | 5 | 6
  /** The look, whatever the level: hero, h1, h2, h3 or card. Without it, the level's own size. */
  size?: HeadingSize
  /** A quieter second sentence in the muted colour. */
  quiet?: ReactNode
  /** The heading's words. */
  children: ReactNode
}

const DEFAULT_SIZE: Record<HeadingProps['level'], HeadingSize> = {
  1: 'h1',
  2: 'h2',
  3: 'h3',
  4: 'card',
  5: 'card',
  6: 'card',
}

/**
 * A heading: `level` is its place in the outline (h1 to h6), `size` its look, so the two are picked
 * apart. Size carries it, at weight 400; `quiet` adds a second sentence in the muted colour.
 */
export function Heading({ level, size, quiet, className, children, ...props }: HeadingProps) {
  const Tag = `h${level}` as ElementType
  return (
    <Tag
      data-slot="heading"
      className={cn('text-ink', HEADING_SIZE[size ?? DEFAULT_SIZE[level]], className)}
      {...props}
    >
      {children}
      {quiet ? (
        <>
          {' '}
          <span className="text-muted">{quiet}</span>
        </>
      ) : null}
    </Tag>
  )
}

const TEXT_SIZE = { lead: 'text-lead', body: 'text-body', small: 'text-small' } as const
const TONE = { ink: 'text-ink', muted: 'text-muted' } as const

export type TextProps<T extends ElementType = 'p'> = {
  /** The element to render, a p by default (`'span'`, `'li'`). */
  as?: T
  /** lead, body (the default, 16/26) or small (14/20, for meta). */
  size?: keyof typeof TEXT_SIZE
  /** ink (the default) or muted. */
  tone?: keyof typeof TONE
  /** Keep lines under 62 characters. */
  measure?: boolean
} & Omit<ComponentProps<T>, 'as'>

/** Running text: lead, body (16/26) or small (14/20, meta only), in ink or muted. */
export function Text<T extends ElementType = 'p'>({
  as,
  size = 'body',
  tone = 'ink',
  measure,
  className,
  ...props
}: TextProps<T>) {
  const Tag = (as ?? 'p') as ElementType
  return (
    <Tag
      data-slot="text"
      className={cn(TEXT_SIZE[size], TONE[tone], measure && 'max-w-[62ch]', className)}
      {...props}
    />
  )
}

export type LabelProps<T extends ElementType = 'p'> = {
  /** The element to render, a p by default (`'span'`, `'dt'`). */
  as?: T
  /** muted (the default) or ink. */
  tone?: keyof typeof TONE
} & Omit<ComponentProps<T>, 'as'>

/** A 13px label at weight 500, in sentence case. */
export function Label<T extends ElementType = 'p'>({
  as,
  tone = 'muted',
  className,
  ...props
}: LabelProps<T>) {
  const Tag = (as ?? 'p') as ElementType
  return <Tag data-slot="label" className={cn('text-label font-medium', TONE[tone], className)} {...props} />
}

/** Text only screen readers read. */
export function VisuallyHidden<T extends ElementType = 'span'>({
  as,
  className,
  ...props
}: {
  /** The element to render, a span by default. */
  as?: T
} & Omit<ComponentProps<T>, 'as'>) {
  const Tag = (as ?? 'span') as ElementType
  return <Tag data-slot="visually-hidden" className={cn('sr-only', className)} {...props} />
}
