import type { ReactNode } from 'react'
import { Wrap } from '../foundations/Wrap.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { ChevronRightIcon } from '../lib/icons.js'

export type PageTopCrumb = { label: ReactNode; href?: string }

export type PageTopProps = {
  /**
   * Where this page sits, ending at it: `[{ label: 'Home', href: '/' }, { label: 'Pricing' }]`. The
   * last item is the current page and gets no link.
   */
  trail?: PageTopCrumb[]
  /** The trail's landmark name for screen readers. */
  trailLabel?: string
  /** What follows the trail: the page's heading, its first section. */
  children?: ReactNode
  /** Classes for the column, merged with its own. */
  className?: string
}

/**
 * The top of a page without a hero: clear of the fixed header with the hero's top room (`--nav`,
 * `--announce`, `--hgap`), the breadcrumb trail, then `children`, on the content column. A hero
 * clears the header itself, so a page with one needs no PageTop. Server-safe, and its trail is plain
 * links with Breadcrumbs' look, so it sends no script.
 */
export function PageTop({ trail, trailLabel = 'Breadcrumbs', children, className }: PageTopProps) {
  return (
    <Wrap
      data-slot="page-top"
      className={cn('flex flex-col gap-6 pt-[calc(var(--nav)+var(--announce,0px)+var(--hgap))]', className)}
    >
      {trail?.length ? (
        <nav aria-label={trailLabel}>
          {/* on a touch screen wrapped rows sit 44px apart, so the links' touch areas never overlap */}
          <ol className="flex flex-wrap items-center gap-1.5 text-small pointer-coarse:gap-y-6">
            {trail.map((crumb, i) => {
              const current = i === trail.length - 1
              return (
                <li key={crumb.href ?? i} data-slot="page-top-crumb" className="flex items-center gap-1.5">
                  {current ? (
                    <span aria-current="page" className="font-medium text-ink">
                      {crumb.label}
                    </span>
                  ) : crumb.href ? (
                    <a
                      href={crumb.href}
                      className={cn('touch-target rounded-[4px] text-muted hovered:text-ink', focusRing)}
                    >
                      {crumb.label}
                    </a>
                  ) : (
                    <span className="text-muted">{crumb.label}</span>
                  )}
                  {current ? null : <ChevronRightIcon className="size-3.5 text-muted" />}
                </li>
              )
            })}
          </ol>
        </nav>
      ) : null}
      {children}
    </Wrap>
  )
}
