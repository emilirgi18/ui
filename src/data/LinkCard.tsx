'use client'
import { Link, type LinkProps } from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'

const PADDING = { none: '', sm: 'p-4', md: 'p-6', lg: 'p-8' } as const

export type LinkCardProps = LinkProps & {
  padding?: keyof typeof PADDING
  /** Opens in a new tab, safely. */
  external?: boolean
}

/**
 * A card that is one link: it lifts 2px on hover and a photo inside zooms (motion.css). Keep what is
 * inside short: screen readers read all of it as the link's name.
 */
export function LinkCard({ padding = 'md', external, className, ...props }: LinkCardProps) {
  return (
    <Link
      data-slot="card"
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...props}
      className={composeClass(
        className,
        cn(
          'block cursor-pointer rounded-box border border-line bg-surface text-ink hovered:border-line-strong',
          PADDING[padding],
          focusRing,
        ),
      )}
    />
  )
}
