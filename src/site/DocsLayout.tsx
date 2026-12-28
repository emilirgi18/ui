import type { ReactNode } from 'react'
import { Badge } from '../data/Badge.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { safeHref } from '../lib/safe-href.js'

export type DocsNavPage = {
  label: ReactNode
  href: string
  /** A short word after the label: "New", "Beta". */
  badge?: ReactNode
}

export type DocsNavItem = DocsNavPage & {
  /** Pages one level deeper, folded unless the current page is among them. */
  items?: DocsNavPage[]
}

export type DocsNavGroup = { title: ReactNode; items: DocsNavItem[] }

export type DocsLayoutLabels = {
  /** The navigation's name. */
  nav?: string
  /** The fold's words on phones. */
  menu?: string
  /** Read before a parent page's name on the button that folds its pages: "Pages in Installing". */
  pages?: string
}

export type DocsLayoutProps = {
  /** The side menu: groups of pages, each with an optional title. */
  nav: DocsNavGroup[]
  /** The href of the page being read: marked `aria-current="page"`, its parent kept open. */
  current?: string
  /** Beside the page from 1024px, above it before then: an OnThisPage. */
  aside?: ReactNode
  /** The page itself: its h1 and Prose. */
  children: ReactNode
  /** A prefix for the group titles' ids, unique on the page. */
  id?: string
  /**
    Its words, for another language: the navigation's name, the fold on phones and the page groups' buttons.
  */
  labels?: DocsLayoutLabels
  /** Classes for its root, merged with its own. */
  className?: string
}

const sticky =
  'md:sticky md:top-[calc(var(--nav,72px)+var(--announce,0px)+1.5rem)] md:max-h-[calc(100dvh-var(--nav,72px)-var(--announce,0px)-3rem)] md:overflow-y-auto'

const link = cn(
  'flex min-h-9 items-center gap-2 rounded-control px-3 py-1.5 text-small text-muted transition-colors pointer-coarse:min-h-11',
  'hover:bg-surface-2 hover:text-ink aria-[current=page]:bg-surface-2 aria-[current=page]:font-medium aria-[current=page]:text-ink',
  focusRing,
)

function PageLink({ page, current, toggle }: { page: DocsNavPage; current?: string; toggle?: boolean }) {
  return (
    <a
      href={safeHref(page.href)}
      aria-current={page.href === current ? 'page' : undefined}
      className={cn(link, toggle && 'pr-10 pointer-coarse:pr-12')}
    >
      <span className="min-w-0">{page.label}</span>
      {page.badge ? (
        <Badge tone="action" size="sm" className="shrink-0">
          {page.badge}
        </Badge>
      ) : null}
    </a>
  )
}

/** The label of the page being read, for the phone fold's summary. */
function currentLabel(nav: DocsNavGroup[], current?: string): ReactNode {
  if (!current) return null
  for (const group of nav)
    for (const item of group.items) {
      if (item.href === current) return item.label
      const child = item.items?.find((page) => page.href === current)
      if (child) return child.label
    }
  return null
}

function NavList({
  nav,
  current,
  prefix,
  labels,
}: {
  nav: DocsNavGroup[]
  current?: string
  prefix: string
  labels?: DocsLayoutLabels
}) {
  return (
    <div className="flex flex-col gap-6">
      {nav.map((group, g) => (
        <div key={g} className="flex flex-col gap-1">
          <p id={`${prefix}-${g}`} className="px-3 text-label font-medium tracking-wide text-muted uppercase">
            {group.title}
          </p>
          <ul aria-labelledby={`${prefix}-${g}`} className="flex flex-col gap-0.5">
            {group.items.map((item, i) => {
              const open = item.href === current || !!item.items?.some((page) => page.href === current)
              return (
                <li key={i} className="relative">
                  <PageLink page={item} current={current} toggle={!!item.items?.length} />
                  {item.items?.length ? (
                    <details open={open || undefined} className="group">
                      <summary
                        className={cn(
                          'absolute top-0 right-0 flex size-9 cursor-pointer list-none items-center justify-center rounded-control text-muted hover:bg-surface-2 hover:text-ink pointer-coarse:size-11 [&::-webkit-details-marker]:hidden',
                          focusRing,
                        )}
                      >
                        <span className="sr-only">
                          {labels?.pages ?? 'Pages in'} {item.label}
                        </span>
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 16 16"
                          className="size-4 transition-transform group-open:rotate-90"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="m6 4 4 4-4 4" />
                        </svg>
                      </summary>
                      <ul className="mt-0.5 ml-3 flex flex-col gap-0.5 border-l border-line pl-2">
                        {item.items.map((page, j) => (
                          <li key={j}>
                            <PageLink page={page} current={current} />
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}

/**
 * A documentation site's page: the docs navigation, the page, and an OnThisPage beside it.
 * - From 1024px three columns: the navigation (sticky, its own scroll), the page, the aside.
 * - From 768px two: the aside folds above the page, as OnThisPage does by itself.
 * - On phones the navigation folds behind "Docs menu" (a native `<details>`) above the page.
 * Under a SiteHeader, give it (or the block around it) the `below-header` class from site.css, so the
 * fixed header does not cover its top.
 * The page being read is marked and its parent kept open; other nested pages fold. Server-safe:
 * every fold works without script.
 */
export function DocsLayout({
  nav,
  current,
  aside,
  children,
  id = 'docs-nav',
  labels,
  className,
}: DocsLayoutProps) {
  const name = labels?.nav ?? 'Docs'
  const here = currentLabel(nav, current)
  return (
    <div
      data-slot="docs-layout"
      className={cn(
        'grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-x-(--gutter) lg:grid-cols-[16rem_minmax(0,1fr)_14rem]',
        className,
      )}
    >
      {/* phones: folded above the page */}
      <details className="group rounded-box border border-line md:hidden">
        <summary
          className={cn(
            'flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-box px-4 text-small font-medium text-ink [&::-webkit-details-marker]:hidden',
            focusRing,
          )}
        >
          <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            {labels?.menu ?? 'Docs menu'}
            {here ? <span className="truncate font-normal text-muted">{here}</span> : null}
          </span>
          <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-180">
            ▾
          </span>
        </summary>
        <nav aria-label={name} className="px-1 pb-4">
          <NavList nav={nav} current={current} prefix={`${id}-fold`} labels={labels} />
        </nav>
      </details>
      {/* from 768px: a column beside the page */}
      <nav aria-label={name} className={cn('hidden self-start md:row-span-2 md:block lg:row-span-1', sticky)}>
        <NavList nav={nav} current={current} prefix={`${id}-col`} labels={labels} />
      </nav>
      {aside ? <div className="min-w-0 md:col-start-2 lg:col-start-3 lg:row-start-1">{aside}</div> : null}
      <div className="min-w-0 md:col-start-2 lg:row-start-1">{children}</div>
    </div>
  )
}
