import type { ComponentProps } from 'react'
import { cn } from '../lib/cn.js'

export type SkipLinkProps = ComponentProps<'a'>

/**
 * The first stop for the Tab key: a link past the header to the page's `<main>`. Unseen until it has
 * keyboard focus. Give `<main>` the matching id and `tabIndex={-1}`.
 */
export function SkipLink({
  href = '#main',
  children = 'Skip to content',
  className,
  ...props
}: SkipLinkProps) {
  return (
    <a
      data-slot="skip-link"
      href={href}
      {...props}
      className={cn(
        'fixed top-3 left-3 z-[60] rounded-control bg-action px-4 py-2 font-medium text-action-ink',
        'opacity-0 focus-visible:opacity-100 [&:not(:focus-visible)]:pointer-events-none',
        className,
      )}
    >
      {children}
    </a>
  )
}
