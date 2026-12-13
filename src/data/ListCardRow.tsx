'use client'
import { Link, type LinkProps } from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'

/** A ListCard row that is a link: React Aria's Link, so it goes through RouterProvider. */
export function ListCardRowLink({ className, filled, ...props }: LinkProps & { filled?: boolean }) {
  return (
    <Link
      data-slot="list-card-row"
      {...props}
      className={composeClass(
        className,
        cn(
          'cursor-pointer',
          filled ? 'hovered:bg-surface' : 'hovered:bg-surface-2',
          focusRing,
          'focus-ring:-outline-offset-2',
        ),
      )}
    />
  )
}
