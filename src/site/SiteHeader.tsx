'use client'
import { useCallback, useEffect, useId, useState, type ReactNode } from 'react'
import { Link as RACLink } from 'react-aria-components'
import { ButtonLink, IconButton } from '../foundations/Button.js'
import { Col, Grid, type Cols } from '../foundations/Grid.js'
import { SkipLink } from '../foundations/SkipLink.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { MenuIcon } from '../lib/icons.js'
import { NavMenu, NavMenuGroup } from '../navigation/NavMenu.js'
import type { FooterColumn } from './SiteFooter.js'

/** A link shown as a card in a menu panel: an icon, a title and one line. */
export type NavMenuCard = {
  title: ReactNode
  /** One line under the title: what is there. */
  description?: ReactNode
  href: string
  /** A small mark: an IconTile or an icon. */
  icon?: ReactNode
  external?: boolean
}

export type NavItemMenu = {
  /** Link columns in the panel (none, one or more). */
  columns: readonly FooterColumn[]
  /**
   * Links as cards, on the right half of the panel beside the columns (or across it without columns).
   * Two to four. In the phone sheet they are rows with their line under the title.
   */
  cards?: readonly NavMenuCard[]
  /** A picture card on the right of the panel (a MediaCard or anything else). Not shown in the sheet, nor with `cards`. */
  feature?: ReactNode
}

export type NavItem = {
  label: ReactNode
  href: string
  current?: boolean
  /** Makes the word open a full-width panel of links under the header. */
  menu?: NavItemMenu
  /** The panel toggle's name; defaults to "More in {label}" for a string label. */
  menuLabel?: string
}

export type SiteHeaderProps = {
  /** The name and mark on the left; links home. */
  brand: { name: ReactNode; mark?: ReactNode; href?: string }
  /** The main links, in order; one may hold a menu of links. */
  items: readonly NavItem[]
  /** The one main action on the right. */
  action?: { label: ReactNode; href: string; external?: boolean }
  /**
   * Drawn in the bar after the action: a CartLink, a small icon link. It stays in the bar under 1024px,
   * beside the menu button, never inside the menu.
   */
  end?: ReactNode
  /**
   * Drawn at the end of the menu under 1024px, never in the bar: a LanguageSwitch `list`, so the
   * bar keeps room for its menu button with large text.
   */
  menuEnd?: ReactNode
  /** `centre`: the words in the middle of the bar. `split`: the words right after the brand. */
  variant?: 'centre' | 'split'
  /**
   * See-through over a PhotoHero's photo from 1024px, with white words on a dark fade; solid once the
   * hero has scrolled away and whenever a menu is open (CSS, site.css). Solid where the browser has no
   * scroll-driven animations, on a page without a PhotoHero, and under 1024px.
   */
  over?: boolean
  /** Where the skip link goes: the id of the page's `<main>`. */
  skipTo?: string
  /** Its words, for another language: the skip link, the nav's name and the menu button. */
  labels?: { skip?: string; nav?: string; menu?: string }
  /** Classes for the `<header>`, merged with its own. */
  className?: string
}

/** Hover opens a panel only on a wide screen with a mouse. */
const HOVER_WIDE = '(hover: hover) and (pointer: fine) and (min-width: 1024px)'

const linkLook = cn(
  'text-[15px] font-medium whitespace-nowrap text-ink outline-none',
  'lg:relative lg:rounded-[2px] lg:py-2',
  'lg:after:absolute lg:after:inset-x-0 lg:after:bottom-1 lg:after:h-px lg:after:origin-right lg:after:scale-x-0 lg:after:bg-current',
  'lg:hovered:after:origin-left lg:hovered:after:scale-x-100 lg:aria-[current=page]:after:scale-x-100',
  'max-lg:text-lead',
  focusRing,
)
/** A row of the sheet under 1024px. */
const sheetRow =
  'max-lg:flex max-lg:h-14 max-lg:shrink-0 max-lg:items-center max-lg:border-b max-lg:border-line'

/**
 * The fixed header (needs site.css): the brand on the left edge, the words in the centre (or right
 * after the brand), the main action on the right edge, one hairline under it. A word with a `menu`
 * opens a flat, full-width panel of links. Under 1024px a menu button opens a full-screen sheet (56px
 * rows), where a word's panel opens in place; under 640 the action moves into it. The skip link is
 * the first stop for the Tab key.
 */
