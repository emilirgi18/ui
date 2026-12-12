import type { ReactNode } from 'react'
import { cn } from '../lib/cn.js'

export type AppFrameProps = {
  /** The address in the bar: "app.komune.example/invoices". Decoration only. */
  url?: string
  /** A screenshot (a Photo with its alt text) or live HTML with its own labels. */
  children: ReactNode
  className?: string
}

/**
 * A browser window around a product screen: a bar with three dots and the address, a line under it.
 * The bar is hidden from screen readers; the screen inside speaks for itself. It takes the child's
 * aspect ratio and shrinks with it. Server-safe.
 */
export function AppFrame({ url, children, className }: AppFrameProps) {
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
