'use client'
import { useRef, useState, type RefObject } from 'react'
import {
  Button as RACButton,
  CollectionRendererContext,
  DefaultCollectionRenderer,
  Menu,
  Popover as RACPopover,
  type PopoverProps as RACPopoverProps,
  type PressEvent,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { GripIcon } from '../lib/icons.js'
import { MenuItem } from './DropdownMenu.js'
import { surfaceStyles } from './styles.js'

/** One entry in a handle's menu. */
export type HandleMenuAction = { id: string; label: string; onAction: () => void }

export type HandleMenuProps = {
  /** The handle the menu opens from. */
  triggerRef: RefObject<HTMLElement | null>
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  /** The menu's name, e.g. "Move Bravo". */
  label: string
  actions: readonly HandleMenuAction[]
  /** Where it opens beside the handle (below it by default). */
  placement?: RACPopoverProps['placement']
}

/**
 * The menu a drag or resize handle opens when it is pressed without moving (WCAG 2.5.7): the same
 * moves as a drag, one press each. Internal to the package.
 */
export function HandleMenu({
  triggerRef,
  isOpen,
  onOpenChange,
  label,
  actions,
  placement = 'bottom start',
}: HandleMenuProps) {
  return (
    // a list's virtual renderer would reach the menu through the portal: the menu draws all its items
    <CollectionRendererContext.Provider value={DefaultCollectionRenderer}>
      <RACPopover
        data-slot="popover"
        triggerRef={triggerRef}
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        placement={placement}
        offset={6}
        className={cn(surfaceStyles, 'min-w-[min(12rem,calc(100vw-2rem))]')}
      >
        {/* without a MenuTrigger around it, Escape doesn't reach the popover: close it here */}
        <div
          className="contents"
          onKeyDownCapture={(event) => {
            if (event.key !== 'Escape') return
            event.stopPropagation()
            onOpenChange(false)
          }}
        >
          <Menu
            aria-label={label}
            autoFocus="first"
            onAction={(id) => {
              onOpenChange(false)
              actions.find((action) => action.id === id)?.onAction()
            }}
            className="max-h-[inherit] overflow-auto p-1 outline-none"
          >
            {actions.map((action) => (
              <MenuItem key={action.id} id={action.id}>
                {action.label}
              </MenuItem>
            ))}
          </Menu>
        </div>
      </RACPopover>
    </CollectionRendererContext.Provider>
  )
}

const pointerPress = (event: PressEvent) =>
  event.pointerType !== 'keyboard' && event.pointerType !== 'virtual'

export type DragHandleProps = {
  /** The menu's name, e.g. "Move Bravo". The handle's own name is React Aria's ("Drag Bravo"). */
  menuLabel: string
  /** The moves, worked out when the menu opens; none, and the press does nothing. */
  getActions: () => HandleMenuAction[]
  className?: string
}

/**
 * A row's drag handle (React Aria's `slot="drag"` button). A pointer drag moves the row; Enter starts
 * a keyboard drag; a click or tap without moving opens the menu of moves.
 */
export function DragHandle({ menuLabel, getActions, className }: DragHandleProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const [actions, setActions] = useState<HandleMenuAction[] | null>(null)
  return (
    <>
      <RACButton
        ref={ref}
        slot="drag"
        data-slot="drag-handle"
        onPress={(event) => {
          if (!pointerPress(event)) return
          const next = getActions()
          if (next.length) setActions(next)
        }}
        className={cn(
          'grid size-7 shrink-0 cursor-grab place-items-center rounded-control text-muted outline-none',
          'pointer-coarse:size-11 hovered:bg-surface-2 hovered:text-ink data-disabled:hidden',
          focusRing,
          className,
        )}
      >
        <GripIcon className="size-4" />
      </RACButton>
      <HandleMenu
        triggerRef={ref}
        isOpen={actions !== null}
        onOpenChange={(open) => {
          if (open) return
          setActions(null)
          // the press focused the row, not the handle: the menu hands focus back to its handle
          requestAnimationFrame(() => {
            const handle = ref.current
            const row = handle?.closest('[data-key]')
            const active = document.activeElement
            if (handle?.isConnected && (active === document.body || row?.contains(active))) handle.focus()
          })
        }}
        label={menuLabel}
        actions={actions ?? []}
      />
    </>
  )
}
