import type { ComponentProps, ReactNode } from 'react'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

export type EmptyStateProps = Omit<ComponentProps<'div'>, 'title'> & {
  /** What is missing, plainly ("No invoices yet"). */
  title: ReactNode
  /** A glyph above the title (decorative). */
  icon?: ReactNode
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** The one thing to do next: a Button or ButtonLink. */
  action?: ReactNode
  /** A line on why it is empty or what comes here. */
  children?: ReactNode
}

/** What a list, table or page shows when it has nothing yet. Centred in its box. */
export function EmptyState({
  title,
  icon,
  headingLevel = 2,
  action,
  children,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      {...props}
      className={cn('mx-auto flex max-w-md flex-col items-center gap-3 px-6 py-12 text-center', className)}
    >
      {icon ? (
        <div
          aria-hidden="true"
          className="mb-1 grid size-12 place-items-center rounded-full bg-surface-2 text-muted [&_svg]:size-6"
        >
          {icon}
        </div>
      ) : null}
      <Heading level={headingLevel} size="card">
        {title}
      </Heading>
      {children ? <p className="text-body text-muted">{children}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  )
}
