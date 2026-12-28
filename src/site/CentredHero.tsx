import type { ReactNode } from 'react'
import { cn } from '../lib/cn.js'

export type CentredHeroProps = {
  /** The h1: who or what, and the category. Without a visual it is set at the largest size. */
  title: ReactNode
  /** One or two sentences with one hard fact. */
  lead?: ReactNode
  /** A ButtonRow (the main action first, two at most) or a SignupForm. */
  actions?: ReactNode
  /**
   * A wide picture under the words: an AppFrame with the product's screen, or a Photo (pass
   * `priority`). It starts on the first screen and is cut by its bottom edge.
   */
  visual?: ReactNode
  /** The h1's id (the section's aria-labelledby). */
  id?: string
  /** Classes for the `<section>`, merged with its own. */
  className?: string
}

/**
 * The first screen, alone (needs site.css), its words centred. Without a visual it is the type-only
 * hero: the title at the largest size, the words in the middle of the screen. With one it is the product
 * hero: the words at the top and the picture under them on ten columns, running past the screen's bottom
 * edge as a clean cut. The words rise in once on load (motion.css). Server-safe.
 */
export function CentredHero({
  title,
  lead,
  actions,
  visual,
  id = 'hero-title',
  className,
}: CentredHeroProps) {
  return (
    <section
      data-slot="hero"
      data-hero="centred"
      data-visual={visual ? '' : undefined}
      aria-labelledby={id}
      className={cn('section hero overflow-clip', className)}
    >
      <div className="wrap">
        <div className="flex h-full flex-col items-center justify-center">
          <div data-slot="hero-text" className="flex flex-col items-center text-center">
            <h1
              id={id}
              className={cn(
                'text-ink text-balance',
                visual
                  ? 'max-w-[18ch] text-hero tracking-display-xl'
                  : 'max-w-[14ch] text-mega tracking-display-xl',
              )}
            >
              {title}
            </h1>
            {lead ? <p className="mt-6 max-w-[46ch] text-lead text-pretty text-ink">{lead}</p> : null}
            {actions ? (
              <div className="mt-8 flex w-full justify-center text-start sm:*:justify-center">{actions}</div>
            ) : null}
          </div>
          {visual ? (
            // its own height when there is room (the words and picture centred together); shrunk to the
            // room left and cut by the screen's bottom edge when there is not. From a basis of 0, so it
            // never makes the hero taller: only the words can (larger text)
            <div
              data-slot="hero-visual"
              className="mt-12 -mb-[calc(var(--hpadb)+var(--bar))] max-h-max min-h-0 w-full flex-[1_1_0px] overflow-hidden max-sm:mt-10 max-sm:mb-0 max-sm:max-h-none max-sm:flex-initial lg:w-[calc((100%-11*var(--gutter))*10/12+9*var(--gutter))] *:w-full"
            >
              {visual}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
