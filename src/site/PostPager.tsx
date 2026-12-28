import type { ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { safeHref } from '../lib/safe-href.js'

export type PostPagerLink = { title: ReactNode; href: string }

export type PostPagerProps = {
  /** The post before: its title and link. Left out on the first post. */
  previous?: PostPagerLink
  /** The post after: its title and link. Left out on the last post. */
  next?: PostPagerLink
  /** Its words, for another language: the landmark's name and the two directions. */
  labels?: { nav?: string; previous?: string; next?: string }
  /** Classes for the `<nav>`, merged with its own. */
  className?: string
}

function Side({ link, word, side }: { link: PostPagerLink; word: string; side: 'previous' | 'next' }) {
  return (
    <a
      href={safeHref(link.href)}
      rel={side === 'previous' ? 'prev' : 'next'}
      data-side={side}
      className={cn(
        'group flex min-h-11 flex-col gap-1 rounded-box border border-line p-4 transition-colors hover:border-line-strong',
        side === 'next' ? 'sm:col-start-2 sm:items-end sm:text-right' : 'sm:col-start-1',
        focusRing,
      )}
    >
      <span className="flex items-center gap-1.5 text-small text-muted">
        {side === 'previous' ? <span aria-hidden="true">←</span> : null}
        {word}
        {side === 'next' ? <span aria-hidden="true">→</span> : null}
      </span>{' '}
      <span className="text-body font-medium text-ink underline-offset-4 group-hover:underline">
        {link.title}
      </span>
    </a>
  )
}

/**
 * The previous and next post at the end of a post, or the pages of a doc. Either may be missing; a
 * lone link keeps its side. Side by side from 640px, stacked on phones. Server-safe.
 */
export function PostPager({ previous, next, labels, className }: PostPagerProps) {
  if (!previous && !next) return null
  return (
    <nav
      aria-label={labels?.nav ?? 'More posts'}
      data-slot="post-pager"
      className={cn('grid gap-3 sm:grid-cols-2 sm:gap-(--gutter)', className)}
    >
      {previous ? <Side link={previous} word={labels?.previous ?? 'Previous'} side="previous" /> : null}
      {next ? <Side link={next} word={labels?.next ?? 'Next'} side="next" /> : null}
    </nav>
  )
}
