'use client'
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent } from 'react'
import { Dialog, Modal, ModalOverlay } from 'react-aria-components'
import { Button } from '../foundations/Button.js'
import { SearchField } from '../forms/SearchField.js'
import { cn } from '../lib/cn.js'
import { fill } from '../lib/fill.js'
import { isApple } from '../lib/platform.js'
import { safeHref } from '../lib/safe-href.js'
import { EMPTY, Marked, RESULTS, resultsLine, type SearchHit } from './SearchResults.js'

/** The app's search: the hits for `query`. Stop when `signal` aborts: a newer query has come. */
export type SearchFn = (query: string, signal: AbortSignal) => Promise<SearchHit[]>

export type SearchLabels = {
  /** The dialog's name, and the trigger's words. */
  search?: string
  /** The field's name. */
  field?: string
  placeholder?: string
  close?: string
  searching?: string
  /** `{n}` and `{query}`. */
  results?: { one: string; other: string }
  /** `{query}`. */
  empty?: string
  error?: string
  /** The last item, to the search page; `{query}`. */
  all?: string
}

export const SEARCH_LABELS = {
  search: 'Search',
  field: 'Search',
  placeholder: 'Search',
  close: 'Close',
  searching: 'Searching…',
  results: RESULTS,
  empty: EMPTY,
  error: 'Search isn’t working right now',
  all: 'See all results for “{query}”',
}

/** The search page's address for a query: `action?q=…`, keeping any query string it has. */
export function searchUrl(action: string, name: string, query: string): string {
  const [base, hash = ''] = action.split('#', 2) as [string, string?]
  const join = base.includes('?') ? '&' : '?'
  return `${base}${join}${encodeURIComponent(name)}=${encodeURIComponent(query)}${hash ? `#${hash}` : ''}`
}

/* ------------------------------------------------------------ the shortcut, one owner per page */

// Every SiteSearch and SearchTrigger with `onSearch` registers here; the shortcut opens the one
// mounted last, so a page with both opens one dialog, not two.
const openers: { current: () => void }[] = []

const isTyping = (el: Element | null) =>
  !!el &&
  (el instanceof HTMLInputElement ||
    el instanceof HTMLTextAreaElement ||
    el instanceof HTMLSelectElement ||
    (el as HTMLElement).isContentEditable)

function onShortcut(event: KeyboardEvent) {
  const opener = openers[openers.length - 1]
  if (!opener || event.defaultPrevented || event.repeat) return
  const active = document.activeElement
  // inside a dialog (ours, open, or another), the keys are not ours to take
  if (active?.closest('[role="dialog"], [role="alertdialog"]')) return
  const mod = isApple() ? event.metaKey : event.ctrlKey
  const k = event.key.toLowerCase() === 'k' || event.code === 'KeyK'
  const commandK = k && mod && !event.altKey && !event.shiftKey
  const slash = event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !isTyping(active)
  if (!commandK && !slash) return
  event.preventDefault()
  opener.current()
}

/** Ctrl+K, ⌘K and `/` (outside a field) call `open`, while `enabled`. */
export function useSearchShortcut(open: () => void, enabled: boolean) {
  const ref = useRef(open)
  useEffect(() => {
    ref.current = open
  })
  useEffect(() => {
    if (!enabled) return
    const entry = { current: () => ref.current() }
    openers.push(entry)
    if (openers.length === 1) document.addEventListener('keydown', onShortcut)
    return () => {
      openers.splice(openers.indexOf(entry), 1)
      if (!openers.length) document.removeEventListener('keydown', onShortcut)
    }
  }, [enabled])
}

/* ------------------------------------------------------------ the dialog */

export type SearchDialogProps = {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  onSearch: SearchFn
  /** The search page. */
  action: string
  name: string
  /** The field's text when it opens. */
  initialQuery?: string
  locale?: string
  labels?: SearchLabels
}

const WAIT = 150
const SLOW = 400

type Settled = { query: string; hits: SearchHit[]; error: boolean }

