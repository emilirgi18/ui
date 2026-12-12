'use client'
import { createContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { SkipLink } from '../foundations/SkipLink.js'
import { cn } from '../lib/cn.js'
import { Drawer } from '../overlays/Dialog.js'

export type AppShellContextValue = {
  /** Whether the sidebar's drawer is open (under 1024px). */
  navOpen: boolean
  openNav: () => void
  closeNav: () => void
}

/** Provided by AppShell; AppHeader shows its menu button and SideNav closes the drawer through it. */
export const AppShellContext = createContext<AppShellContextValue | null>(null)

const WIDE = '(min-width: 1024px)'

export type AppShellProps = {
  /** The top bar, usually an `AppHeader`. */
  header: ReactNode
  /** The sidebar, usually a `SideNav`. Beside the page from 1024px, in a drawer under it. */
  nav: ReactNode
  /** The page. It may be a Server Component. */
  children: ReactNode
  /** The tab bar along the bottom of a phone screen (under 768px), usually a `BottomNav`. */
  bottomNav?: ReactNode
  /** The drawer's title (and the menu button's name in AppHeader). */
  navLabel?: string
  /** The skip link's text. */
  skipLabel?: string
  className?: string
  mainClassName?: string
}

/**
 * The frame of an app: the header across the top, the sidebar on the left (sticky, scrolling on its
 * own), the page beside it. Under 1024px the sidebar opens in a drawer from the left, from the
 * header's menu button. The skip link comes first; the page is `<main id="main">`. A `bottomNav`
 * shows under 768px, and the page keeps clear of it.
 */
export function AppShell({
  header,
  nav,
  children,
  bottomNav,
  navLabel = 'Menu',
  skipLabel = 'Skip to content',
  className,
  mainClassName,
}: AppShellProps) {
  const [navOpen, setNavOpen] = useState(false)
  const value = useMemo<AppShellContextValue>(
    () => ({ navOpen, openNav: () => setNavOpen(true), closeNav: () => setNavOpen(false) }),
    [navOpen],
  )

  // the drawer has no place on a wide screen
  useEffect(() => {
    if (!navOpen || typeof window.matchMedia !== 'function') return
    const wide = window.matchMedia(WIDE)
    const onChange = () => {
      if (wide.matches) setNavOpen(false)
    }
    wide.addEventListener('change', onChange)
    return () => wide.removeEventListener('change', onChange)
  }, [navOpen])

  return (
    <AppShellContext.Provider value={value}>
      <div
        data-slot="app-shell"
        className={cn(
          'min-h-svh bg-bg text-ink lg:grid lg:grid-cols-[256px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]',
          className,
        )}
      >
        <SkipLink href="#main">{skipLabel}</SkipLink>
        <div className="lg:col-span-2">{header}</div>
        <div
          data-slot="app-sidebar"
          className="sticky top-(--app-header,64px) h-[calc(100svh-var(--app-header,64px))] overflow-y-auto border-r border-line px-3 py-4 max-lg:hidden"
        >
          {nav}
        </div>
        <main
          id="main"
          tabIndex={-1}
          data-slot="app-main"
          className={cn(
            'min-w-0 outline-none',
            bottomNav ? 'max-md:pb-[calc(4rem+env(safe-area-inset-bottom))]' : undefined,
            mainClassName,
          )}
        >
          {children}
        </main>
      </div>
      {bottomNav}
      <Drawer side="left" title={navLabel} isOpen={navOpen} onOpenChange={setNavOpen} className="max-w-xs">
        {nav}
      </Drawer>
    </AppShellContext.Provider>
  )
}
