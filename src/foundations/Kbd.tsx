import type { ComponentProps } from 'react'
import { cn } from '../lib/cn.js'

/**
 * One key of a keyboard shortcut: `<Kbd>⌘</Kbd><Kbd>K</Kbd>`. Shows what it is given; it does not
 * guess the platform. Server-safe.
 */
export function Kbd({ className, ...props }: ComponentProps<'kbd'>) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        'inline-flex h-[1.6em] min-w-[1.6em] items-center justify-center rounded-[0.3em] border border-line-strong',
        'bg-surface-2 px-[0.35em] font-mono text-[0.8em] leading-none font-medium text-ink',
        'shadow-[inset_0_-1px_0_var(--color-line-strong)]',
        className,
      )}
      {...props}
    />
  )
}
