import type { ReactNode } from 'react'
import { Wrap } from '../foundations/Wrap.js'
import { cn } from '../lib/cn.js'
import { Breadcrumb, Breadcrumbs } from '../navigation/Breadcrumbs.js'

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
  className?: string
}

/**
 * The top of a page without a hero: clear of the fixed header with the hero's top room (`--nav`,
 * `--announce`, `--hgap`), the breadcrumb trail, then `children`, on the content column. A hero
 * clears the header itself, so a page with one needs no PageTop. Server-safe: pass it data.
 */
export function PageTop({ trail, trailLabel, children, className }: PageTopProps) {
  return (
    <Wrap
      data-slot="page-top"
      className={cn('flex flex-col gap-6 pt-[calc(var(--nav)+var(--announce,0px)+var(--hgap))]', className)}
    >
      {trail?.length ? (
        <Breadcrumbs aria-label={trailLabel}>
          {trail.map((crumb, i) => (
            <Breadcrumb key={crumb.href ?? i} href={i < trail.length - 1 ? crumb.href : undefined}>
              {crumb.label}
            </Breadcrumb>
          ))}
        </Breadcrumbs>
      ) : null}
      {children}
    </Wrap>
  )
}
