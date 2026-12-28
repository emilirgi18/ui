import type { ComponentProps, ReactNode } from 'react'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

export type EmptyStateProps = Omit<ComponentProps<'div'>, 'title'> & {
  /** What is missing, plainly ("No invoices yet"). */
  title: ReactNode
  /** A glyph above the title (decorative). */
  icon?: ReactNode
  /** The title's level in the page's outline, 2 by default. It looks the same at every level. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** The one thing to do next: a Button or ButtonLink. */
  action?: ReactNode
  /** A line on why it is empty or what comes here. */
  children?: ReactNode
  /** `compact` (inside a card or table), `default`, or `page` (fills the main area). */
  size?: 'compact' | 'default' | 'page'
}

const BOX = {
  compact: 'gap-2 px-4 py-6',
  default: 'gap-3 px-6 py-12',
  page: 'min-h-[min(60svh,36rem)] justify-center gap-3 px-6 py-16',
} as const
const ICON = {
  compact: 'size-9 [&_svg]:size-4.5',
  default: 'size-12 [&_svg]:size-6',
  page: 'size-14 [&_svg]:size-7',
} as const

/** What a list, table or page shows when it has nothing yet. Centred in its box. */
export function EmptyState({
  title,
  icon,
  headingLevel = 2,
  action,
  children,
  size = 'default',
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      data-size={size}
      {...props}
      className={cn('mx-auto flex max-w-md flex-col items-center text-center', BOX[size], className)}
    >
      {icon ? (
        <div
          aria-hidden="true"
          className={cn('mb-1 grid place-items-center rounded-full bg-surface-2 text-muted', ICON[size])}
        >
          {icon}
        </div>
      ) : null}
      <Heading level={headingLevel} size={size === 'page' ? 'h3' : 'card'}>
        {title}
      </Heading>
      {children ? (
        <p className={cn(size === 'compact' ? 'text-small' : 'text-body', 'text-muted')}>{children}</p>
      ) : null}
      {action ? <div className={size === 'compact' ? 'mt-1' : 'mt-3'}>{action}</div> : null}
    </div>
  )
}
