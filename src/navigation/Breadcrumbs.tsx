'use client'
import type { ReactNode } from 'react'
import {
  Breadcrumb as RACBreadcrumb,
  Breadcrumbs as RACBreadcrumbs,
  Link,
  type BreadcrumbProps as RACBreadcrumbProps,
  type BreadcrumbsProps as RACBreadcrumbsProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'
import { ChevronRightIcon } from '../lib/icons.js'

export type BreadcrumbsProps<T extends object> = RACBreadcrumbsProps<T> & {
  /** The landmark's name for screen readers. */
  'aria-label'?: string
}

/** Where this page sits: a trail of links ending at the current page. */
export function Breadcrumbs<T extends object>({
  'aria-label': ariaLabel = 'Breadcrumbs',
  className,
  ...props
}: BreadcrumbsProps<T>) {
  return (
    <nav data-slot="breadcrumbs" aria-label={ariaLabel}>
      <RACBreadcrumbs
        {...props}
        // on a touch screen wrapped rows sit 44px apart, so the links' touch areas never overlap
        className={cn('flex flex-wrap items-center gap-1.5 text-small pointer-coarse:gap-y-6', className)}
      />
    </nav>
  )
}

export type BreadcrumbProps = Omit<RACBreadcrumbProps, 'children'> & {
  /** Where the step goes. Leave it out on the last step, the current page. */
  href?: string
  /** The step's name. */
  children: ReactNode
}

/** One step. The last one is the current page: no link, marked for screen readers. */
export function Breadcrumb({ href, children, className, ...props }: BreadcrumbProps) {
  return (
    <RACBreadcrumb {...props} className={composeClass(className, 'group flex items-center gap-1.5')}>
      <Link
        data-slot="breadcrumb-link"
        href={href}
        className={cn(
          'touch-target rounded-[4px] text-muted outline-none',
          'hovered:text-ink data-current:font-medium data-current:text-ink',
          '[&[href]]:cursor-pointer',
          focusRing,
        )}
      >
        {children}
      </Link>
      <ChevronRightIcon className="size-3.5 text-muted group-data-current:hidden" />
    </RACBreadcrumb>
  )
}
