'use client'
import type { ReactNode } from 'react'
import { Button as RACButton, Link as RACLink } from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { ChevronRightIcon } from '../lib/icons.js'

export type PaginationProps = {
  /** The current page, from 1. */
  page: number
  totalPages: number
  /** Links (server-rendered lists): the URL of a page. */
  href?: (page: number) => string
  /** Buttons (client state): called with the new page. Ignored when `href` is set. */
  onPageChange?: (page: number) => void
  /** Pages shown either side of the current one. */
  siblings?: number
  /** The landmark's name, and the words screen readers hear. */
  labels?: { nav?: string; previous?: string; next?: string; page?: (page: number) => string }
  className?: string
}

/** The page numbers to show: first, last, the current one and its siblings; gaps become "…". */
export function pageRange(page: number, total: number, siblings = 1): (number | 'gap')[] {
  const pages = new Set([1, total])
  for (let p = page - siblings; p <= page + siblings; p++) if (p >= 1 && p <= total) pages.add(p)
  const sorted = [...pages].sort((a, b) => a - b)
  const out: (number | 'gap')[] = []
  for (const p of sorted) {
    const last = out[out.length - 1]
    if (typeof last === 'number' && p - last === 2) out.push(last + 1)
    else if (typeof last === 'number' && p - last > 2) out.push('gap')
    out.push(p)
  }
  return out
}

const itemStyles = cn(
  'inline-grid h-10 min-w-10 place-items-center rounded-control px-2 text-body text-ink outline-none pointer-coarse:h-11 pointer-coarse:min-w-11',
  'hovered:bg-surface-2',
  'aria-[current=page]:bg-action aria-[current=page]:font-medium aria-[current=page]:text-action-ink',
  'is-disabled:pointer-events-none is-disabled:opacity-40',
  focusRing,
)

/** Pages of a long list, as links or buttons. The current page is marked for screen readers. */
export function Pagination({
  page,
  totalPages,
  href,
  onPageChange,
  siblings = 1,
  labels = {},
  className,
}: PaginationProps) {
  const {
    nav = 'Pagination',
    previous = 'Previous page',
    next = 'Next page',
    page: pageLabel = (p: number) => `Page ${p}`,
  } = labels

  const item = (
    target: number,
    content: ReactNode,
    opts: { label?: string; current?: boolean; disabled?: boolean } = {},
  ) => {
    const common = {
      'data-slot': 'pagination-item',
      'aria-label': opts.label,
      'aria-current': opts.current ? ('page' as const) : undefined,
      className: itemStyles,
    }
    if (href) {
      return opts.disabled ? (
        <RACLink {...common} isDisabled>
          {content}
        </RACLink>
      ) : (
        <RACLink {...common} href={href(target)}>
          {content}
        </RACLink>
      )
    }
    return (
      <RACButton {...common} isDisabled={opts.disabled} onPress={() => onPageChange?.(target)}>
        {content}
      </RACButton>
    )
  }

  return (
    <nav aria-label={nav} className={className}>
      <ul className="flex flex-wrap items-center gap-1">
        <li>
          {item(page - 1, <ChevronRightIcon className="size-4 rotate-180" />, {
            label: previous,
            disabled: page <= 1,
          })}
        </li>
        {pageRange(page, totalPages, siblings).map((p, i) =>
          p === 'gap' ? (
            <li
              key={`gap-${i}`}
              aria-hidden="true"
              className="inline-grid h-10 min-w-6 place-items-center text-muted"
            >
              …
            </li>
          ) : (
            <li key={p}>{item(p, p, { label: pageLabel(p), current: p === page })}</li>
          ),
        )}
        <li>
          {item(page + 1, <ChevronRightIcon className="size-4" />, {
            label: next,
            disabled: page >= totalPages,
          })}
        </li>
      </ul>
    </nav>
  )
}
