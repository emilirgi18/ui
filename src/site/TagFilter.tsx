'use client'
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'

export type FilterTag = {
  id: string
  label: ReactNode
  /** The page that lists this tag's items, served by the site. */
  href: string
  /** How many items it holds, after the label. */
  count?: number
}

export type TagFilterProps = {
  /** The filters, in order: each a label and the link that filters by it. */
  tags: FilterTag[]
  /** The first link, to every item: "All work". */
  all: { label: ReactNode; href: string; count?: number }
  /** The `id` of the tag whose page this is; none means "All". */
  current?: string
  /**
   * Filter in place: a plain click calls it with the tag's id (`undefined` for All), puts the tag's
   * `href` in the address bar and marks the tag; Back and Forward call it again. The app filters its
   * own list. Without it, the links load each tag's page.
   */
  onChange?: (tag: string | undefined) => void
  /** What the list shows now, "8 projects": shown under the tags and announced when it changes. */
  resultsLabel?: ReactNode
  /** The navigation's name. */
  label?: string
  /** Classes for the `<nav>`. */
  className?: string
}

const PILL = cn(
  'group inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-small font-medium text-ink',
  'hover:bg-surface-2',
  'aria-[current=page]:border-transparent aria-[current=page]:bg-ink aria-[current=page]:text-bg',
  'aria-[current=page]:hover:bg-[color-mix(in_srgb,var(--color-ink)_86%,var(--color-bg))]',
  focusRing,
)

/** What TagFilter keeps in the browser's history entry, beside the app's own state. */
type Entry = { tagFilter?: string }

/** A page of this site: only those go in the address bar (another site's URL throws there). */
function sameSite(href: string) {
  try {
    return new URL(href, location.href).origin === location.origin
  } catch {
    return false
  }
}

/**
 * Links to the filtered pages of a list (work by kind, posts by topic): "All" first, then each tag. The
 * current page's link is filled and marked `aria-current="page"`. Without `onChange` the site serves
 * each page and passes `current`; with it, the tags filter in place.
 */
export function TagFilter({
  tags,
  all,
  current,
  onChange,
  resultsLabel,
  label = 'Filter by tag',
  className,
}: TagFilterProps) {
  const links = [{ id: '', ...all }, ...tags]
  // the tag clicked here, until the app passes another `current`
  const [picked, setPicked] = useState({ from: current, id: current })
  if (picked.from !== current) setPicked({ from: current, id: current })
  const shown = picked.id
  const change = useRef(onChange)
  useEffect(() => {
    change.current = onChange
  })

  const filters = !!onChange
  useEffect(() => {
    if (!filters) return
    // this page's own entry learns its tag, so Back to it filters again
    const state = (history.state ?? {}) as Entry
    if (state.tagFilter === undefined) history.replaceState({ ...state, tagFilter: current ?? '' }, '')
    const onPop = (event: PopStateEvent) => {
      const tag = (event.state as Entry | null)?.tagFilter
      if (typeof tag !== 'string') return
      setPicked((was) => ({ ...was, id: tag || undefined }))
      change.current?.(tag || undefined)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the entry is the page's, from its first `current`
  }, [filters])

  const onClick = (event: MouseEvent<HTMLAnchorElement>, id: string, href: string) => {
    if (!onChange || event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    // the address bar takes only this site's pages: a tag on another site stays a plain link
    if (!sameSite(href)) return
    event.preventDefault()
    const tag = id || undefined
    if (tag === shown) return
    history.pushState({ ...((history.state ?? {}) as object), tagFilter: id }, '', href)
    setPicked((was) => ({ ...was, id: tag }))
    onChange(tag)
  }

  return (
    <nav data-slot="tag-filter" aria-label={label} className={className}>
      <ul className="flex flex-wrap gap-2">
        {links.map((tag) => {
          const isCurrent = tag.id === '' ? !shown : tag.id === shown
          return (
            <li key={tag.id || 'all'}>
              <a
                href={tag.href}
                aria-current={isCurrent ? 'page' : undefined}
                className={PILL}
                onClick={filters ? (event) => onClick(event, tag.id, tag.href) : undefined}
              >
                {tag.label}
                {tag.count !== undefined ? (
                  <>
                    {' '}
                    <span className="text-muted tabular-nums group-aria-[current=page]:text-bg">
                      {tag.count}
                    </span>
                  </>
                ) : null}
              </a>
            </li>
          )
        })}
      </ul>
      {filters || resultsLabel != null ? (
        <p role="status" className="mt-4 text-small text-muted empty:sr-only">
          {resultsLabel}
        </p>
      ) : null}
    </nav>
  )
}
