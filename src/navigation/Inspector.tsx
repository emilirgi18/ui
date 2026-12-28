'use client'
import {
  createContext,
  useContext,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { useLocale } from 'react-aria-components'
import { IconButton } from '../foundations/Button.js'
import { cn } from '../lib/cn.js'
import { fill } from '../lib/fill.js'
import { PanelIcon } from '../lib/icons.js'
import { HandleMenu } from '../overlays/HandleMenu.js'

export const INSPECTOR_MIN = 280
export const INSPECTOR_MAX = 560

export type InspectorLabels = {
  /** The handle's name; `{label}` is the inspector's. */
  resize: string
  narrower: string
  wider: string
  reset: string
}

export const inspectorLabels: InspectorLabels = {
  resize: 'Resize {label}',
  narrower: 'Narrower',
  wider: 'Wider',
  reset: 'Reset width',
}

export type InspectorContextValue = {
  /** Its region's name and the sheet's title. */
  label: string
  open: boolean
  setOpen: (open: boolean) => void
  /** The column's id, while it shows as a column (from 1280px). */
  columnId: string | undefined
}

/** Provided by AppShell when it has an `inspector`; InspectorButton opens and closes it. */
export const InspectorContext = createContext<InspectorContextValue | null>(null)

export type InspectorButtonProps = {
  /** Its name; the inspector's label by default. */
  label?: string
  /** The icon; a panel on the end side by default. */
  children?: ReactNode
  /** ghost (the default), or secondary with an outline. */
  variant?: 'ghost' | 'secondary'
  /** Classes for the button, merged with its own. */
  className?: string
}

/**
 * Opens and closes AppShell's inspector from anywhere inside the shell (a header, a toolbar, a row).
 * It says whether the inspector is open (`aria-expanded`). Renders nothing outside an AppShell with
 * an `inspector`.
 */
export function InspectorButton({ label, children, variant = 'ghost', className }: InspectorButtonProps) {
  const inspector = useContext(InspectorContext)
  if (!inspector) return null
  return (
    <IconButton
      data-slot="inspector-button"
      label={label ?? inspector.label}
      variant={variant}
      aria-expanded={inspector.open}
      aria-controls={inspector.columnId}
      onPress={() => inspector.setOpen(!inspector.open)}
      className={className}
    >
      {children ?? <PanelIcon className="size-4.5 -scale-x-100 rtl:scale-x-100" />}
    </IconButton>
  )
}

/** The width without one from the app, and for one that isn't a number (a bad cookie). */
export const INSPECTOR_DEFAULT = 320

export const clampInspector = (width: number) =>
  Number.isFinite(width)
    ? Math.round(Math.min(INSPECTOR_MAX, Math.max(INSPECTOR_MIN, width)))
    : INSPECTOR_DEFAULT

type ColumnProps = {
  id: string
  label: string
  labels: InspectorLabels
  width: number
  defaultWidth: number
  setWidth: (width: number) => void
  /** Whether to draw the content (false in the browser under 1280px, where the sheet holds it). */
  showContent: boolean
  children: ReactNode
}

/**
 * The inspector as a column (from 1280px): sticky under the header, scrolling on its own. Its inner
 * edge is a resize handle: a pointer drag, the arrow keys (Shift for bigger steps), Home and End,
 * or a press without moving, which opens Narrower, Wider and Reset.
 */
export function InspectorColumn({
  id,
  label,
  labels,
  width,
  defaultWidth,
  setWidth,
  showContent,
  children,
}: ColumnProps) {
  const { direction } = useLocale()
  const handle = useRef<HTMLDivElement>(null)
  const anchor = useRef<HTMLSpanElement>(null)
  const press = useRef<{ x: number; width: number; time: number; moved: boolean } | null>(null)
  const [menuAt, setMenuAt] = useState<number | null>(null)
  const [resizing, setResizing] = useState(false)
  // the handle sits on the column's inner edge: towards the page widens it
  const widen = direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
  const narrow = direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
  const set = (next: number) => setWidth(clampInspector(next))

  const onKeyDown = (event: KeyboardEvent) => {
    const step = event.shiftKey ? 64 : 16
    if (event.key === widen) set(width + step)
    else if (event.key === narrow) set(width - step)
    else if (event.key === 'Home') set(INSPECTOR_MIN)
    else if (event.key === 'End') set(INSPECTOR_MAX)
    else return
    event.preventDefault()
  }
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    press.current = { x: event.clientX, width, time: event.timeStamp, moved: false }
  }
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = press.current
    if (!start) return
    const dx = event.clientX - start.x
    if (!start.moved && Math.abs(dx) < 4) return
    if (!start.moved) setResizing(true)
    start.moved = true
    set(start.width + (direction === 'rtl' ? dx : -dx))
  }
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = press.current
    press.current = null
    setResizing(false)
    event.currentTarget.releasePointerCapture?.(event.pointerId)
    if (!start || start.moved || event.timeStamp - start.time > 500) return
    // the menu opens beside the press, not at the foot of the full-height handle
    const top = event.clientY - event.currentTarget.getBoundingClientRect().top
    setMenuAt(Number.isFinite(top) ? Math.max(0, top) : 0)
  }
  const closeMenu = (open: boolean) => {
    if (open) return
    setMenuAt(null)
    requestAnimationFrame(() => {
      const active = document.activeElement
      if (!active || active === document.body || handle.current?.closest('aside')?.contains(active))
        handle.current?.focus()
    })
  }
  const name = fill(labels.resize, { label })
  return (
    <aside
      id={id}
      data-slot="app-inspector"
      aria-label={label}
      className={cn(
        'sticky top-(--app-header,64px) h-[calc(100svh-var(--app-header,64px))] border-s border-line max-xl:hidden',
      )}
    >
      <div
        ref={handle}
        role="separator"
        tabIndex={0}
        data-slot="inspector-handle"
        data-resizing={resizing || undefined}
        aria-orientation="vertical"
        aria-label={name}
        aria-controls={id}
        aria-valuenow={width}
        aria-valuemin={INSPECTOR_MIN}
        aria-valuemax={INSPECTOR_MAX}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          press.current = null
          setResizing(false)
        }}
        className={cn(
          'absolute inset-y-0 -start-1.5 z-10 flex w-3 cursor-col-resize touch-none justify-center outline-none',
          'before:h-full before:w-px before:bg-transparent hover:before:w-0.5 hover:before:bg-action',
          'data-resizing:before:w-0.5 data-resizing:before:bg-action',
          'focus-visible:before:w-0.5 focus-visible:before:bg-focus',
          'pointer-coarse:-start-5 pointer-coarse:w-11',
        )}
      >
        <span
          ref={anchor}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 h-px"
          style={menuAt === null ? undefined : { top: menuAt }}
        />
      </div>
      <div className="h-full overflow-y-auto">{showContent ? children : null}</div>
      <HandleMenu
        triggerRef={anchor}
        isOpen={menuAt !== null}
        onOpenChange={closeMenu}
        label={name}
        placement="start top"
        actions={[
          { id: 'narrower', label: labels.narrower, onAction: () => set(width - 32) },
          { id: 'wider', label: labels.wider, onAction: () => set(width + 32) },
          { id: 'reset', label: labels.reset, onAction: () => set(defaultWidth) },
        ]}
      />
    </aside>
  )
}
