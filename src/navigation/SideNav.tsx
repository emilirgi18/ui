'use client'
import { useContext, useState, type ReactNode } from 'react'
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
import { AppShellContext } from './AppShell.js'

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
  sections?: readonly SideNavSection[]
  /** The current page's href: marked with `aria-current="page"`; the groups above it start open. */
  currentHref?: string
  /** The landmark's and the tree's name. */
  label?: string
  /** Called with the href when a link is pressed (AppShell's drawer closes on its own). */
  onNavigate?: (href: string) => void
  className?: string
}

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

/**
 * An app's sidebar, on React Aria's NavigationTree: links, groups that open and close, and quiet
 * section headings. Arrow keys move, Right and Left open and close a group, Enter follows a link.
 */
export function SideNav({
  items,
  sections,
  currentHref,
  label = 'Main',
  onNavigate,
  className,
}: SideNavProps) {
  const shell = useContext(AppShellContext)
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
  const renderItems = (list: readonly SideNavItem[]) =>
    list.map((item) => (
      <SideNavTreeItem key={item.id} item={item} onNavigate={navigate} renderItems={renderItems} />
    ))

  return (
    <nav data-slot="side-nav" aria-label={label} className={cn('text-body', className)}>
      <NavigationTree
        aria-label={label}
        selectedRoute={currentHref ?? null}
        expandedKeys={expanded}
        onExpandedChange={setExpanded}
        className="flex flex-col gap-0.5 outline-none"
      >
        {sections
          ? sections.map((section) => (
              <NavigationTreeSection
                key={section.id}
                id={section.id}
                className="flex flex-col gap-0.5 not-first:mt-5"
              >
                {section.title ? (
                  <NavigationTreeHeader className="px-3 pb-1 text-label font-medium tracking-wide text-muted uppercase">
                    {section.title}
                  </NavigationTreeHeader>
                ) : null}
                {renderItems(section.items)}
              </NavigationTreeSection>
            ))
          : renderItems(allItems)}
      </NavigationTree>
    </nav>
  )
}

const rowContent = cn(
  'relative flex min-h-10 w-full items-center gap-3 rounded-control pr-2 text-ink',
  'pl-[calc(12px+(var(--tree-item-level,1)-1)*20px)] pointer-coarse:min-h-11',
)

function SideNavTreeItem({
  item,
  onNavigate,
  renderItems,
}: {
  item: SideNavItem
  onNavigate: (href: string) => void
  renderItems: (list: readonly SideNavItem[]) => ReactNode
}) {
  const href = safeHref(item.href)
  const textValue = item.textValue ?? (typeof item.label === 'string' ? item.label : item.id)
  const inner = (
    <>
      {item.icon ? (
        <span
          aria-hidden="true"
          className="grid size-5 shrink-0 place-items-center text-muted [&_svg]:size-4.5"
        >
          {item.icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
      {item.badge ? <span className="shrink-0">{item.badge}</span> : null}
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
                'before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-action before:opacity-0 aria-[current=page]:before:opacity-100',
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
                isCurrentAncestor && 'font-medium',
              )}
            >
              {inner}
              <RACButton
                slot="chevron"
                data-slot="side-nav-chevron"
                className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-control text-muted outline-none"
              >
                <ChevronRightIcon className={cn('size-4', isExpanded && 'rotate-90')} />
              </RACButton>
            </div>
          )
        }
      </NavigationTreeItemContent>
      {item.children ? renderItems(item.children) : null}
    </NavigationTreeItem>
  )
}
