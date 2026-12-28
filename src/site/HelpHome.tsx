import type { ReactNode } from 'react'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { safeHref } from '../lib/safe-href.js'

export type HelpTopic = {
  id: string
  /** The card's link; its name is the title alone. */
  title: ReactNode
  href: string
  description?: ReactNode
  /** The number of articles, shown under the description. */
  count?: number
  /** A small picture above the title; decorative. */
  icon?: ReactNode
}

export type HelpLink = { title: ReactNode; href: string }

export type HelpHomeLabels = {
  topics?: string
  popular?: string
  /** `{count}` is the number, picked by `Intl.PluralRules` in `locale`. */
  count?: { one: string; other: string }
}

export type HelpHomeProps = {
  /** The page's h1: "How can we help?". */
  title: ReactNode
  /** A line under the title. */
  intro?: ReactNode
  /** A SiteSearch, under the title. */
  search?: ReactNode
  /** The help's topics, as cards: each a title, a line, a link and its article count. */
  topics: HelpTopic[]
  /** The articles people read most: a short list of links. */
  popular?: HelpLink[]
  /** At the end: "Still stuck? Write to us" with the app's link or form. */
  contact?: ReactNode
  /** The title's level: 1 when this is the page's first screen (the default), 2 under the page's own h1. */
  titleLevel?: 1 | 2
  /** Sets how the counts are written. Default 'en-GB'. */
  locale?: string
  /** Its words, for another language: the topics' and popular articles' headings and the count. */
  labels?: HelpHomeLabels
  /** Classes for its root, merged with its own. */
  className?: string
}

const COUNT = { one: '{count} article', other: '{count} articles' }

// the title's link covers its card, so the whole card is one target named by the title
const stretched = "outline-none after:absolute after:inset-0 after:rounded-box after:content-['']"
const cardRing =
  'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus has-focus-visible:outline-solid'

/**
 * A help centre's first screen: the title and search, the topics as linked cards, the most read
 * articles, and a way to reach a person. Each card is one link named by its title. Server-safe.
 * Under a SiteHeader, give it the `below-header` class from site.css, so the fixed header does not
 * cover its title.
 */
export function HelpHome({
  title,
  intro,
  search,
  topics,
  popular = [],
  contact,
  titleLevel = 1,
  locale = 'en-GB',
  labels,
  className,
}: HelpHomeProps) {
  const plural = new Intl.PluralRules(locale)
  const number = new Intl.NumberFormat(locale)
  const forms = labels?.count ?? COUNT
  const count = (n: number) =>
    (plural.select(n) === 'one' ? forms.one : forms.other).replace('{count}', number.format(n))
  return (
    <div data-slot="help-home" className={cn('flex flex-col gap-16', className)}>
      <div className="flex max-w-2xl flex-col gap-4">
        <Heading level={titleLevel}>{title}</Heading>
        {intro ? <p className="text-lead text-muted">{intro}</p> : null}
        {search ? <div className="mt-2">{search}</div> : null}
      </div>

      <section className="flex flex-col gap-6">
        <Heading level={(titleLevel + 1) as 2 | 3} size="h3">
          {labels?.topics ?? 'Topics'}
        </Heading>
        <ul className="grid gap-(--gutter) sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((topic) => (
            <li
              key={topic.id}
              data-slot="help-topic"
              className={cn(
                'relative flex flex-col gap-2 rounded-box border border-line p-5 transition-[border-color,translate] hover:border-line-strong motion-safe:hover:-translate-y-0.5',
                cardRing,
              )}
            >
              {topic.icon ? (
                <span aria-hidden="true" className="mb-2 flex size-10 items-center justify-center text-ink">
                  {topic.icon}
                </span>
              ) : null}
              <Heading level={(titleLevel + 2) as 3 | 4} size="card">
                <a href={safeHref(topic.href)} className={stretched}>
                  {topic.title}
                </a>
              </Heading>
              {topic.description ? <p className="text-body text-muted">{topic.description}</p> : null}
              {topic.count !== undefined ? (
                <p className="mt-auto pt-2 text-small text-muted tabular-nums">{count(topic.count)}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      {popular.length ? (
        <section className="flex flex-col gap-6">
          <Heading level={(titleLevel + 1) as 2 | 3} size="h3">
            {labels?.popular ?? 'Popular articles'}
          </Heading>
          <ul className="grid gap-x-(--gutter) border-t border-line lg:grid-cols-2">
            {popular.map((link, i) => (
              <li key={i} className="border-b border-line">
                <a
                  href={safeHref(link.href)}
                  className={cn(
                    'flex min-h-14 items-center justify-between gap-4 py-3 text-body text-ink underline-offset-4 hover:underline',
                    focusRing,
                  )}
                >
                  {link.title}
                  <span aria-hidden="true" className="text-muted">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {contact ? (
        <div data-slot="help-contact" className="rounded-box bg-surface-2 p-6 text-body text-ink">
          {contact}
        </div>
      ) : null}
    </div>
  )
}
