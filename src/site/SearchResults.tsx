import type { ElementType, ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import { fill } from '../lib/fill.js'
import { focusRing } from '../lib/compose.js'
import { safeHref } from '../lib/safe-href.js'
import { markRuns } from './search-marks.js'

/** One result from the app's search. Plain text only: the package marks the query's words itself. */
export type SearchHit = {
  id?: string
  title: string
  href: string
  /** Where it is: "Glazes › Firing". */
  path?: string
  /** A sentence around the match, as plain text. */
  excerpt?: string
}

export type SearchResultsLabels = {
  /** `{n}` is the number, `{query}` the search. */
  results?: { one: string; other: string }
  /** `{query}` is the search. */
  empty?: string
}

export const RESULTS = {
  one: '{n} result for “{query}”',
  other: '{n} results for “{query}”',
}
export const EMPTY = 'No results for “{query}”'

/** The count line: "3 results for “glaze”", the number in `locale`. */
export function resultsLine(
  n: number,
  query: string,
  locale: string,
  forms: { one: string; other: string } = RESULTS,
): string {
  const form = new Intl.PluralRules(locale).select(n) === 'one' ? forms.one : forms.other
  return fill(form, { n: new Intl.NumberFormat(locale).format(n), query })
}

/** Text with the query's words in `<mark>`. */
export function Marked({ text, query }: { text: string; query: string }) {
  return (
    <>
      {markRuns(text, query).map((run, i) =>
        run.marked ? (
          <mark key={i} className="rounded-[2px] bg-warning/30 text-ink">
            {run.text}
          </mark>
        ) : (
          run.text
        ),
      )}
    </>
  )
}

export type SearchResultsProps = {
  /** What was searched for. */
  query: string
  /** The matches on this page, in order: each a title, a link, its path and the words around the match. */
  hits: SearchHit[]
  /** All matches, when `hits` is one page of them; `hits.length` by default. */
  total?: number
  /** Under the "No results" line: suggestions, popular pages. */
  empty?: ReactNode
  /** The page's Pagination, under the list. */
  pagination?: ReactNode
  /** The hits' titles' level: 2 right under the page's h1. */
  titleLevel?: 2 | 3
  /** Sets how the count is written. Default 'en-GB'. */
  locale?: string
  /** Its words, for another language: the count line and the no-results line. */
  labels?: SearchResultsLabels
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * The search page's results: the count, then each hit as a link with where it is and a sentence
 * around the match, the query's words marked. The count line is a status, so it is read out when
 * the results change in place. Server-safe.
 */
export function SearchResults({
  query,
  hits,
  total = hits.length,
  empty,
  pagination,
  titleLevel = 2,
  locale = 'en-GB',
  labels,
  className,
}: SearchResultsProps) {
  const Title = `h${titleLevel}` as ElementType
  const q = query.trim()
  return (
    <div data-slot="search-results" className={cn('flex flex-col gap-8', className)}>
      <p role="status" className="text-body text-muted">
        {!q
          ? null
          : total
            ? resultsLine(total, q, locale, labels?.results)
            : fill(labels?.empty ?? EMPTY, { query: q })}
      </p>
      {hits.length ? (
        <ol className="flex flex-col divide-y divide-line border-y border-line">
          {hits.map((hit, i) => (
            <li key={hit.id ?? hit.href ?? i} className="flex flex-col gap-1 py-5">
              {hit.path ? <p className="text-small text-muted">{hit.path}</p> : null}
              <Title className="text-lead font-medium text-ink">
                <a
                  href={safeHref(hit.href)}
                  className={cn('touch-target underline-offset-4 hover:underline', focusRing)}
                >
                  <Marked text={hit.title} query={q} />
                </a>
              </Title>
              {hit.excerpt ? (
                <p className="max-w-[68ch] text-body text-muted">
                  <Marked text={hit.excerpt} query={q} />
                </p>
              ) : null}
            </li>
          ))}
        </ol>
      ) : q && empty ? (
        <div className="text-body text-ink">{empty}</div>
      ) : null}
      {pagination}
    </div>
  )
}
