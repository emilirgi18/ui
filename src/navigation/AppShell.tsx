'use client'
import {
  createContext,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react'
import { Button as RACButton } from 'react-aria-components'
import { SkipLink } from '../foundations/SkipLink.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { PanelIcon } from '../lib/icons.js'
import { Drawer } from '../overlays/Dialog.js'
import { Tooltip, TooltipTrigger } from '../overlays/Tooltip.js'

export type AppShellContextValue = {
  /** Whether the sidebar's drawer is open (under 1024px). */
  navOpen: boolean
  openNav: () => void
  closeNav: () => void
  /** Whether the side menu can fold to its icon strip (`AppShell collapsible`). */
  collapsible: boolean
  /** Whether it is folded from 1024px. */
  collapsed: boolean
  setCollapsed: (collapsed: boolean) => void
}

/** Provided by AppShell; AppHeader shows its menu button and SideNav closes the drawer through it. */
export const AppShellContext = createContext<AppShellContextValue | null>(null)

export type AppSidebarContextValue = {
  /** Whether the strip shows now (read in the browser; false in server HTML, where CSS draws it). */
  strip: boolean
  /** Shows the full menu: unfolds it from 1024px, opens the drawer from 768 to 1023px. */
  expand: () => void
}

/**
 * Provided around the sidebar column only (ADR-013): the drawer's copy of the menu has none, so it
 * always renders in full.
 */
export const AppSidebarContext = createContext<AppSidebarContextValue | null>(null)

const WIDE = '(min-width: 1024px)'
const TABLET = '(min-width: 768px) and (max-width: 1023.98px)'

function useMedia(query: string, enabled: boolean) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!enabled || typeof window.matchMedia !== 'function') return () => {}
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    [query, enabled],
  )
  return useSyncExternalStore(
    subscribe,
    () => enabled && typeof window.matchMedia === 'function' && window.matchMedia(query).matches,
    () => false,
  )
}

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
  /**
   * Lets the side menu fold to a 64px strip of icons: a button at its foot switches it from 1024px,
   * and from 768 to 1023px it is always the strip (the header's menu button opens the full menu).
   */
  collapsible?: boolean
  /** Folded at first (uncontrolled). */
  defaultCollapsed?: boolean
  /** Folded (controlled). Keep the choice in a cookie so server HTML matches it. */
  collapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  /** `plain` (a column with a line beside it) or `inset` (a rounded panel, 8px from the edges). */
  navVariant?: 'plain' | 'inset'
  /** The fold button's name while the menu is full. */
  collapseLabel?: string
  /** Its name while the strip shows. */
  expandLabel?: string
  className?: string
  mainClassName?: string
}

const GRID = {
  plain: 'lg:grid lg:grid-cols-[256px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]',
  inset: 'lg:grid lg:grid-cols-[264px_minmax(0,1fr)] lg:grid-rows-[auto_1fr]',
} as const
// the column's width as a variable, so it moves between full and strip (motion.css)
const GRID_COLLAPSIBLE = {
  plain:
    '[--side-w:64px] lg:[--side-w:256px] lg:data-[collapsed]:[--side-w:64px] md:grid md:grid-cols-[var(--side-w)_minmax(0,1fr)] md:grid-rows-[auto_1fr]',
  inset:
    '[--side-w:72px] lg:[--side-w:264px] lg:data-[collapsed]:[--side-w:72px] md:grid md:grid-cols-[var(--side-w)_minmax(0,1fr)] md:grid-rows-[auto_1fr]',
} as const
const SIDEBAR = {
  plain: 'top-(--app-header,64px) h-[calc(100svh-var(--app-header,64px))] border-r border-line',
  inset:
    'top-[calc(var(--app-header,64px)+0.5rem)] mt-2 ml-2 h-[calc(100svh-var(--app-header,64px)-1rem)] rounded-panel bg-surface',
} as const

/**
 * The frame of an app: the header across the top, the sidebar on the left (sticky, scrolling on its
 * own), the page beside it. Under 1024px the sidebar opens in a drawer from the left, from the
 * header's menu button. The skip link comes first; the page is `<main id="main">`. A `bottomNav`
 * shows under 768px, and the page keeps clear of it. With `collapsible`, the menu folds to a strip
 * of icons (from 768px).
 */