function SearchPanel({
  onSearch,
  action,
  name,
  initialQuery = '',
  locale = 'en-GB',
  labels,
  close,
}: Omit<SearchDialogProps, 'isOpen' | 'onOpenChange'> & { close: () => void }) {
  const text = { ...SEARCH_LABELS, ...labels }
  const [query, setQuery] = useState(initialQuery)
  const [settled, setSettled] = useState<Settled>({ query: '', hits: [], error: false })
  const [slowFor, setSlowFor] = useState<string | null>(null)
  const search = useRef(onSearch)
  useEffect(() => {
    search.current = onSearch
  })
  const panel = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const q = query.trim()

  useEffect(() => {
    if (!q) return
    const controller = new AbortController()
    const wait = window.setTimeout(() => {
      search.current(q, controller.signal).then(
        (hits) => {
          if (!controller.signal.aborted) setSettled({ query: q, hits, error: false })
        },
        () => {
          if (!controller.signal.aborted) setSettled({ query: q, hits: [], error: true })
        },
      )
    }, WAIT)
    const slow = window.setTimeout(() => setSlowFor(q), SLOW)
    // a newer query, or closing: this one's answer is dropped and its request aborted
    return () => {
      window.clearTimeout(wait)
      window.clearTimeout(slow)
      controller.abort()
    }
  }, [q])

  const pending = q !== '' && settled.query !== q
  const shown = q ? settled : { query: '', hits: [], error: false }
  const line =
    pending && slowFor === q
      ? text.searching
      : !shown.query
        ? ''
        : shown.error
          ? text.error
          : shown.hits.length
            ? resultsLine(shown.hits.length, shown.query, locale, text.results)
            : fill(text.empty, { query: shown.query })

  const field = () => panel.current?.querySelector<HTMLInputElement>('input[type="search"]') ?? null
  const links = () => Array.from(list.current?.querySelectorAll<HTMLAnchorElement>('a') ?? [])

  const onFieldKey = (event: ReactKeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      const first = links()[0]
      if (first) {
        event.preventDefault()
        first.focus()
      }
    } else if (event.key === 'Escape') {
      close()
    }
  }

  const onListKey = (event: ReactKeyboardEvent) => {
    const all = links()
    const i = all.indexOf(document.activeElement as HTMLAnchorElement)
    if (i < 0) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      all[Math.min(i + 1, all.length - 1)]?.focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (i === 0) field()?.focus()
      else all[i - 1]?.focus()
    } else if (
      (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) ||
      event.key === 'Backspace'
    ) {
      // typing goes back to the field, and the key types there
      field()?.focus()
    }
  }

  // a plain click follows the link and closes; a new tab or window leaves the dialog open
  const onLinkClick = (event: MouseEvent) => {
    if (event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) close()
  }

  return (
    <div ref={panel} className="flex min-h-0 flex-1 flex-col">
      {/* the field keeps 12rem: with large text on a phone, Close moves under it */}
      <form
        role="search"
        action={action}
        method="get"
        className="flex flex-wrap items-center gap-2 border-b border-line p-3"
      >
        <SearchField
          name={name}
          aria-label={text.field}
          placeholder={text.placeholder}
          value={query}
          onChange={setQuery}
          onKeyDown={onFieldKey}
          autoFocus
          className="min-w-0 grow basis-48"
        />
        <Button variant="ghost" size="sm" onPress={close} className="ml-auto">
          {text.close}
        </Button>
      </form>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        <p role="status" className={cn('px-3 text-small text-muted', line && 'py-2')}>
          {line}
        </p>
        {q ? (
          <ul
            ref={list}
            onKeyDown={onListKey}
            className={cn('flex flex-col gap-0.5', pending && 'opacity-70')}
          >
            {shown.hits.map((hit, i) => (
              <li key={hit.id ?? hit.href ?? i}>
                <a
                  href={safeHref(hit.href)}
                  onClick={onLinkClick}
                  className="flex flex-col gap-0.5 rounded-control px-3 py-2.5 outline-none hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus focus-visible:outline-solid"
                >
                  {hit.path ? <span className="text-label text-muted">{hit.path}</span> : null}
                  <span className="text-body font-medium text-ink">
                    <Marked text={hit.title} query={shown.query} />
                  </span>
                  {hit.excerpt ? (
                    <span className="line-clamp-2 text-small text-muted">
                      <Marked text={hit.excerpt} query={shown.query} />
                    </span>
                  ) : null}
                </a>
              </li>
            ))}
            <li className={cn(shown.hits.length && 'mt-1 border-t border-line pt-1')}>
              <a
                href={safeHref(searchUrl(action, name, q))}
                onClick={onLinkClick}
                className="flex min-h-11 items-center rounded-control px-3 text-small font-medium text-ink underline-offset-4 outline-none hover:bg-surface-2 hover:underline focus-visible:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus focus-visible:outline-solid"
              >
                {fill(text.all, { query: q })}
              </a>
            </li>
          </ul>
        ) : null}
      </div>
    </div>
  )
}

/**
 * The search dialog: a field, results as the visitor types (after a 150 ms pause), and a link to all
 * results on the search page. Arrow keys move from the field to the results and back; typing on a
 * result goes back to the field; Enter in the field opens the search page. Full screen on phones, a
 * panel in the top third from 640px. Internal: SiteSearch and SearchTrigger open it.
 */
export function SearchDialog({ isOpen, onOpenChange, labels, ...panel }: SearchDialogProps) {
  return (
    <ModalOverlay
      data-slot="search-dialog"
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable
      className="fixed inset-0 z-50 bg-scrim sm:px-4 sm:pt-[12vh]"
    >
      <Modal className="flex h-full w-full flex-col bg-surface text-ink outline-none sm:mx-auto sm:h-auto sm:max-h-[76vh] sm:max-w-[40rem] sm:rounded-panel sm:border sm:border-line sm:shadow-overlay">
        <Dialog
          aria-label={labels?.search ?? SEARCH_LABELS.search}
          className="flex min-h-0 flex-1 flex-col outline-none"
        >
          {({ close }) => <SearchPanel {...panel} labels={labels} close={close} />}
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}
