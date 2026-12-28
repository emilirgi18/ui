'use client'
import { useMemo, useSyncExternalStore, type ReactNode } from 'react'
import { cn } from '../lib/cn.js'

export type ActionBarProps = {
  /** One or two `ButtonLink`s (size md); they share the width, the first is the main one. */
  children: ReactNode
  /**
   * A selector for the same action elsewhere on the page: `"#hero-action, #closing-action"`. The bar
   * shows once none of them is on screen and hides while one is. Without it the bar always shows.
   */
  watch?: string
  /** The region's name for screen readers. */
  label?: string
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * Whether none of the watched elements is on screen, kept by one IntersectionObserver. Starts (and
 * renders on the server) as hidden when there is something to watch, so the bar never flashes over
 * the hero; shown when the selector finds nothing or the browser has no observer.
 */
function watchStore(watch: string | undefined) {
  let offScreen = !watch
  return {
    get: () => offScreen,
    subscribe(notify: () => void) {
      if (!watch) return () => {}
      let targets: Element[]
      try {
        targets = [...document.querySelectorAll(watch)]
      } catch {
        targets = [] // not a selector: show the bar rather than lose the action
      }
      if (targets.length === 0 || typeof IntersectionObserver === 'undefined') {
        offScreen = true
        notify()
        return () => {}
      }
      const visible = new Set<Element>()
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target)
          else visible.delete(entry.target)
        }
        offScreen = visible.size === 0
        notify()
      })
      for (const target of targets) observer.observe(target)
      return () => observer.disconnect()
    },
  }
}

/**
 * The page's main action, kept at the bottom of a phone screen (under 768px) while its own buttons
 * are scrolled away. Place it last on the page: it leaves a gap of its own height there, so the
 * footer's last lines scroll clear of it. While hidden it can't be focused or read out.
 */
export function ActionBar({ children, watch, label = 'Quick actions', className }: ActionBarProps) {
  const store = useMemo(() => watchStore(watch), [watch])
  const shown = useSyncExternalStore(store.subscribe, store.get, () => !watch)

  return (
    <>
      <div
        data-slot="action-bar-spacer"
        aria-hidden="true"
        className="h-[calc(4.25rem+1px+env(safe-area-inset-bottom))] md:hidden"
      />
      <div
        role="region"
        aria-label={label}
        data-slot="action-bar"
        data-shown={shown ? '' : undefined}
        inert={!shown}
        className={cn(
          'fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg px-(--gut,1rem) pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden',
          'translate-y-full data-shown:translate-y-0',
          className,
        )}
      >
        <div className="flex gap-3 *:min-w-0 *:flex-1">{children}</div>
      </div>
    </>
  )
}
