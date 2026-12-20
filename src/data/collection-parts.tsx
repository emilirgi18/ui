'use client'
import { useCallback, useEffect, useRef, type RefObject } from 'react'
import {
  Checkbox as RACCheckbox,
  DropIndicator,
  type DropTarget,
  type Key,
  type DroppableCollectionReorderEvent,
} from 'react-aria-components'
import { checkboxBoxStyles } from '../forms/Checkbox.js'
import type { HandleMenuAction } from '../overlays/HandleMenu.js'
import { cn } from '../lib/cn.js'
import { CheckIcon, MinusIcon } from '../lib/icons.js'
import { menuMoveEvent, toReorderEvent, type MenuMove, type ReorderEvent } from './reorder.js'

/** The words of a handle's menu; `{name}` is the row's, `{parent}` the item holding it. */
export type MoveLabels = {
  menu?: string
  up?: string
  down?: string
  top?: string
  bottom?: string
  out?: string
}

const MOVE_LABELS: Required<MoveLabels> = {
  menu: 'Move {name}',
  up: 'Move up',
  down: 'Move down',
  top: 'Move to top',
  bottom: 'Move to bottom',
  out: 'Move out of {parent}',
}

export const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match)

export function moveLabels(labels: MoveLabels | undefined): Required<MoveLabels> {
  return { ...MOVE_LABELS, ...labels }
}

/**
 * The menu entries for `key` among `siblings`: only the moves that go somewhere. `parent` and its
 * name add Move out (a Tree).
 */
export function moveActions(
  siblings: readonly Key[],
  key: Key,
  labels: Required<MoveLabels>,
  onReorder: (event: ReorderEvent) => void,
  parent?: { key: Key; name: string } | null,
): HandleMenuAction[] {
  const moves: MenuMove[] = ['up', 'down', 'top', 'bottom', 'out']
  return moves.flatMap((move) => {
    // top and bottom only when they differ from up and down
    if (
      (move === 'top' && siblings.indexOf(key) === 1) ||
      (move === 'bottom' && siblings.indexOf(key) === siblings.length - 2)
    )
      return []
    const event = menuMoveEvent(siblings, key, move, parent?.key)
    if (!event) return []
    return [
      {
        id: move,
        label: fill(labels[move], { parent: parent?.name ?? '' }),
        onAction: () => onReorder(event),
      },
    ]
  })
}

/**
 * After a reorder the moved row's handle takes focus once the new rows arrive (React Aria's drop
 * leaves it on the page's body). Returns the reorder handler to give `useDragAndDrop`.
 */
export function useFocusAfterMove(
  rootRef: RefObject<HTMLElement | null>,
  onReorder: ((event: ReorderEvent) => void) | undefined,
) {
  const pending = useRef<Key | null>(null)
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  useEffect(() => {
    const key = pending.current
    if (key == null) return
    const rowOf = () =>
      [...(rootRef.current?.querySelectorAll<HTMLElement>('[data-key]') ?? [])].find(
        (el) => el.dataset.key === String(key),
      )
    const handleOf = (row: HTMLElement | undefined) =>
      row?.querySelector<HTMLElement>('[data-slot="drag-handle"]')
    const handle = handleOf(rowOf())
    if (!handle) return
    pending.current = null
    handle.focus()
    // A row that moved to another parent mounts anew, and React Aria focuses the row itself a commit
    // later: give the focus back to its handle for a few frames, never from anywhere else.
    let frames = 0
    const keep = () => {
      const row = rowOf()
      if (row && document.activeElement === row) handleOf(row)?.focus()
      if (++frames < 6) frame.current = requestAnimationFrame(keep)
    }
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(keep)
  })
  const report = useCallback(
    (event: ReorderEvent) => {
      pending.current = event.keys[0] ?? null
      onReorder?.(event)
    },
    [onReorder],
  )
  const fromDrop = useCallback(
    (event: DroppableCollectionReorderEvent) => report(toReorderEvent(event)),
    [report],
  )
  return { report, fromDrop }
}

/** The 2px line where a dragged row will land (or a tinted row, dropping into it). */
export function renderDropLine(target: DropTarget) {
  return (
    <DropIndicator
      target={target}
      className={cn(
        'relative h-0 outline-none',
        'before:absolute before:inset-x-0 before:-top-px before:z-10 before:h-0.5 before:rounded-full before:bg-action before:opacity-0',
        'data-drop-target:before:opacity-100',
      )}
    />
  )
}

/** A row's selection checkbox (React Aria's `slot="selection"`), in the forms Checkbox look. */
export function SelectionCheckbox({ className }: { className?: string }) {
  return (
    <RACCheckbox
      slot="selection"
      data-slot="selection-checkbox"
      className={cn(
        'group grid shrink-0 cursor-pointer place-items-center pointer-coarse:size-11',
        className,
      )}
    >
      {({ isSelected, isIndeterminate }) => (
        <span className={checkboxBoxStyles}>
          {isIndeterminate ? (
            <MinusIcon className="size-3.5" />
          ) : isSelected ? (
            <CheckIcon className="size-3.5" />
          ) : null}
        </span>
      )}
    </RACCheckbox>
  )
}

/** The first rows a long list draws before its script runs: as many as fit, at most 50. */
export const firstRows = (height: number, rowHeight: number) =>
  Math.min(50, Math.ceil(height / rowHeight) + 1)
