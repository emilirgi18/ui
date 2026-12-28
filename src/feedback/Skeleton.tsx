import type { ComponentProps } from 'react'
import { cn } from '../lib/cn.js'

/**
 * A grey block standing in for content that is loading. Decorative: mark the region that is loading
 * with aria-busy="true", and give it a Spinner or text if the wait can be long.
 */
export function Skeleton({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="skeleton"
      aria-hidden="true"
      className={cn('block h-4 rounded-control bg-surface-2', className)}
      {...props}
    />
  )
}

/** Lines of text loading: the last one shorter. */
export function SkeletonText({
  lines = 3,
  className,
}: {
  /** How many lines, 3 by default; the last is shorter. */
  lines?: number
  /** Classes for the block that holds the lines. */
  className?: string
}) {
  return (
    <span data-slot="skeleton-text" className={cn('flex flex-col gap-2.5', className)} aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn('h-3.5', i === lines - 1 && lines > 1 ? 'w-3/5' : 'w-full')} />
      ))}
    </span>
  )
}
