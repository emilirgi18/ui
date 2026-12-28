'use client'
import {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import {
  Button as RACButton,
  Link as RACLink,
  NavigationTree,
  NavigationTreeHeader,
  NavigationTreeItem,
  NavigationTreeItemContent,
  NavigationTreeSection,
  type Key,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { safeHref } from '../lib/safe-href.js'
import { focusRing } from '../lib/compose.js'
import { ChevronRightIcon } from '../lib/icons.js'
import { AnchoredTooltip } from '../overlays/Tooltip.js'
import { AppShellContext, AppSidebarContext } from './AppShell.js'

export type SideNavItem = {
  id: string
  label: ReactNode
  /** The plain text of the label, for typeahead; required when `label` is not a string. */
  textValue?: string
  /** A link. Leave it out on a group. */
  href?: string
  /** A small glyph before the label (decorative). */
  icon?: ReactNode
  /** A count or status after the label. */
  badge?: ReactNode
  /** The links in a group, which opens and closes. */
  children?: readonly SideNavItem[]
}

export type SideNavSection = {
  id: string
  /** A quiet heading above the section's items. */
  title?: ReactNode
  items: readonly SideNavItem[]
}

export type SideNavProps = {
  /** Items in one list, or `sections` with headings. */
  items?: readonly SideNavItem[]
  /** Items in sections, each with a quiet heading; in place of `items`. */
  sections?: readonly SideNavSection[]
  /** The current page's href: marked with `aria-current="page"`; the groups above it start open. */
  currentHref?: string
  /** The landmark's and the tree's name. */
  label?: string
  /** Called with the href when a link is pressed (AppShell's drawer closes on its own). */
  onNavigate?: (href: string) => void
  /** Above the items: a workspace switcher, the product's name. */
  header?: ReactNode
  /** Takes the header's place in the icon strip; without it the header is hidden there. */
  headerCompact?: ReactNode
  /** Below the items, at the foot of the menu: the account, help. */
  footer?: ReactNode
  /** Takes the footer's place in the icon strip; without it the footer is hidden there. */
  footerCompact?: ReactNode
  /** Classes for its root, merged with its own. */
  className?: string
}

const NONE: ReadonlySet<Key> = new Set()
const HOVER_DELAY = 300

/** The ids of the groups above the item whose href is `href`. */
function ancestorsOf(
  items: readonly SideNavItem[],
  href: string | undefined,
  trail: string[] = [],
): string[] {
  if (!href) return []
  for (const item of items) {
    if (item.href === href) return trail
    if (item.children) {
      const found = ancestorsOf(item.children, href, [...trail, item.id])
      if (found.length > trail.length || item.children.some((c) => c.href === href)) return found
    }
  }
  return []
}

const textOf = (item: SideNavItem) =>
  item.textValue ?? (typeof item.label === 'string' ? item.label : item.id)

/** A slot shown in the full menu, or its compact form in the strip (hidden there without one). */
function Slot({
  slot,
  full,
  compact,
  className,
}: {
  slot: string
  full?: ReactNode
  compact?: ReactNode
  className: string
}) {
  if (!full && !compact) return null
  return (
    <div data-slot={slot} className={cn(className, !compact && 'nav-strip:hidden')}>
      {full ? <div className="nav-strip:hidden">{full}</div> : null}
      {compact ? <div className="hidden justify-center nav-strip:flex">{compact}</div> : null}
    </div>
  )
}

/**
 * An app's sidebar, on React Aria's NavigationTree: links, groups that open and close, and quiet
 * section headings. Arrow keys move, Right and Left open and close a group, Enter follows a link.
 * In a collapsible AppShell it folds to a strip of icons, with each name in a tooltip.
 */
export function SideNav({
  items,
  sections,
  currentHref,
  label = 'Main',
  onNavigate,
  header,
  headerCompact,
  footer,
  footerCompact,
  className,
}: SideNavProps) {
  const shell = useContext(AppShellContext)
  const sidebar = useContext(AppSidebarContext)
  const strip = !!sidebar?.strip
  const allItems = sections ? sections.flatMap((s) => s.items) : (items ?? [])
  const [expanded, setExpanded] = useState<Set<Key>>(() => new Set(ancestorsOf(allItems, currentHref)))
  // a new current page opens the groups above it (and keeps open what the reader opened)
  const [seenHref, setSeenHref] = useState(currentHref)
  if (seenHref !== currentHref) {
    setSeenHref(currentHref)
    const add = ancestorsOf(allItems, currentHref)
    if (add.some((k) => !expanded.has(k))) setExpanded(new Set([...expanded, ...add]))
  }

  const navigate = (href: string) => {
    onNavigate?.(href)
    shell?.closeNav()
  }
  const renderItems = (list: readonly SideNavItem[], level = 1): ReactNode =>
    list.map((item) => (
      <SideNavTreeItem
        key={item.id}
        item={item}
        level={level}
        onNavigate={navigate}
        renderItems={renderItems}
      />
    ))

  // the strip shows no nested items: a group asks for the full menu, with the group open
  const onExpandedChange = (keys: Set<Key>) => {
    if (strip) {
      setExpanded(new Set([...expanded, ...keys]))
      sidebar?.expand()
    } else setExpanded(keys)
  }

  // one tooltip for the whole strip, pointed at the row under the pointer or the keyboard focus
  const names = new Map(allItems.map((item) => [String(item.id), textOf(item)]))
  const anchor = useRef<Element | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // a hover that started just before the menu went away leaves no timer behind
  useEffect(() => {
    const pending = timer
    return () => clearTimeout(pending.current)
  }, [])
  const pointerDown = useRef(false)
  const [tip, setTip] = useState<{ id: string; name: string } | null>(null)
  const hide = useCallback(() => {
    clearTimeout(timer.current)
    setTip(null)
  }, [])
  const rowOf = (target: EventTarget) => {
    const row = (target as Element).closest?.('[data-slot="side-nav-item"]')
    const id = row?.getAttribute('data-key')
    const name = id ? names.get(id) : undefined
    return row && id && name ? { row, id, name } : null
  }
  const show = (target: EventTarget, now: boolean) => {
    const found = rowOf(target)
    if (!found) return
    if (tip?.id === found.id) return
    clearTimeout(timer.current)
    const open = () => {
      anchor.current = found.row
      setTip({ id: found.id, name: found.name })
    }
    if (now || tip) open()
    else timer.current = setTimeout(open, HOVER_DELAY)
  }
  const tipHandlers = strip
    ? {
        onPointerOver: (e: PointerEvent) => e.pointerType !== 'touch' && show(e.target, false),
        onPointerLeave: hide,
        onPointerDown: () => {
          pointerDown.current = true
          hide()
        },
        onFocus: (e: FocusEvent) => {
          if (pointerDown.current) pointerDown.current = false
          else show(e.target, true)
        },
        onBlur: (e: FocusEvent) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) hide()
        },
        // the tree stops Escape from bubbling; catching it on the way down only hides the tooltip
        onKeyDownCapture: (e: KeyboardEvent) => {
          if (e.key === 'Escape') hide()
        },
      }
    : {}

  return (
    <nav
      data-slot="side-nav"
      aria-label={label}
      className={cn(
        'flex flex-col text-body',
        // fill the column only to put a footer at its foot: without one the box is as before
        (footer || footerCompact) && 'min-h-full',
        className,
      )}
      {...tipHandlers}
    >
      <Slot slot="side-nav-header" full={header} compact={headerCompact} className="mb-4 nav-strip:mb-3" />
      <NavigationTree
        aria-label={label}
        selectedRoute={currentHref ?? null}
        expandedKeys={strip ? NONE : expanded}
        onExpandedChange={onExpandedChange}
        className="flex flex-col gap-0.5 outline-none"
      >
        {sections
          ? sections.map((section) => (
              <NavigationTreeSection
                key={section.id}
                id={section.id}
                className="flex flex-col gap-0.5 not-first:mt-5 nav-strip:not-first:mt-3"
              >
                {section.title ? (
                  <NavigationTreeHeader className="px-3 pb-1 text-label font-medium tracking-wide text-muted uppercase nav-strip:mx-2 nav-strip:mb-2 nav-strip:h-px nav-strip:bg-line nav-strip:p-0">
                    <span className="nav-strip:sr-only">{section.title}</span>
                  </NavigationTreeHeader>
                ) : null}
                {renderItems(section.items)}
              </NavigationTreeSection>
            ))
          : renderItems(allItems)}
      </NavigationTree>
      <Slot slot="side-nav-footer" full={footer} compact={footerCompact} className="mt-auto pt-4" />
      {strip && tip ? (
        <AnchoredTooltip key={tip.id} triggerRef={anchor} isOpen placement="end" offset={12} onClose={hide}>
          {tip.name}
        </AnchoredTooltip>
      ) : null}
    </nav>
  )
}

