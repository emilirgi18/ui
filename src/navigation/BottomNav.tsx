'use client'
import { useContext, type ReactNode } from 'react'
import { Button as RACButton, Link as RACLink } from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { MenuIcon } from '../lib/icons.js'
import { AppShellContext } from './AppShell.js'

export type BottomNavItem = {
  id: string
  /** A short word under the icon; it always shows. */
  label: string
  href: string
  icon: ReactNode
  /** A count of new things, drawn on the icon. */
  badge?: number
}

export type BottomNavProps = {
  /** Three to five pages. */
  items: BottomNavItem[]
  /** The current page's path: the item whose href matches most of it is marked current. */
  currentHref?: string
  /** Adds a last slot, named this, that opens AppShell's drawer with the full sidebar. Only inside AppShell. */
  more?: string
  /** The `<nav>`'s name for screen readers. */
  label?: string
  labels?: {
    /** How a count is read out after the page's name. */
    badge?: (count: number) => string
  }
  className?: string
}

function segments(href: string): string[] {
  const path = href.split(/[?#]/)[0] ?? ''
  const pathname = /^[a-z][a-z\d+.-]*:/i.test(path) ? new URL(path).pathname : path
  return pathname.split('/').filter(Boolean)
}

/**
 * The item whose href covers the most path segments of `currentHref`: `/orders/123` marks Orders,
 * and `/` marks Home only when nothing longer matches.
 */
export function currentItemId(items: Pick<BottomNavItem, 'id' | 'href'>[], currentHref: string | undefined) {
  if (currentHref === undefined) return undefined
  const current = segments(currentHref)
  let best: { id: string; length: number } | undefined
  for (const item of items) {
    let own: string[]
    try {
      own = segments(item.href)
    } catch {
      continue
    }
    const covers = own.length <= current.length && own.every((part, i) => part === current[i])
    if (covers && (best === undefined || own.length > best.length)) best = { id: item.id, length: own.length }
  }
  return best?.id
}

const slot = cn(
  'relative flex h-full min-w-0 flex-col items-center justify-center gap-1 px-1 text-label font-medium',
  'cursor-pointer',
  focusRing,
  'focus-ring:-outline-offset-4 rounded-box',
)

/**
 * The tab bar at the bottom of a phone screen in an app: three to five pages, each an icon over its
 * name, the current one in the action colour. Under 768px only; tablets and up use the sidebar.
 * Give it to AppShell's `bottomNav`, which keeps the page clear of it.
 */
export function BottomNav({
  items,
  currentHref,
  more,
  label = 'Main pages',
  labels,
  className,
}: BottomNavProps) {
  const shell = useContext(AppShellContext)
  const current = currentItemId(items, currentHref)
  const badgeText = labels?.badge ?? ((count: number) => `${count} new`)
  return (
    <nav
      data-slot="bottom-nav"
      aria-label={label}
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg pb-[env(safe-area-inset-bottom)] md:hidden',
        className,
      )}
    >
      <ul className="grid h-16 auto-cols-fr grid-flow-col px-1">
        {items.map((item) => {
          const isCurrent = item.id === current
          return (
            <li key={item.id} className="min-w-0">
              <RACLink
                href={item.href}
                data-slot="bottom-nav-item"
                aria-current={isCurrent ? 'page' : undefined}
                className={cn(slot, isCurrent ? 'text-action' : 'text-muted hovered:text-ink')}
              >
                <span aria-hidden="true" className="relative grid size-6 place-items-center [&_svg]:size-6">
                  {item.icon}
                  {item.badge ? (
                    <span className="absolute -top-1.5 left-3.5 grid h-4 min-w-4 place-items-center rounded-full bg-danger px-1 text-[11px] leading-none font-semibold text-danger-ink tabular-nums">
                      {item.badge > 99 ? '99+' : item.badge}
                    </span>
                  ) : null}
                </span>
                <span className="max-w-full truncate">{item.label}</span>
                {item.badge ? <span className="sr-only">, {badgeText(item.badge)}</span> : null}
              </RACLink>
            </li>
          )
        })}
        {more && shell ? (
          <li className="min-w-0">
            <RACButton
              data-slot="bottom-nav-item"
              aria-expanded={shell.navOpen}
              onPress={shell.openNav}
              className={cn(slot, 'text-muted hovered:text-ink')}
            >
              <span aria-hidden="true" className="grid size-6 place-items-center [&_svg]:size-6">
                <MenuIcon />
              </span>
              <span className="max-w-full truncate">{more}</span>
            </RACButton>
          </li>
        ) : null}
      </ul>
    </nav>
  )
}