export function AppShell({
  header,
  nav,
  children,
  bottomNav,
  navLabel = 'Menu',
  skipLabel = 'Skip to content',
  collapsible = false,
  defaultCollapsed = false,
  collapsed: collapsedProp,
  onCollapsedChange,
  navVariant = 'plain',
  collapseLabel = 'Collapse menu',
  expandLabel = 'Expand menu',
  className,
  mainClassName,
}: AppShellProps) {
  const [navOpen, setNavOpen] = useState(false)
  const [ownCollapsed, setOwnCollapsed] = useState(defaultCollapsed)
  const collapsed = collapsible && (collapsedProp ?? ownCollapsed)
  const setCollapsed = useCallback(
    (next: boolean) => {
      if (collapsedProp === undefined) setOwnCollapsed(next)
      onCollapsedChange?.(next)
    },
    [collapsedProp, onCollapsedChange],
  )
  const value = useMemo<AppShellContextValue>(
    () => ({
      navOpen,
      openNav: () => setNavOpen(true),
      closeNav: () => setNavOpen(false),
      collapsible,
      collapsed,
      setCollapsed,
    }),
    [navOpen, collapsible, collapsed, setCollapsed],
  )

  const wide = useMedia(WIDE, collapsible)
  const tablet = useMedia(TABLET, collapsible)
  const strip = collapsible && (tablet || (wide && collapsed))
  const sidebar = useMemo<AppSidebarContextValue>(
    () => ({ strip, expand: () => (tablet ? setNavOpen(true) : setCollapsed(false)) }),
    [strip, tablet, setCollapsed],
  )
  const sidebarId = useId()

  // the drawer has no place on a wide screen
  useEffect(() => {
    if (!navOpen || typeof window.matchMedia !== 'function') return
    const wideList = window.matchMedia(WIDE)
    const onChange = () => {
      if (wideList.matches) setNavOpen(false)
    }
    wideList.addEventListener('change', onChange)
    return () => wideList.removeEventListener('change', onChange)
  }, [navOpen])

  const fold = collapsed ? expandLabel : collapseLabel
  return (
    <AppShellContext.Provider value={value}>
      <div
        data-slot="app-shell"
        data-collapsible={collapsible || undefined}
        data-collapsed={collapsed || undefined}
        data-nav-variant={navVariant}
        className={cn(
          'min-h-svh bg-bg text-ink',
          collapsible ? GRID_COLLAPSIBLE[navVariant] : GRID[navVariant],
          // SaveBar and other sticky bars keep clear of the phone's tab bar
          bottomNav && 'max-md:[--bottom-nav:calc(4rem+env(safe-area-inset-bottom))]',
          className,
        )}
      >
        <SkipLink href="#main">{skipLabel}</SkipLink>
        <div className={collapsible ? 'md:col-span-2' : 'lg:col-span-2'}>{header}</div>
        <div
          id={sidebarId}
          data-slot="app-sidebar"
          data-collapsible={collapsible || undefined}
          data-collapsed={collapsed || undefined}
          data-variant={navVariant}
          className={cn(
            'sticky',
            SIDEBAR[navVariant],
            collapsible ? 'flex flex-col max-md:hidden' : 'overflow-y-auto px-3 py-4 max-lg:hidden',
          )}
        >
          <AppSidebarContext.Provider value={sidebar}>
            {collapsible ? (
              <>
                <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-3 py-4">{nav}</div>
                <div className="px-3 pt-2 pb-3 max-lg:hidden">
                  <TooltipTrigger delay={300} isDisabled={!strip}>
                    <RACButton
                      data-slot="side-nav-toggle"
                      aria-expanded={!collapsed}
                      aria-controls={sidebarId}
                      onPress={() => setCollapsed(!collapsed)}
                      className={cn(
                        'flex min-h-10 w-full cursor-pointer items-center gap-3 rounded-control px-3 text-muted outline-none',
                        'hovered:bg-surface-2 hovered:text-ink nav-strip:justify-center nav-strip:px-0',
                        focusRing,
                        'focus-ring:-outline-offset-2',
                      )}
                    >
                      <PanelIcon className="size-4.5 shrink-0" />
                      <span className="truncate nav-strip:sr-only">{fold}</span>
                    </RACButton>
                    <Tooltip placement="end">{fold}</Tooltip>
                  </TooltipTrigger>
                </div>
              </>
            ) : (
              nav
            )}
          </AppSidebarContext.Provider>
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
