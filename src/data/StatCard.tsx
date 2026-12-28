import type { ReactNode } from 'react'
import { TextLink } from '../foundations/TextLink.js'
import { cn } from '../lib/cn.js'
import { Card, CardFooter, type CardPadding, type CardVariant } from './Card.js'
import { Stat, type StatProps } from './Stat.js'

export type StatCardProps = StatProps & {
  /** A small glyph on the right (decorative). */
  icon?: ReactNode
  /** Adds a link at the foot; the card itself is not a link. */
  href?: string
  /** The link's words, with `href`. Default 'View details'. */
  linkLabel?: ReactNode
  /** `outline` (the default, a line), `filled` (a tinted ground) or `raised` (a shadow). */
  variant?: CardVariant
  /** The space inside: none, sm 16px, md 24px (the default) or lg 32px. */
  padding?: CardPadding
}

/** A Stat in a card, with an optional icon and a link at its foot. Server-safe. */
export function StatCard({
  icon,
  href,
  linkLabel = 'View details',
  variant = 'outline',
  padding = 'md',
  className,
  ...stat
}: StatCardProps) {
  return (
    <Card
      variant={variant}
      padding={padding}
      data-slot="stat-card"
      className={cn('flex flex-col', className)}
    >
      <div className="flex items-start gap-3">
        <Stat {...stat} className="flex-1" />
        {icon ? (
          <span
            aria-hidden="true"
            className={cn(
              'grid size-9 shrink-0 place-items-center rounded-control text-muted [&_svg]:size-4.5',
              variant === 'filled' ? 'bg-surface' : 'bg-surface-2',
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>
      {href ? (
        <CardFooter align="start">
          <TextLink href={href} arrow>
            {linkLabel}
          </TextLink>
        </CardFooter>
      ) : null}
    </Card>
  )
}
