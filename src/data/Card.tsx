import type { ComponentProps, ElementType, ReactNode } from 'react'
import { Heading, Text } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

/** Padding as a variable, so CardHeader, CardFooter and edge-to-edge rows line up with it. */
export const CARD_PADDING = {
  none: '[--card-pad:0px]',
  sm: '[--card-pad:1rem]',
  md: '[--card-pad:1.5rem]',
  lg: '[--card-pad:2rem]',
} as const

/** The three looks. Every look keeps a 1px border, transparent where it isn't drawn. */
export const CARD_LOOK = {
  outline: 'border-line bg-surface',
  // the translucent tint on a fixed base, so text on it keeps its contrast wherever the card sits
  // (surface in light, bg in dark: the contrast checker's "filled card" pairs)
  filled:
    'border-transparent bg-surface [background-image:linear-gradient(var(--color-surface-2),var(--color-surface-2))] dark:bg-bg',
  // a shadow barely shows on a dark ground: keep a faint line there
  raised: 'border-transparent bg-surface shadow-raised dark:border-line',
} as const

export type CardVariant = keyof typeof CARD_LOOK
export type CardPadding = keyof typeof CARD_PADDING

export const cardClasses = (variant: CardVariant, padding: CardPadding) =>
  cn('rounded-box border p-(--card-pad) text-ink', CARD_LOOK[variant], CARD_PADDING[padding])

export type CardProps<T extends ElementType = 'div'> = {
  /** The element to render, a div by default (`'article'`, `'li'`). */
  as?: T
  /** The space inside: none, sm 16px, md 24px (the default) or lg 32px. */
  padding?: CardPadding
  /** `outline` (a line), `filled` (a tinted ground) or `raised` (a shadow). */
  variant?: CardVariant
} & Omit<ComponentProps<T>, 'as'>

/** A box on the surface colour. For a whole card that links somewhere, use LinkCard. */
export function Card<T extends ElementType = 'div'>({
  as,
  padding = 'md',
  variant = 'outline',
  className,
  ...props
}: CardProps<T>) {
  const Tag = (as ?? 'div') as ElementType
  return (
    <Tag
      data-slot="card"
      data-variant={variant}
      data-prose-text=""
      className={cn(cardClasses(variant, padding), className)}
      {...props}
    />
  )
}

export type CardHeaderProps = Omit<ComponentProps<'div'>, 'title'> & {
  /** The card's heading. */
  title: ReactNode
  /** A line under the title. */
  description?: ReactNode
  /** A button or link on the right; it wraps under the title on a narrow card. */
  action?: ReactNode
  /** The title's outline level. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

/** A card's title, an optional description and an action on the right. */
export function CardHeader({
  title,
  description,
  action,
  headingLevel = 3,
  className,
  ...props
}: CardHeaderProps) {
  return (
    <div
      data-slot="card-header"
      className={cn('mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-3 last:mb-0', className)}
      {...props}
    >
      <div className="flex min-w-0 flex-[1_1_12rem] flex-col gap-1">
        <Heading level={headingLevel} size="card">
          {title}
        </Heading>
        {description ? (
          <Text size="small" tone="muted">
            {description}
          </Text>
        ) : null}
      </div>
      {action ? <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div> : null}
    </div>
  )
}

const ALIGN = { start: 'justify-start', end: 'justify-end', between: 'justify-between' } as const

export type CardFooterProps = ComponentProps<'div'> & {
  /** Where the items sit in the row. */
  align?: keyof typeof ALIGN
}

/** A card's foot: a line above it that runs edge to edge, then its links or buttons in a row. */
export function CardFooter({ align = 'end', className, ...props }: CardFooterProps) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        '-mx-(--card-pad) mt-(--card-pad) -mb-(--card-pad) flex flex-wrap items-center gap-3 border-t border-line',
        'px-(--card-pad) py-[min(1rem,var(--card-pad))]',
        ALIGN[align],
        className,
      )}
      {...props}
    />
  )
}
