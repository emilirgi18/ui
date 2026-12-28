import type { ReactNode } from 'react'
import { cn } from '../lib/cn.js'

export type SplitHeroProps = {
  /** The h1: who or what, and the category. Keep it short (about 32 characters). */
  title: ReactNode
  /** One or two sentences with one hard fact. */
  lead?: ReactNode
  /** A ButtonRow (the main action first, two at most) or a SignupForm. */
  actions?: ReactNode
  /**
   * The picture beside the words: a Photo (pass `priority`, it is the first thing on screen), an AppFrame
   * with a screenshot, or a VideoFrame. It fills its half of the screen.
   */
  visual: ReactNode
  /** Which side the picture is on. */
  side?: 'right' | 'left'
  /** The h1's id (the section's aria-labelledby). */
  id?: string
  /** Classes for the `<section>`, merged with its own. */
  className?: string
}

/**
 * The first screen, alone (needs site.css): the words on one half of the columns, the picture on the
 * other, filling the screen under the header. Under 1024px the words come first and the picture takes
 * the rest of the screen; under 640 the picture is a band under them. The words rise in once on load
 * (motion.css). Server-safe.
 */
export function SplitHero({
  title,
  lead,
  actions,
  visual,
  side = 'right',
  id = 'hero-title',
  className,
}: SplitHeroProps) {
  return (
    <section
      data-slot="hero"
      data-hero="split"
      data-side={side}
      aria-labelledby={id}
      className={cn('section hero', className)}
    >
      <div className="wrap">
        <div className="grid h-full grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-10 lg:grid-cols-2 lg:grid-rows-1 lg:items-center lg:gap-x-(--gutter) max-sm:flex max-sm:flex-col">
          <div
            data-slot="hero-text"
            className={cn('lg:pr-12', side === 'left' && 'lg:order-2 lg:pr-0 lg:pl-12')}
          >
            <h1 id={id} className="text-hero tracking-display-xl text-balance text-ink">
              {title}
            </h1>
            {lead ? <p className="mt-6 max-w-[42ch] text-lead text-pretty text-ink">{lead}</p> : null}
            {actions ? <div className="mt-8">{actions}</div> : null}
          </div>
          {/* contain-size: the picture fills the room the words leave and never makes the hero taller;
              only the words can (larger text) */}
          <div
            data-slot="hero-visual"
            className={cn(
              'min-h-0 sm:contain-size lg:h-full max-sm:h-[42svh] max-sm:shrink-0',
              '*:size-full *:rounded-panel [&>[data-slot=app-frame]]:rounded-box',
              side === 'left' && 'lg:order-1',
            )}
          >
            {visual}
          </div>
        </div>
      </div>
    </section>
  )
}
