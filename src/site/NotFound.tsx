import type { ReactNode } from 'react'
import { TextLink } from '../foundations/TextLink.js'
import { cn } from '../lib/cn.js'

export type NotFoundProps = {
  /** Set large above the title, hidden from screen readers (the title says it). */
  code?: ReactNode
  /** The h1: "We can't find that page". */
  title: ReactNode
  /** Why, and what to do: "It may have moved, or the link may be old." */
  lead?: ReactNode
  /** A ButtonRow or one ButtonLink: back to the home page. */
  actions?: ReactNode
  /** Your search form, when the site has one. */
  search?: ReactNode
  /** A few pages people look for. */
  links?: { label: ReactNode; href: string }[]
  /** The heading over `links`. Default 'Pages people look for'. */
  linksLabel?: ReactNode
  /** The h1's id (the section's aria-labelledby). */
  id?: string
  /** Classes for the `<section>`, merged with its own. */
  className?: string
}

/**
 * The page for an address that leads nowhere: one screen under the header, the words on seven
 * columns, a few useful links beside them. The page must still answer with the 404 status (Next.js's
 * `not-found.tsx` does). Server-safe.
 */
export function NotFound({
  code = '404',
  title,
  lead,
  actions,
  search,
  links,
  linksLabel = 'Pages people look for',
  id = 'not-found-title',
  className,
}: NotFoundProps) {
  return (
    <section
      data-slot="not-found"
      data-hero="not-found"
      aria-labelledby={id}
      className={cn('section hero', className)}
    >
      <div className="wrap">
        <div className="grid h-full content-center gap-12 lg:grid-cols-12 lg:items-center lg:gap-x-(--gutter)">
          <div data-slot="hero-text" className="flex flex-col items-start lg:col-span-7">
            {code ? (
              <p aria-hidden="true" className="text-mega leading-none tracking-display-xl text-muted">
                {code}
              </p>
            ) : null}
            <h1 id={id} className="mt-6 max-w-[18ch] text-h1 tracking-display text-balance text-ink">
              {title}
            </h1>
            {lead ? <p className="mt-5 max-w-[46ch] text-lead text-pretty text-ink">{lead}</p> : null}
            {actions ? <div className="mt-8 flex w-full">{actions}</div> : null}
            {search ? <div className="mt-8 w-full max-w-[34rem]">{search}</div> : null}
          </div>
          {links?.length ? (
            <nav aria-labelledby={`${id}-links`} className="lg:col-span-4 lg:col-start-9">
              <p id={`${id}-links`} className="text-small font-medium text-muted">
                {linksLabel}
              </p>
              <ul className="mt-3 border-t border-line">
                {links.map((link) => (
                  <li key={link.href} className="border-b border-line">
                    <TextLink
                      href={link.href}
                      arrow
                      className="flex min-h-12 w-full items-center justify-between py-3"
                    >
                      {link.label}
                    </TextLink>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>
      </div>
    </section>
  )
}
