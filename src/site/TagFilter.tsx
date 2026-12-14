import type { ReactNode } from 'react'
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
  tags: FilterTag[]
  /** The first link, to every item: "All work". */
  all: { label: ReactNode; href: string; count?: number }
  /** The `id` of the tag whose page this is; none means "All". */
  current?: string
  /** The navigation's name. */
  label?: string
  className?: string
}

const PILL = cn(
  'group inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong px-4 text-small font-medium text-ink',
  'hover:bg-surface-2',
  'aria-[current=page]:border-transparent aria-[current=page]:bg-ink aria-[current=page]:text-bg',
  'aria-[current=page]:hover:bg-[color-mix(in_srgb,var(--color-ink)_86%,var(--color-bg))]',
  focusRing,
)

/**
 * Links to the filtered pages of a list (work by kind, posts by topic): "All" first, then each tag. The
 * current page's link is filled and marked `aria-current="page"`. No script and no state: the site serves
 * each page and passes `current`. Server-safe.
 */
export function TagFilter({ tags, all, current, label = 'Filter by tag', className }: TagFilterProps) {
  const links = [{ id: '', ...all }, ...tags]
  return (
    <nav data-slot="tag-filter" aria-label={label} className={className}>
      <ul className="flex flex-wrap gap-2">
        {links.map((tag) => {
          const isCurrent = tag.id === '' ? !current : tag.id === current
          return (
            <li key={tag.id || 'all'}>
              <a href={tag.href} aria-current={isCurrent ? 'page' : undefined} className={PILL}>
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
    </nav>
  )
}
