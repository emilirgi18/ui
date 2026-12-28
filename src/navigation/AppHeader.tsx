'use client'
import { useContext, type ReactNode } from 'react'
import { Link as RACLink } from 'react-aria-components'
import { IconButton } from '../foundations/Button.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { MenuIcon } from '../lib/icons.js'
import { AppShellContext } from './AppShell.js'

export type AppHeaderProps = {
  /** The name and mark on the left; links home. */
  brand: { name: ReactNode; mark?: ReactNode; href?: string }
  /** Usually a `SearchField` with an `aria-label`. Under 640px it takes its own row. */
  search?: ReactNode
  /** The right-hand controls: a user menu (DropdownMenu with an Avatar), notifications, … */
  actions?: ReactNode
  /** The menu button's name (inside an AppShell, under 1024px). */
  menuLabel?: string
  /** Classes for the `<header>`, merged with its own. */
  className?: string
}

/**
 * The top bar of an app: the brand on the left, the search, the actions on the right; 64px, opaque,
 * one hairline under it, sticky. Inside an `AppShell` it shows a menu button under 1024px that opens
 * the sidebar.
 */
export function AppHeader({ brand, search, actions, menuLabel = 'Menu', className }: AppHeaderProps) {
  const shell = useContext(AppShellContext)
  return (
    <header data-slot="app-header" className={cn('sticky top-0 z-30 border-b border-line bg-bg', className)}>
      <div className="grid min-h-(--app-header,64px) grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 px-4 max-sm:pb-3 lg:px-6">
        <div className="flex h-(--app-header,64px) items-center gap-2">
          {shell ? (
            <IconButton
              label={menuLabel}
              variant="ghost"
              className="-ml-2 lg:hidden"
              aria-expanded={shell.navOpen}
              onPress={shell.openNav}
            >
              <MenuIcon />
            </IconButton>
          ) : null}
          <RACLink
            href={brand.href ?? '/'}
            className={cn(
              'flex min-h-11 items-center gap-2.5 rounded-[4px] font-display text-[18px] leading-none tracking-display text-ink',
              focusRing,
            )}
          >
            {brand.mark}
            {brand.name}
          </RACLink>
        </div>
        <div className="min-w-0 max-sm:col-span-3 max-sm:row-start-2 sm:max-w-md sm:justify-self-center sm:w-full">
          {search}
        </div>
        <div className="flex items-center gap-2 justify-self-end">{actions}</div>
      </div>
    </header>
  )
}
