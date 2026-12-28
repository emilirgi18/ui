'use client'
import { useRef, useState } from 'react'
import { Kbd } from '../foundations/Kbd.js'
import { SearchField } from '../forms/SearchField.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { useHydrated } from '../lib/hydrated.js'
import { SearchIcon } from '../lib/icons.js'
import { isApple } from '../lib/platform.js'
import { safeHref } from '../lib/safe-href.js'
import {
  SEARCH_LABELS,
  SearchDialog,
  useSearchShortcut,
  type SearchFn,
  type SearchLabels,
} from './search-dialog.js'

export type { SearchFn, SearchLabels } from './search-dialog.js'

type Shared = {
  /** The search page: the form sends the query there with GET. */
  action: string
  /** The query's field name; `q` by default. */
  name?: string
  /**
   * The app's search for the dialog. With it, once the page runs, Ctrl+K, ⌘K and `/` open a dialog
   * that shows results as the visitor types. Without it, only the search page.
   */
  onSearch?: SearchFn
  /** Bind Ctrl+K, ⌘K and `/` (true by default when there is `onSearch`). */
  shortcut?: boolean
  /** For the counts. */
  locale?: string
  /** Its words, for another language: the field, the dialog, the states and the results. */
  labels?: SearchLabels
  /** Classes for the search `<form>`. */
  className?: string
}

export type SiteSearchProps = Shared & {
  /** The query the page was found with, on the search page. */
  defaultValue?: string
  /** The search landmark's name, when a page has more than one. */
  'aria-label'?: string
}

/**
 * A site's search box: a GET form to the app's search page, working before the script runs. With
 * `onSearch`, the shortcuts open the search dialog with what the box holds.
 */
export function SiteSearch({
  action,
  name = 'q',
  defaultValue,
  onSearch,
  shortcut = true,
  locale,
  labels,
  className,
  'aria-label': ariaLabel,
}: SiteSearchProps) {
  const text = { ...SEARCH_LABELS, ...labels }
  const [open, setOpen] = useState(false)
  const [initial, setInitial] = useState('')
  const [box, setBox] = useState<HTMLFormElement | null>(null)
  useSearchShortcut(() => {
    setInitial(box?.querySelector('input')?.value ?? '')
    setOpen(true)
  }, !!onSearch && shortcut)
  return (
    <>
      <form
        ref={setBox}
        role="search"
        action={action}
        method="get"
        aria-label={ariaLabel}
        data-slot="site-search"
        className={className}
      >
        <SearchField
          name={name}
          defaultValue={defaultValue}
          aria-label={text.field}
          placeholder={text.placeholder}
        />
      </form>
      {onSearch ? (
        <SearchDialog
          isOpen={open}
          onOpenChange={setOpen}
          onSearch={onSearch}
          action={action}
          name={name}
          initialQuery={initial}
          locale={locale}
          labels={labels}
        />
      ) : null}
    </>
  )
}

export type SearchTriggerProps = Shared & {
  /**
   * The icon alone, its words for screen readers only: `true` always, `'phone'` under 640px (a
   * header that is narrow only on phones).
   */
  compact?: boolean | 'phone'
}

/**
 * A header's search button, with its shortcut shown (⌘K on Apple devices, Ctrl K elsewhere). Before
 * the script runs, and without `onSearch`, it is a link to the search page; with `onSearch` it then
 * opens the search dialog.
 */
export function SearchTrigger({
  action,
  name = 'q',
  onSearch,
  shortcut = true,
  compact = false,
  locale,
  labels,
  className,
}: SearchTriggerProps) {
  const hydrated = useHydrated()
  const [open, setOpen] = useState(false)
  const bound = !!onSearch && shortcut
  useSearchShortcut(() => setOpen(true), bound)
  // The link becomes a button once the page's script runs. A visitor who tabbed to it while the
  // page loaded keeps their place: React detaches the link's ref before it removes the link.
  const hadFocus = useRef(false)
  const linkRef = (node: HTMLAnchorElement | null) => {
    if (!node) return
    return () => {
      hadFocus.current = document.activeElement === node
    }
  }
  const buttonRef = (node: HTMLButtonElement | null) => {
    if (!node || !hadFocus.current) return
    hadFocus.current = false
    node.focus({ preventScroll: true })
  }
  const words = labels?.search ?? SEARCH_LABELS.search
  const look = cn(
    'inline-flex h-10 min-w-0 cursor-pointer items-center gap-2 rounded-control border border-line-strong bg-surface text-body text-muted transition-colors hover:border-ink/60 hover:text-ink pointer-coarse:h-11',
    compact === true
      ? 'w-10 justify-center pointer-coarse:w-11'
      : compact === 'phone'
        ? 'px-3 max-sm:w-10 max-sm:justify-center max-sm:px-0 max-sm:pointer-coarse:w-11'
        : 'px-3',
    focusRing,
    className,
  )
  const inside = (
    <>
      <SearchIcon className="size-4 shrink-0" />
      <span
        className={
          compact === true ? 'sr-only' : cn('min-w-0 truncate', compact === 'phone' && 'max-sm:sr-only')
        }
      >
        {words}
      </span>
      {compact !== true && bound && hydrated ? (
        <span aria-hidden="true" className="ml-2 hidden shrink-0 gap-1 sm:inline-flex">
          <Kbd>{isApple() ? '⌘' : 'Ctrl'}</Kbd>
          <Kbd>K</Kbd>
        </span>
      ) : null}
    </>
  )
  if (!onSearch || !hydrated)
    return (
      <a ref={linkRef} href={safeHref(action)} data-slot="search-trigger" className={look}>
        {inside}
      </a>
    )
  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        data-slot="search-trigger"
        onClick={() => setOpen(true)}
        aria-keyshortcuts={bound ? (isApple() ? 'Meta+K' : 'Control+K') : undefined}
        className={look}
      >
        {inside}
      </button>
      <SearchDialog
        isOpen={open}
        onOpenChange={setOpen}
        onSearch={onSearch}
        action={action}
        name={name}
        locale={locale}
        labels={labels}
      />
    </>
  )
}
