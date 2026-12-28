'use client'
import { useState, type ComponentProps } from 'react'
import { cn } from '../lib/cn.js'
import { initials } from '../lib/initials.js'

const SIZE = { sm: 'size-8 text-label', md: 'size-10 text-small', lg: 'size-14 text-body' } as const

export type AvatarProps = {
  /** The person's or team's name: the picture's alt text and the source of the initials. */
  name: string
  /** The picture's URL. Without it, or while it fails to load, the initials show. */
  src?: string
  /** sm 32px, md 40px (the default) or lg 56px. */
  size?: keyof typeof SIZE
  /** Hide from screen readers when the name is written beside it. */
  decorative?: boolean
  /** Classes for the circle, merged with its own. */
  className?: string
}

// re-exported: Avatar has always given it; server parts import it from lib
export { initials }

/** A person's picture, or their initials when there is none or it fails to load. */
export function Avatar({ name, src, size = 'md', decorative, className }: AvatarProps) {
  const [failed, setFailed] = useState(false)
  const showImage = src && !failed
  return (
    <span
      data-slot="avatar"
      role={showImage || decorative ? undefined : 'img'}
      aria-label={showImage || decorative ? undefined : name}
      aria-hidden={decorative || undefined}
      className={cn(
        'inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-ink)_9%,var(--color-surface))] font-medium text-ink ring-1 ring-line',
        SIZE[size],
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt={decorative ? '' : name}
          className="size-full object-cover"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
    </span>
  )
}

/** Avatars overlapping in a row; `max` shows the rest as a count. */
export function AvatarGroup({
  max,
  label,
  className,
  children,
  ...props
}: ComponentProps<'div'> & {
  /** The most avatars shown; the rest show as a count ("+3"). */
  max?: number
  /** The group's name for screen readers ("Members"). */
  label?: string
}) {
  const items = Array.isArray(children) ? children : [children]
  const shown = max ? items.slice(0, max) : items
  const rest = items.length - shown.length
  return (
    <div
      data-slot="avatar-group"
      role="group"
      aria-label={label}
      className={cn('flex items-center -space-x-2 [&>*]:ring-2 [&>*]:ring-bg', className)}
      {...props}
    >
      {shown}
      {rest > 0 ? (
        <span className="inline-grid size-10 place-items-center rounded-full bg-[color-mix(in_srgb,var(--color-ink)_9%,var(--color-surface))] text-small font-medium text-ink">
          +{rest}
        </span>
      ) : null}
    </div>
  )
}
