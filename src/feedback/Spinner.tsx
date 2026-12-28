import { cn } from '../lib/cn.js'

const SIZE = { sm: 'size-4', md: 'size-6', lg: 'size-8' } as const

export type SpinnerProps = {
  /** What is loading, for screen readers. */
  label?: string
  /** sm 16px, md 24px (the default) or lg 32px. */
  size?: keyof typeof SIZE
  /** Classes for its root, merged with its own. */
  className?: string
}

/** A turning ring for a wait under a few seconds. Under reduced motion it stands still. */
export function Spinner({ label = 'Loading', size = 'md', className }: SpinnerProps) {
  return (
    <span data-slot="spinner" role="status" className={cn('inline-grid text-action', SIZE[size], className)}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="size-full">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
        <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  )
}
