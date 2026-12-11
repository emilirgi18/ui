'use client'
import { useCallback, useEffect, useId, useState, type ReactNode } from 'react'
import { Link as RACLink } from 'react-aria-components'
import { ButtonLink, IconButton } from '../foundations/Button.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'

export type NavItem = { label: ReactNode; href: string; current?: boolean }

export type SiteHeaderProps = {
  /** The name and mark on the left; links home. */
  brand: { name: ReactNode; mark?: ReactNode; href?: string }
  items: readonly NavItem[]
  /** The one main action on the right. */
  action?: { label: ReactNode; href: string; external?: boolean }
  /** Where the skip link goes: the id of the page's `<main>`. */
  skipTo?: string
  labels?: { skip?: string; nav?: string; menu?: string }
  className?: string
}

/**
 * The fixed header (needs site.css): the brand on the left edge, the words centred, the main action on
 * the right edge, one hairline under it. Under 1024px a menu button opens a full-screen sheet (56px
 * rows); under 640 the action moves into it. The skip link is the first stop for the Tab key.
 */
export function SiteHeader({
  brand,
  items,
  action,
  skipTo = '#main',
  labels = {},
  className,
}: SiteHeaderProps) {
  const { skip = 'Skip to content', nav = 'Main', menu = 'Menu' } = labels
  const [open, setOpen] = useState(false)
  const sheetId = useId()
  const toggleId = useId()
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      close()
      document.getElementById(toggleId)?.focus()
    }
    const onWide = () => {
      if (window.innerWidth >= 1024) close()
    }
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onWide)
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onWide)
      root.style.overflow = before
    }
  }, [open, close, toggleId])

  return (
    <header
      data-slot="site-header"
      data-open={open || undefined}
      className={cn('fixed inset-x-0 top-0 z-40 h-(--nav,72px) border-b border-line bg-bg', className)}
    >
      <div className="wrap relative flex h-full items-center justify-between gap-6">
        <a
          href={skipTo}
          className={cn(
            'absolute top-1/2 left-(--gut) z-20 -translate-y-1/2 rounded-control bg-action px-4 py-2 font-medium text-action-ink',
            'opacity-0 focus-visible:opacity-100 [&:not(:focus-visible)]:pointer-events-none',
          )}
        >
          {skip}
        </a>
        <RACLink
          href={brand.href ?? '/'}
          className={cn(
            'flex min-h-11 items-center gap-3 rounded-[4px] font-display text-[20px] leading-none tracking-display text-ink',
            focusRing,
          )}
        >
          {brand.mark}
          {brand.name}
        </RACLink>

        <nav
          id={sheetId}
          aria-label={nav}
          className={cn(
            'lg:absolute lg:left-1/2 lg:flex lg:-translate-x-1/2 lg:items-center lg:gap-8',
            'max-lg:fixed max-lg:inset-x-0 max-lg:top-(--nav,72px) max-lg:bottom-0 max-lg:flex-col max-lg:overflow-y-auto max-lg:bg-bg max-lg:px-(--gut) max-lg:pt-4 max-lg:pb-8',
            open ? 'max-lg:flex' : 'max-lg:hidden',
          )}
        >
          {items.map((item) => (
            <RACLink
              key={item.href}
              href={item.href}
              onPress={close}
              data-slot="nav-link"
              aria-current={item.current ? 'page' : undefined}
              className={cn(
                'text-[15px] font-medium whitespace-nowrap text-ink outline-none',
                'lg:relative lg:rounded-[2px] lg:py-2',
                'lg:after:absolute lg:after:inset-x-0 lg:after:bottom-1 lg:after:h-px lg:after:origin-right lg:after:scale-x-0 lg:after:bg-current',
                'lg:hovered:after:origin-left lg:hovered:after:scale-x-100 lg:aria-[current=page]:after:scale-x-100',
                'max-lg:flex max-lg:h-14 max-lg:shrink-0 max-lg:items-center max-lg:border-b max-lg:border-line max-lg:text-lead',
                focusRing,
              )}
            >
              {item.label}
            </RACLink>
          ))}
          {action ? (
            <ButtonLink
              href={action.href}
              external={action.external}
              arrow
              stretch
              className="mt-6 shrink-0 sm:hidden"
              onPress={close}
            >
              {action.label}
            </ButtonLink>
          ) : null}
        </nav>

        <div className="flex items-center gap-3">
          {action ? (
            <ButtonLink href={action.href} external={action.external} arrow className="max-sm:hidden">
              {action.label}
            </ButtonLink>
          ) : null}
          <IconButton
            id={toggleId}
            label={menu}
            variant="secondary"
            className="lg:hidden"
            aria-expanded={open}
            aria-controls={sheetId}
            onPress={() => setOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              {open ? (
                <path
                  d="M4 4l10 10M14 4L4 14"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              ) : (
                <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              )}
            </svg>
          </IconButton>
        </div>
      </div>
    </header>
  )
}
