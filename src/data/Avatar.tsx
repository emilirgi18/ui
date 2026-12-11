'use client'
import { useState, type ComponentProps } from 'react'
import { cn } from '../lib/cn.js'

const SIZE = { sm: 'size-8 text-label', md: 'size-10 text-small', lg: 'size-14 text-body' } as const

export type AvatarProps = {
  /** The person's or team's name: the picture's alt text and the source of the initials. */
  name: string
  src?: string
  size?: keyof typeof SIZE
  /** Hide from screen readers when the name is written beside it. */
  decorative?: boolean
  className?: string
}

/** Up to two initials: first and last word. */
export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const first = words[0]?.[0] ?? ''
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : ''
  return (first + last).toUpperCase()
}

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
}: ComponentProps<'div'> & { max?: number; label?: string }) {
  const items = Array.isArray(children) ? children : [children]
  const shown = max ? items.slice(0, max) : items
  const rest = items.length - shown.length
  return (
    <div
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
