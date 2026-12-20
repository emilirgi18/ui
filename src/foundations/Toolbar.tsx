'use client'
import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from 'react'
import {
  Group as RACGroup,
  Separator as RACSeparator,
  Toolbar as RACToolbar,
  type GroupProps,
  type SeparatorProps,
  type ToolbarProps as RACToolbarProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass } from '../lib/compose.js'
import type { ToolbarActionProps } from './ToolbarAction.js'

export type ToolbarProps = RACToolbarProps & {
  /**
   * `wrap` (default): controls wider than the toolbar wrap onto a second line. `menu`: the row never
   * wraps; `ToolbarAction`s that don't fit leave from the end (never a `keep` one) into a More menu.
   */
  overflow?: 'wrap' | 'menu'
  /** The More button's name. */
  moreLabel?: string
}

/** The toolbar's direction, so a separator can run across it. React Aria's toolbar does not pass it on. */
const ToolbarOrientation = createContext<'horizontal' | 'vertical'>('horizontal')

/**
 * A row of controls that the arrow keys move through (React Aria's toolbar). Name it with
 * `aria-label`. Wider than its box, it wraps onto a second line.
 */
export function Toolbar({
  className,
  orientation = 'horizontal',
  overflow = 'wrap',
  moreLabel = 'More',
  children,
  ...props
}: ToolbarProps) {
  if (overflow === 'menu' && orientation === 'horizontal' && typeof children !== 'function')
    return (
      <OverflowToolbar className={className} moreLabel={moreLabel} {...props}>
        {children}
      </OverflowToolbar>
    )
  return (
    <ToolbarOrientation.Provider value={orientation}>
      <RACToolbar
        data-slot="toolbar"
        orientation={orientation}
        {...props}
        className={composeClass(
          className,
          'flex flex-wrap items-center gap-1 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
        )}
      >
        {children}
      </RACToolbar>
    </ToolbarOrientation.Provider>
  )
}

/** Controls that belong together inside a Toolbar, named with `aria-label`. */
export function ToolbarGroup({ className, ...props }: GroupProps) {
  return (
    <RACGroup
      data-slot="toolbar-group"
      role="group"
      {...props}
      className={composeClass(className, 'flex items-center gap-1 [[data-orientation=vertical]_&]:flex-col')}
    />
  )
}

/** A 1px line between groups; it runs across the toolbar's direction. */
export function ToolbarSeparator({ className, ...props }: Omit<SeparatorProps, 'orientation'>) {
  const orientation = useContext(ToolbarOrientation) === 'vertical' ? 'horizontal' : 'vertical'
  const item = useContext(OverflowItem)
  return (
    <RACSeparator
      data-slot="toolbar-separator"
      data-orientation={orientation}
      data-toolbar-item={item?.key}
      hidden={item?.hidden || undefined}
      orientation={orientation}
      {...props}
      className={cn(
        'shrink-0 border-0 bg-line',
        orientation === 'vertical' ? 'mx-1 w-px self-stretch' : 'my-1 h-px w-full',
        className,
      )}
    />
  )
}

/** Each child's key in the row and whether it is in the More menu now. */
export const OverflowItem = createContext<{ key: string; hidden: boolean } | null>(null)

export type ToolbarEntry =
  | { kind: 'action'; key: string; props: ToolbarActionProps }
  | { kind: 'separator'; key: string }
  | { kind: 'other'; key: string }
type Entry = ToolbarEntry

/**
 * What `ToolbarAction`'s function carries: the More menu. Toolbar finds the menu through its actions,
 * so a toolbar without them never loads the menu's code (ADR-018).
 */
export type MoreMenuCarrier = { moreMenu: ComponentType<{ label: string; entries: ToolbarEntry[] }> }

function carrierOf(child: ReactNode): MoreMenuCarrier | null {
  return isValidElement(child) && typeof child.type === 'function' && 'moreMenu' in child.type
    ? (child.type as unknown as MoreMenuCarrier)
    : null
}

