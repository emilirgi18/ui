import type { ReactNode } from 'react'
import { cn } from '../lib/cn.js'

export type AppFrameProps = {
  /** The address in the bar: "app.komune.example/invoices". Decoration only; not shown on a phone. */
  url?: string
  /** `phone`: a phone's outline around an app's screen, at most 22rem wide. */
  device?: 'browser' | 'phone'
  /** A screenshot (a Photo with its alt text) or live HTML with its own labels. */
  children: ReactNode
  /** Classes for the `<figure>`, merged with its own. */
  className?: string
}

/**
 * A browser window (or with `device="phone"`, a phone) around a product screen: a bar with three dots and the address, a line under it.
 * The bar is hidden from screen readers; the screen inside speaks for itself. It takes the child's
 * aspect ratio and shrinks with it. Server-safe.
 */
export function AppFrame({ url, device = 'browser', children, className }: AppFrameProps) {
  if (device === 'phone') {
    return (
      <figure
        data-slot="app-frame"
        data-device="phone"
        className={cn(
          'mx-auto w-full max-w-[22rem] rounded-[2.25rem] border border-line bg-surface p-2 shadow-raised',
          className,
        )}
      >
        <div className="relative overflow-hidden rounded-[1.75rem] border border-line [&>[data-slot=photo]]:rounded-none">
          <span
            aria-hidden="true"
            className="absolute top-2 left-1/2 z-10 h-1.5 w-16 -translate-x-1/2 rounded-full bg-line-strong"
          />
          {children}
        </div>
      </figure>
    )
  }
  return (
    <figure
      data-slot="app-frame"
      className={cn('overflow-hidden rounded-box border border-line bg-surface shadow-raised', className)}
    >
      <div aria-hidden="true" className="flex h-9 items-center gap-3 border-b border-line px-3.5">
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
        </span>
        {url ? (
          <span className="mr-12 min-w-0 flex-1 truncate rounded-[6px] bg-surface-2 px-3 py-0.5 text-center text-label text-muted">
            {url}
          </span>
        ) : null}
      </div>
      <div className="[&>[data-slot=photo]]:rounded-none">{children}</div>
    </figure>
  )
}
