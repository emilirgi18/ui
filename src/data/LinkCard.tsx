'use client'
import { Link, type LinkProps } from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'
import { cardClasses, type CardPadding, type CardVariant } from './Card.js'

const HOVER = {
  outline: 'hovered:border-line-strong',
  filled: 'hovered:border-line-strong',
  raised: 'dark:hovered:border-line-strong',
} as const

export type LinkCardProps = LinkProps & {
  /** The space inside: none, sm 16px, md 24px (the default) or lg 32px. */
  padding?: CardPadding
  /** `outline` (a line), `filled` (a tinted ground) or `raised` (a shadow), as Card. */
  variant?: CardVariant
  /** Opens in a new tab, safely. */
  external?: boolean
}

/**
 * A card that is one link: it lifts 2px on hover and a photo inside zooms (motion.css). Keep what is
 * inside short: screen readers read all of it as the link's name.
 */
export function LinkCard({
  padding = 'md',
  variant = 'outline',
  external,
  className,
  ...props
}: LinkCardProps) {
  return (
    <Link
      data-slot="card"
      data-variant={variant}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...props}
      className={composeClass(
        className,
        cn('block cursor-pointer', cardClasses(variant, padding), HOVER[variant], focusRing),
      )}
    />
  )
}