export function SiteHeader({
  brand,
  items,
  action,
  end,
  menuEnd,
  variant = 'centre',
  over = false,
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

  const hasMenus = items.some((item) => item.menu)
  const words = items.map((item) =>
    item.menu ? (
      <NavMenu
        key={item.href}
        id={item.href}
        label={item.label}
        href={item.href}
        current={item.current}
        toggleLabel={item.menuLabel}
        openOnHover={HOVER_WIDE}
        triggerClassName={cn(sheetRow, 'max-lg:justify-between')}
        linkClassName={cn(linkLook, 'max-lg:flex max-lg:h-full max-lg:flex-1 max-lg:items-center')}
        panelClassName={cn(
          'lg:absolute lg:inset-x-0 lg:top-full lg:border-b lg:border-line lg:bg-bg',
          'max-lg:border-b max-lg:border-line max-lg:pb-3',
        )}
      >
        <MenuPanel menu={item.menu} onNavigate={close} />
      </NavMenu>
    ) : (
      <RACLink
        key={item.href}
        href={item.href}
        onPress={close}
        data-slot="nav-link"
        aria-current={item.current ? 'page' : undefined}
        className={cn(linkLook, sheetRow)}
      >
        {item.label}
      </RACLink>
    ),
  )

  return (
    <header
      data-slot="site-header"
      data-variant={variant}
      data-over={over || undefined}
      data-open={open || undefined}
      className={cn(
        'fixed inset-x-0 top-(--announce,0px) z-40 h-(--nav,72px) border-b border-line bg-bg',
        className,
      )}
    >
      <SkipLink href={skipTo} className="absolute top-1/2 left-(--gut) z-20 -translate-y-1/2">
        {skip}
      </SkipLink>
      <div
        className={cn(
          'wrap flex h-full items-center justify-between gap-6',
          variant === 'centre' && 'lg:grid lg:grid-cols-[1fr_auto_1fr]',
        )}
      >
        <RACLink
          href={brand.href ?? '/'}
          className={cn(
            'flex min-h-11 min-w-0 items-center gap-3 justify-self-start rounded-[4px] font-display text-[20px] leading-[1.1] tracking-display text-ink',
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
            'lg:flex lg:items-center lg:gap-8',
            variant === 'split' && 'lg:mr-auto lg:ml-4',
            'max-lg:fixed max-lg:inset-x-0 max-lg:top-[calc(var(--nav,72px)+var(--announce,0px))] max-lg:bottom-0 max-lg:flex-col max-lg:overflow-y-auto max-lg:bg-bg max-lg:px-(--gut) max-lg:pt-4 max-lg:pb-8',
            open ? 'max-lg:flex' : 'max-lg:hidden',
          )}
        >
          {hasMenus ? <NavMenuGroup>{words}</NavMenuGroup> : words}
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
          {menuEnd ? (
            <div data-slot="menu-end" className="mt-6 shrink-0 lg:hidden">
              {menuEnd}
            </div>
          ) : null}
        </nav>

        <div className="flex items-center gap-3 justify-self-end">
          {action ? (
            <ButtonLink href={action.href} external={action.external} arrow className="max-sm:hidden">
              {action.label}
            </ButtonLink>
          ) : null}
          {end}
          <IconButton
            id={toggleId}
            label={menu}
            variant="secondary"
            className="lg:hidden"
            aria-expanded={open}
            aria-controls={sheetId}
            onPress={() => setOpen((v) => !v)}
          >
            <MenuIcon open={open} />
          </IconButton>
        </div>
      </div>
    </header>
  )
}

const panelLink =
  'inline-flex min-h-11 items-center rounded-[4px] text-body text-muted hover:text-ink focus-visible:text-ink max-lg:min-h-12'

/** The panel: link columns on the twelve columns and a picture card on the right (wide screens). */
function MenuPanel({ menu, onNavigate }: { menu: NavItemMenu; onNavigate: () => void }) {
  const cards = menu.cards ?? []
  const feature = cards.length ? null : menu.feature
  const n = Math.max(1, menu.columns.length)
  const span = (
    cards.length ? Math.max(2, Math.floor(6 / n)) : feature ? Math.max(2, Math.floor(8 / n)) : 3
  ) as Cols
  return (
    <div className="lg:mx-auto lg:w-[min(100%_-_2*var(--gut),var(--container))] lg:py-10">
      <Grid className="gap-y-6">
        {menu.columns.map((col, i) => (
          <Col key={i} span={{ base: 12, lg: span }} className="flex flex-col gap-2 max-lg:pt-3">
            <p className="text-label font-medium text-muted">{col.title}</p>
            <ul className="flex flex-col">
              {col.links.map((l) => (
                <li key={l.href}>
                  <RACLink
                    href={l.href}
                    onPress={onNavigate}
                    data-slot="nav-menu-link"
                    className={cn(panelLink, focusRing)}
                    {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    {l.icon}
                    {l.label}
                  </RACLink>
                </li>
              ))}
            </ul>
          </Col>
        ))}
        {cards.length ? (
          <Col
            span={{ base: 12, lg: menu.columns.length ? 6 : 12 }}
            start={menu.columns.length ? { lg: 7 } : undefined}
          >
            <ul
              className={cn(
                'grid gap-2 lg:grid-cols-2',
                !menu.columns.length && 'lg:grid-cols-4',
                'max-lg:flex max-lg:flex-col max-lg:gap-0 max-lg:pt-3',
              )}
            >
              {cards.map((c) => (
                <li key={c.href}>
                  <MenuCard card={c} onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          </Col>
        ) : null}
        {feature ? (
          <Col span={{ base: 12, lg: 4 }} start={{ lg: 9 }} className="max-lg:hidden">
            {feature}
          </Col>
        ) : null}
      </Grid>
    </div>
  )
}

/** A card link: named by its title, described by its line. */
function MenuCard({ card, onNavigate }: { card: NavMenuCard; onNavigate: () => void }) {
  const id = useId()
  return (
    <RACLink
      href={card.href}
      onPress={onNavigate}
      data-slot="nav-menu-card"
      aria-labelledby={`${id}-title`}
      aria-describedby={card.description ? `${id}-line` : undefined}
      className={cn(
        'flex h-full gap-4 rounded-box lg:p-4 lg:hovered:bg-surface-2',
        'max-lg:min-h-14 max-lg:items-start max-lg:py-3',
        focusRing,
      )}
      {...(card.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {card.icon ? <span className="shrink-0">{card.icon}</span> : null}
      <span className="flex min-w-0 flex-col gap-1">
        <span id={`${id}-title`} className="text-body font-medium text-ink">
          {card.title}
        </span>
        {card.description ? (
          <span id={`${id}-line`} className="text-small text-muted">
            {card.description}
          </span>
        ) : null}
      </span>
    </RACLink>
  )
}