const rowContent = cn(
  'relative flex min-h-10 w-full items-center gap-3 rounded-control pr-2 text-ink',
  'pl-[calc(12px+(var(--tree-item-level,1)-1)*20px)] pointer-coarse:min-h-11',
  'nav-strip:justify-center nav-strip:gap-0 nav-strip:pr-0 nav-strip:pl-0',
)
// in the strip a parent whose child is the current page is marked as current
const currentBar =
  'before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-action before:opacity-0'
const stripCurrent = 'nav-strip:bg-surface-2 nav-strip:before:opacity-100'

function SideNavTreeItem({
  item,
  level,
  onNavigate,
  renderItems,
}: {
  item: SideNavItem
  level: number
  onNavigate: (href: string) => void
  renderItems: (list: readonly SideNavItem[], level?: number) => ReactNode
}) {
  const href = safeHref(item.href)
  const textValue = textOf(item)
  // in the strip a badge is a dot on the glyph; its words stay in the row's name
  const dot = item.badge ? (
    <span className="absolute -top-0.5 -right-0.5 hidden size-2 rounded-full bg-action nav-strip:block" />
  ) : null
  const inner = (
    <>
      {item.icon ? (
        <span
          aria-hidden="true"
          className="relative grid size-5 shrink-0 place-items-center text-muted [&_svg]:size-4.5"
        >
          {item.icon}
          {dot}
        </span>
      ) : level === 1 ? (
        <span
          aria-hidden="true"
          className="relative hidden size-7 shrink-0 place-items-center rounded-control bg-surface-2 text-small font-medium text-muted nav-strip:grid"
        >
          {textValue.charAt(0).toUpperCase()}
          {dot}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 truncate nav-strip:sr-only">{item.label}</span>
      {/* a space, so the name reads "Orders 3", not "Orders3" (flex layout ignores it) */}
      {item.badge ? ' ' : null}
      {item.badge ? <span className="shrink-0 nav-strip:sr-only">{item.badge}</span> : null}
    </>
  )
  return (
    <NavigationTreeItem
      id={item.id}
      href={href}
      textValue={textValue}
      data-slot="side-nav-item"
      className={cn(
        'rounded-control outline-none',
        level > 1 && 'nav-strip:hidden',
        !href && focusRing,
        !href && 'focus-ring:-outline-offset-2',
      )}
    >
      <NavigationTreeItemContent>
        {({ isExpanded, isCurrentAncestor }) =>
          href ? (
            <RACLink
              data-slot="side-nav-link"
              onPress={() => onNavigate(href)}
              className={cn(
                rowContent,
                'cursor-pointer hovered:bg-surface-2',
                'aria-[current=page]:bg-surface-2 aria-[current=page]:font-medium',
                currentBar,
                'aria-[current=page]:before:opacity-100',
                isCurrentAncestor && stripCurrent,
                focusRing,
                'focus-ring:-outline-offset-2',
              )}
            >
              {inner}
            </RACLink>
          ) : (
            <div
              className={cn(
                rowContent,
                'cursor-pointer hover:bg-surface-2',
                currentBar,
                isCurrentAncestor && cn('font-medium', stripCurrent),
              )}
            >
              {inner}
              <RACButton
                slot="chevron"
                data-slot="side-nav-chevron"
                className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-control text-muted outline-none pointer-coarse:size-11 nav-strip:hidden"
              >
                <ChevronRightIcon className={cn('size-4', isExpanded && 'rotate-90')} />
              </RACButton>
            </div>
          )
        }
      </NavigationTreeItemContent>
      {item.children ? renderItems(item.children, level + 1) : null}
    </NavigationTreeItem>
  )
}
