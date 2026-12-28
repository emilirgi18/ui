'use client'
import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-aria-components'
import { Heading, Text } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { safeHref } from '../lib/safe-href.js'
import { currentItemId } from './current.js'

export type PageHeaderTab = {
  id: string
  label: ReactNode
  href: string
  /** A count after the label (open orders, unread messages). */
  count?: number
}

export type PageHeaderProps = {
  /** The page's name, its h1 unless `headingLevel` says otherwise. */
  title: ReactNode
  /** A line under the title on what the page is for. */
  description?: ReactNode
  /** A `Breadcrumbs` above the title. */
  breadcrumbs?: ReactNode
  /** Buttons on the right; on a phone they wrap under the title. */
  actions?: ReactNode
  /** The title's outline level: the page's h1 by default. */
  headingLevel?: 1 | 2 | 3
  /** Links to the page's sub-pages, drawn as tabs under the title. */
  tabs?: readonly PageHeaderTab[]
  /**
    The current page's href: the tab whose href matches it most closely is marked current. An app
    that routes by hash gives its hash (`#/orders/open`), with tabs' hrefs as `#/orders/open`.
  */
  currentHref?: string
  /** The name of the tabs' landmark. */
  tabsLabel?: string
  /** How a count is read out after a tab's name. */
  countLabel?: (count: number) => string
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * The top of a page in an app: breadcrumbs, the title and a line on it, the page's actions, and
 * links to its sub-pages as tabs. The tabs are links (each sub-page has its own address), not `Tabs`.
 */
export function PageHeader({
  title,
  description,
  breadcrumbs,
  actions,
  headingLevel = 1,
  tabs,
  currentHref,
  tabsLabel = 'Sections of this page',
  countLabel = (count) => (count === 1 ? '1 item' : `${count} items`),
  className,
}: PageHeaderProps) {
  return (
    <div data-slot="page-header" className={cn('flex flex-col gap-4', className)}>
      {breadcrumbs}
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-[1_1_20rem] flex-col gap-2">
          <Heading level={headingLevel} size="h2">
            {title}
          </Heading>
          {description ? (
            <Text tone="muted" measure>
              {description}
            </Text>
          ) : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div> : null}
      </div>
      {tabs?.length ? (
        <PageHeaderTabs tabs={tabs} currentHref={currentHref} label={tabsLabel} countLabel={countLabel} />
      ) : null}
    </div>
  )
}

function PageHeaderTabs({
  tabs,
  currentHref,
  label,
  countLabel,
}: {
  tabs: readonly PageHeaderTab[]
  currentHref?: string
  label: string
  countLabel: (count: number) => string
}) {
  const current = currentItemId(tabs, currentHref)
  const row = useRef<HTMLDivElement>(null)

  // on a narrow screen the row scrolls: bring the current tab into view, moving only the row
  useEffect(() => {
    const el = row.current
    const tab = el?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!el || !tab || el.scrollWidth <= el.clientWidth) return
    el.scrollLeft = tab.offsetLeft - (el.clientWidth - tab.offsetWidth) / 2
  }, [current])

  return (
    <nav aria-label={label} data-slot="page-header-tabs" className="border-b border-line">
      <div ref={row} className="-mb-px overflow-x-auto [scrollbar-width:none]">
        <ul className="flex gap-6">
          {tabs.map((tab) => (
            <li key={tab.id} className="shrink-0">
              <Link
                data-slot="page-header-tab"
                href={safeHref(tab.href)}
                aria-current={tab.id === current ? 'page' : undefined}
                className={cn(
                  // 24px wide at least ("All" is 18px), 44px to a finger
                  'relative flex min-h-11 min-w-6 cursor-pointer items-center justify-center gap-2 py-3 pointer-coarse:min-w-11 text-body whitespace-nowrap text-muted outline-none',
                  'hovered:text-ink aria-[current=page]:text-ink',
                  'after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-transparent aria-[current=page]:after:bg-action',
                  focusRing,
                  'focus-ring:-outline-offset-2 focus-ring:rounded-[4px]',
                )}
              >
                {tab.label}
                {tab.count !== undefined ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="rounded-full bg-surface-2 px-2 text-small text-muted tabular-nums"
                    >
                      {tab.count}
                    </span>
                    <span className="sr-only">, {countLabel(tab.count)}</span>
                  </>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}