function entriesOf(children: ReactNode): Entry[] {
  return Children.toArray(children).map((child, index): Entry => {
    if (carrierOf(child)) {
      const props = (child as ReactElement<ToolbarActionProps>).props
      return { kind: 'action', key: props.id, props }
    }
    if (isValidElement(child) && child.type === ToolbarSeparator)
      return { kind: 'separator', key: `separator-${index}` }
    return { kind: 'other', key: `item-${index}` }
  })
}

/** Separators at an edge or beside another separator have nothing to separate. */
function withoutLoneSeparators(entries: Entry[]): Entry[] {
  const out: Entry[] = []
  for (const entry of entries) {
    if (entry.kind === 'separator' && (out.length === 0 || out[out.length - 1]?.kind === 'separator'))
      continue
    out.push(entry)
  }
  while (out[out.length - 1]?.kind === 'separator') out.pop()
  return out
}

/** The More button's width with its gap, kept free while anything is hidden (44px on touch). */
const MORE = 48

function OverflowToolbar({
  className,
  moreLabel,
  children,
  ...props
}: Omit<ToolbarProps, 'overflow' | 'orientation' | 'children'> & { moreLabel: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const widths = useRef(new Map<string, number>())
  const entries = entriesOf(children)
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  const [measured, setMeasured] = useState(false)
  const signature = entries.map((e) => e.key).join('|')

  const measure = useCallback(() => {
    const root = ref.current
    if (!root) return
    for (const el of root.querySelectorAll<HTMLElement>('[data-toolbar-item]')) {
      const key = el.dataset.toolbarItem
      const width = el.getBoundingClientRect().width
      if (key && width > 0) widths.current.set(key, width)
    }
    const style = getComputedStyle(root)
    const gap = parseFloat(style.columnGap) || 0
    const room =
      root.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0)
    const all = entriesOf(children)
    const width = (list: Entry[]) =>
      list.reduce((sum, e) => sum + (widths.current.get(e.key) ?? 0), 0) + gap * Math.max(0, list.length - 1)
    let shown = withoutLoneSeparators(all)
    if (width(shown) > room) {
      const keep = [...all]
      for (let i = keep.length - 1; i >= 0 && width(withoutLoneSeparators(keep)) > room - MORE; i--) {
        const entry = keep[i]
        if (entry?.kind === 'action' && !entry.props.keep) keep.splice(i, 1)
      }
      shown = withoutLoneSeparators(keep)
    }
    const visible = new Set(shown.map((e) => e.key))
    const next = new Set(all.filter((e) => !visible.has(e.key)).map((e) => e.key))
    setHidden((prev) => (prev.size === next.size && [...prev].every((k) => next.has(k)) ? prev : next))
    setMeasured(true)
    // the children are read through `signature`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature])

  // before paint, so the row never shows more than fits
  useLayoutEffect(() => {
    measure()
    const root = ref.current
    if (!root || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => measure())
    observer.observe(root)
    return () => observer.disconnect()
  }, [measure])

  const inMenu = entries.filter((e) => hidden.has(e.key))
  const nodes = Children.toArray(children)
  const MoreMenu = nodes.map(carrierOf).find((c) => c !== null)?.moreMenu
  return (
    <ToolbarOrientation.Provider value="horizontal">
      <RACToolbar
        ref={ref}
        data-slot="toolbar"
        data-overflow="menu"
        data-measured={measured || undefined}
        orientation="horizontal"
        {...props}
        className={composeClass(
          className,
          // one row; clipped until measured so its height never jumps
          'flex min-w-0 flex-nowrap items-center gap-1 [&:not([data-measured])]:overflow-hidden',
        )}
      >
        {entries.map((entry, index) => (
          <OverflowItem.Provider key={entry.key} value={{ key: entry.key, hidden: hidden.has(entry.key) }}>
            {nodes[index]}
          </OverflowItem.Provider>
        ))}
        {MoreMenu && inMenu.some((e) => e.kind === 'action') ? (
          <MoreMenu label={moreLabel} entries={inMenu} />
        ) : null}
      </RACToolbar>
    </ToolbarOrientation.Provider>
  )
}
