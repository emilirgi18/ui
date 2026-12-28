'use client'
import { useEffect, useRef, type KeyboardEvent } from 'react'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { CheckIcon, ChevronDownIcon, GlobeIcon } from '../lib/icons.js'
import { safeHref } from '../lib/safe-href.js'

export type Language = {
  /** In its own language, with a region where it matters: "Eesti", "English (UK)". */
  label: string
  /** BCP 47: `et`, `en-GB`. */
  lang: string
  /** This page in that language. */
  href: string
  current?: boolean
}

export type LanguageSwitchProps = {
  /** The site's languages: each a name in its own language, a link and a code; one marked current. */
  languages: Language[]
  /** `menu`: a button that opens the links (a header). `list`: the links in a row (a footer, a phone menu). */
  variant?: 'menu' | 'list'
  /** The menu's name, for another language. */
  labels?: { language?: string }
  /** Classes for its root, merged with its own. */
  className?: string
}

const link = cn(
  'inline-flex min-h-11 items-center rounded-control text-small text-muted underline-offset-4 hover:text-ink hover:underline aria-[current=page]:font-medium aria-[current=page]:text-ink',
  focusRing,
)

/**
 * Links to this page in the site's other languages, each named in its own language. A `menu` is a
 * native disclosure, so it opens before the page's script runs; once it runs, Escape and a press
 * outside close it. The package detects nothing and redirects nowhere.
 */
export function LanguageSwitch({ languages, variant = 'menu', labels, className }: LanguageSwitchProps) {
  const name = labels?.language ?? 'Language'
  const current = languages.find((l) => l.current)
  const box = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    if (variant !== 'menu') return
    const onPress = (event: PointerEvent) => {
      const el = box.current
      if (el?.open && !el.contains(event.target as Node)) el.open = false
    }
    document.addEventListener('pointerdown', onPress)
    return () => document.removeEventListener('pointerdown', onPress)
  }, [variant])

  const onKey = (event: KeyboardEvent<HTMLDetailsElement>) => {
    const el = box.current
    if (event.key !== 'Escape' || !el?.open) return
    // the menu closes, not whatever holds it (a header's sheet)
    event.stopPropagation()
    el.open = false
    el.querySelector('summary')?.focus()
  }

  if (variant === 'list')
    return (
      <ul
        aria-label={name}
        data-slot="language-switch"
        data-variant="list"
        className={cn('flex flex-wrap items-center gap-x-5', className)}
      >
        {languages.map((l) => (
          <li key={l.lang}>
            <a
              href={safeHref(l.href)}
              hrefLang={l.lang}
              lang={l.lang}
              aria-current={l.current ? 'page' : undefined}
              className={link}
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    )

  return (
    <details
      ref={box}
      onKeyDown={onKey}
      data-slot="language-switch"
      data-variant="menu"
      className={cn('group/lang sm:relative', className)}
    >
      <summary
        className={cn(
          'flex min-h-11 min-w-11 cursor-pointer list-none items-center justify-center gap-2 rounded-control px-2.5 text-small font-medium text-ink hover:bg-surface-2 [&::-webkit-details-marker]:hidden',
          focusRing,
        )}
      >
        <GlobeIcon className="size-4 shrink-0" />
        <span className="sr-only">{name}</span>
        {current ? (
          <span lang={current.lang} className="max-sm:sr-only">
            {current.label}
          </span>
        ) : null}
        <ChevronDownIcon className="size-3.5 shrink-0 transition-transform group-open/lang:rotate-180 max-sm:hidden" />
      </summary>
      <ul
        className={cn(
          'z-50 mt-2 flex flex-col rounded-box border border-line bg-surface p-1 shadow-overlay',
          // a phone: across the screen under the button, 1rem from each side; wider: under it, on the right
          'max-sm:fixed max-sm:inset-x-4 sm:absolute sm:top-full sm:right-0 sm:min-w-52',
        )}
      >
        {languages.map((l) => (
          <li key={l.lang}>
            <a
              href={safeHref(l.href)}
              hrefLang={l.lang}
              lang={l.lang}
              aria-current={l.current ? 'page' : undefined}
              className={cn(
                'flex min-h-11 items-center justify-between gap-4 rounded-control px-3 text-body text-ink hover:bg-surface-2 aria-[current=page]:font-medium',
                focusRing,
              )}
            >
              {l.label}
              {l.current ? <CheckIcon className="size-4 shrink-0" /> : null}
            </a>
          </li>
        ))}
      </ul>
    </details>
  )
}
