import type { ReactNode } from 'react'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { safeHref } from '../lib/safe-href.js'

export type QuoteProps = {
  /** What they said, without quotation marks: the block adds them. */
  text: ReactNode
  /** A real person, with their permission. */
  name: ReactNode
  /** "Finance lead, Nordhaus" */
  role?: ReactNode
  /** Their portrait, cropped square. */
  photo?: Omit<PhotoProps, 'frameClassName'>
  /** A real figure that backs the quote: { value: '−80%', label: 'time on invoicing' }. */
  figure?: { value: ReactNode; label: ReactNode }
  /** Where they said it: the address links their name. */
  cite?: string
  className?: string
}

/**
 * One customer's words, set large, with their name and role, and a figure beside them when there is a
 * real one. No rotation, star ratings or walls of quotes. Server-safe.
 */
export function Quote({ text, name, role, photo, figure, cite, className }: QuoteProps) {
  // React guards a link's href but not `cite`: a javascript: source is dropped from both
  const source = cite !== undefined && safeHref(cite) === cite ? cite : undefined
  return (
    <figure data-slot="quote" className={cn('grid gap-8 lg:grid-cols-12 lg:gap-x-(--gutter)', className)}>
      <blockquote cite={source} className="lg:col-span-8">
        <p className="text-h3 tracking-display text-ink text-balance">
          <span aria-hidden="true">“</span>
          {text}
          <span aria-hidden="true">”</span>
        </p>
      </blockquote>
      {figure ? (
        <div className="flex flex-col gap-1 border-t border-line pt-4 lg:col-span-3 lg:col-start-10 lg:row-span-2 lg:self-start">
          <span className="text-h1 leading-none tracking-display-xl text-ink tabular-nums">
            {figure.value}
          </span>
          <span className="text-body text-muted">{figure.label}</span>
        </div>
      ) : null}
      <figcaption className="flex items-center gap-4 lg:col-span-8">
        {photo ? <Photo {...photo} frameClassName="size-14 shrink-0 rounded-box" /> : null}
        <span className="flex flex-col">
          {source ? (
            <a href={source} className={cn('link-underline w-fit font-medium text-ink', focusRing)}>
              {name}
            </a>
          ) : (
            <span className="font-medium text-ink">{name}</span>
          )}
          {role ? <span className="text-small text-muted">{role}</span> : null}
        </span>
      </figcaption>
    </figure>
  )
}
