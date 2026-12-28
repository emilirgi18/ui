import type { ReactNode } from 'react'
import type { PhotoProps } from '../foundations/Photo.js'
import { cn } from '../lib/cn.js'
import type { FigureItem } from './FigureBand.js'
import { HeroCover } from './HeroCover.js'

export type CaseFact = {
  id: string
  /** "Year", "Services", "Team". */
  label: ReactNode
  value: ReactNode
}

export type CaseHeaderProps = {
  /** Who the work was for, above the title. */
  client: ReactNode
  /** The h1: what was made. */
  title: ReactNode
  /** One or two sentences: the problem and what changed. */
  lead?: ReactNode
  /** Up to four short facts beside the words. */
  facts?: CaseFact[]
  /** Up to three results, each a value and what it counts; every one real and sourced. */
  figures?: FigureItem[]
  /**
   * The cover across the wrap (pass `priority`). It starts on the first screen and is cut by its bottom
   * edge. Without one, the header is as tall as its words.
   */
  photo?: Omit<PhotoProps, 'frameClassName'>
  /** The h1's id (the section's aria-labelledby). */
  id?: string
  /** Classes for the `<section>`, merged with its own. */
  className?: string
}

/**
 * The first screen of a case study (needs site.css): the client and the title on seven columns, the
 * facts on the last four, the results in a row under them, then the cover across the wrap, cut by the
 * screen's bottom edge. Below 1024px everything stacks. Server-safe.
 */
export function CaseHeader({
  client,
  title,
  lead,
  facts = [],
  figures = [],
  photo,
  id = 'case-title',
  className,
}: CaseHeaderProps) {
  return (
    <section
      data-slot="case-header"
      data-hero="case"
      data-cover={photo ? undefined : 'none'}
      aria-labelledby={id}
      className={cn(
        photo
          ? 'section hero overflow-clip'
          : 'pt-[calc(var(--nav)+var(--announce,0px)+var(--hgap))] pb-(--hpadb)',
        className,
      )}
    >
      <div className="wrap">
        <div className="flex h-full flex-col">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-x-(--gutter)">
            <div data-slot="hero-text" className="flex flex-col items-start lg:col-span-7">
              <p className="mb-4 text-small font-medium text-muted">{client}</p>
              <h1 id={id} className="text-h1 tracking-display-xl text-balance text-ink">
                {title}
              </h1>
              {lead ? <p className="mt-6 max-w-[52ch] text-lead text-pretty text-ink">{lead}</p> : null}
            </div>
            {facts.length ? (
              <dl
                data-slot="case-facts"
                className="grid grid-cols-2 content-end gap-x-(--gutter) gap-y-4 lg:col-span-4 lg:col-start-9"
              >
                {facts.slice(0, 4).map((fact) => (
                  <div key={fact.id} className="flex flex-col gap-1 border-t border-line pt-3">
                    <dt className="text-small text-muted">{fact.label}</dt>
                    <dd className="text-body text-ink">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
          {/* on a phone the results follow the cover, so the first screen ends on the picture rather than
              cutting it off below three figures */}
          {figures.length ? (
            <dl
              data-slot="case-figures"
              className="mt-8 grid grid-cols-2 gap-x-(--gutter) gap-y-6 max-sm:order-last sm:grid-cols-3 lg:mt-10"
            >
              {figures.slice(0, 3).map((figure) => (
                <div key={figure.id} className="flex flex-col-reverse justify-end gap-1">
                  <dt className="text-small text-muted">{figure.label}</dt>
                  <dd className="text-h2 leading-none tracking-display text-ink tabular-nums">
                    {figure.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          {photo ? <HeroCover photo={photo} /> : null}
        </div>
      </div>
    </section>
  )
}
