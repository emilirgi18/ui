import type { ReactNode } from 'react'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { cn } from '../lib/cn.js'

export type PhotoHeroProps = {
  /** The h1: who or what, and the category. Keep it short (about 32 characters). */
  title: ReactNode
  /** One or two sentences with one hard fact. */
  lead?: ReactNode
  /** A ButtonRow: the main action first, two at most. */
  actions?: ReactNode
  /** The photo behind the words: its src, alt text, size and any other Photo prop. It loads first. */
  photo: Omit<PhotoProps, 'priority' | 'frameClassName'>
  /**
   * Which part of the photograph is calm: the words sit there, in a solid box. `centre` puts the box in the
   * middle, for a photograph with its subject around the edges.
   */
  calm?: 'left' | 'right' | 'centre'
  /** The h1's id (the section's aria-labelledby). */
  id?: string
  /** Classes for the `<section>`, merged with its own. */
  className?: string
}

/**
 * The first screen, alone (needs site.css): the photograph full-bleed behind the header and the words
 * in a solid box on half the columns, on the calm side. Nothing over the photograph. Under 1024px the
 * photograph becomes a band under the header and the words sit under it. The words rise in once on
 * load (motion.css).
 */
export function PhotoHero({
  title,
  lead,
  actions,
  photo,
  calm = 'right',
  id = 'hero-title',
  className,
}: PhotoHeroProps) {
  return (
    <section
      data-slot="hero"
      data-hero="photo"
      data-calm={calm}
      aria-labelledby={id}
      className={cn(
        'section hero isolate lg:bg-surface',
        'max-lg:[--photo:max(36svh,calc(100svh_-_var(--nav)_-_var(--announce,0px)_-_var(--hgap)_-_var(--hpadb)_-_300px))] max-sm:[--photo:42svh]',
        className,
      )}
    >
      <Photo
        sizes="100vw"
        {...photo}
        priority
        frameClassName="absolute inset-0 z-0 size-full max-lg:top-[calc(var(--nav)+var(--announce,0px))] max-lg:bottom-auto max-lg:h-(--photo)"
      />
      <div className="wrap">
        <div className="relative flex h-full flex-col justify-center max-lg:justify-start">
          <div
            data-slot="hero-text"
            className={cn(
              'rounded-box bg-bg p-12 lg:w-[calc(50%-var(--gutter)/2)]',
              'max-lg:rounded-none max-lg:bg-transparent max-lg:p-0',
              calm === 'right' && 'lg:ml-auto',
              calm === 'centre' && 'lg:mx-auto',
            )}
          >
            <h1 id={id} className="text-hero tracking-display-xl text-ink">
              {title}
            </h1>
            {lead ? <p className="mt-6 max-w-[42ch] text-lead text-pretty text-ink">{lead}</p> : null}
            {actions ? <div className="mt-8">{actions}</div> : null}
          </div>
        </div>
      </div>
    </section>
  )
}
