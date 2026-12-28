'use client'
import { createContext, useContext, useMemo, useRef, type ReactElement, type ReactNode } from 'react'
import {
  Button as RACButton,
  Text,
  Tree as RACTree,
  TreeItem as RACTreeItem,
  TreeItemContent,
  TreeLoadMoreItem,
  useDragAndDrop,
  type Key,
  type TreeProps as RACTreeProps,
  type TreeState,
} from 'react-aria-components'
import { EmptyState } from '../feedback/EmptyState.js'
import { Spinner } from '../feedback/Spinner.js'
import { DragHandle } from '../overlays/HandleMenu.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { ChevronRightIcon } from '../lib/icons.js'
import { safeHref } from '../lib/safe-href.js'
import {
  SelectionCheckbox,
  fill,
  moveActions,
  moveLabels,
  renderDropLine,
  useFocusAfterMove,
  type MoveLabels,
} from './collection-parts.js'
import type { ReorderEvent } from './reorder.js'

export type TreeLabels = MoveLabels & {
  /** The empty tree's title. */
  empty?: string
  loadingMore?: string
}

type TreeContextValue = {
  report: ((event: ReorderEvent) => void) | null
  labels: Required<MoveLabels> & { loadingMore: string }
}
const TreeContext = createContext<TreeContextValue>({
  report: null,
  labels: { ...moveLabels(undefined), loadingMore: 'Loading more…' },
})

export type TreeProps<T extends object> = Omit<
  RACTreeProps<T>,
  'children' | 'className' | 'style' | 'dragAndDropHooks' | 'renderEmptyState'
> & {
  /** TreeItems (with their own TreeItems inside), or a function from each of `items` to one. */
  children: ReactNode | ((item: T) => ReactElement)
  /** Rows can be moved: a drag handle, the keyboard, or the handle's menu. Apply with `moveTreeItems`. */
  onReorder?: (event: ReorderEvent) => void
  /** A row can be dropped into another, becoming its last child. */
  allowsDropInto?: boolean
  /** What an empty tree shows; by default an EmptyState, "Nothing here yet". */
  renderEmptyState?: () => ReactNode
  /** Its words, for another language: the empty state, the loading row, the move handles. */
  labels?: TreeLabels
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * Nested rows that open and close: folders, categories, an outline. Rows can be links, selected,
 * acted on, moved (between levels too) and filled as they open.
 */
export function Tree<T extends object>({
  onReorder,
  allowsDropInto = false,
  renderEmptyState,
  labels,
  className,
  ...props
}: TreeProps<T>) {
  const ref = useRef<HTMLDivElement>(null)
  const { report, fromDrop } = useFocusAfterMove(ref, onReorder)
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onMove: fromDrop,
    shouldAcceptItemDrop: () => allowsDropInto,
    renderDropIndicator: renderDropLine,
    pointerDragSource: 'handle',
    isDisabled: !onReorder,
  })
  const context = useMemo<TreeContextValue>(
    () => ({
      report: onReorder ? report : null,
      labels: { ...moveLabels(labels), loadingMore: labels?.loadingMore ?? 'Loading more…' },
    }),
    [onReorder, report, labels],
  )
  return (
    <TreeContext.Provider value={context}>
      <RACTree
        ref={ref}
        data-slot="tree"
        {...props}
        // always given: React Aria's hooks can't come and go between renders
        dragAndDropHooks={dragAndDropHooks}
        renderEmptyState={() =>
          renderEmptyState ? (
            renderEmptyState()
          ) : (
            <EmptyState size="compact" headingLevel={3} title={labels?.empty ?? 'Nothing here yet'} />
          )
        }
        className={cn(
          'flex flex-col gap-px rounded-box border border-line bg-surface p-1 outline-none',
          focusRing,
          className,
        )}
      />
    </TreeContext.Provider>
  )
}

/** The keys beside `key` (same parent, in order), its parent's key and name. */
function placeOf(state: TreeState<unknown>, key: Key) {
  const { collection } = state
  const node = collection.getItem(key)
  if (!node) return null
  const parent = node.parentKey != null ? collection.getItem(node.parentKey) : null
  const siblings: Key[] = []
  let at = parent ? parent.firstChildKey : collection.getFirstKey()
  while (at != null) {
    const sibling = collection.getItem(at)
    if (!sibling) break
    if (sibling.type === 'item') siblings.push(sibling.key)
    at = sibling.nextKey
  }
  return { siblings, parent: parent?.type === 'item' ? { key: parent.key, name: parent.textValue } : null }
}

export type TreeItemProps = {
  /** The row's key, for opening, selection and moving; `items`' own id when they come from `items`. */
  id?: Key
  /** The row's main words. */
  title: ReactNode
  /** A line under the title. */
  description?: ReactNode
  /** An icon before the text. */
  start?: ReactNode
  /** A Badge or a button at the end. */
  end?: ReactNode
  /** Makes the row a link. */
  href?: string
  /** The row's words for typing to jump and for announcements; needed when `title` isn't text. */
  textValue?: string
  /** The row can't be chosen or acted on. */
  isDisabled?: boolean
  /** The item's own TreeItems. */
  children?: ReactNode
  /** Fetches the item's children when it opens (and more as they scroll in); pass it while there are more. */
  onLoadMore?: () => void
  /** Its next children are on their way: a loading row under them. */
  isLoadingMore?: boolean
  /** Classes for the row, merged with its own. */
  className?: string
}

/** One row of a Tree, holding its own rows. */
export function TreeItem({
  id,
  title,
  description,
  start,
  end,
  href,
  textValue,
  isDisabled,
  children,
  onLoadMore,
  isLoadingMore = false,
  className,
}: TreeItemProps) {
  const { report, labels } = useContext(TreeContext)
  const name = textValue ?? (typeof title === 'string' ? title : '')
  return (
    <RACTreeItem
      id={id}
      href={safeHref(href)}
      textValue={name}
      isDisabled={isDisabled}
      hasChildItems={onLoadMore ? true : undefined}
      data-slot="tree-item"
      className={cn(
        'rounded-control text-body text-ink outline-none',
        'data-href:cursor-pointer data-selection-mode:cursor-pointer data-has-action:cursor-pointer',
        'hovered:bg-surface-2 data-selected:bg-action/8 data-dragging:opacity-50',
        'data-drop-target:bg-action/10 data-drop-target:outline-2 data-drop-target:outline-action',
        'data-disabled:cursor-not-allowed data-disabled:text-muted',
        focusRing,
        'focus-ring:-outline-offset-2',
        className,
      )}
    >
      <TreeItemContent>
        {({ id: key, isExpanded, hasChildItems, allowsDragging, selectionMode, state }) => (
          <div
            className={cn(
              'flex min-h-10 items-center gap-2 pr-2 pointer-coarse:min-h-11',
              'pl-[calc(4px+(var(--tree-item-level,1)-1)*16px)]',
              description && 'py-1.5',
            )}
          >
            {allowsDragging && report ? (
              <DragHandle
                menuLabel={fill(labels.menu, { name })}
                getActions={() => {
                  const place = placeOf(state, key)
                  return place ? moveActions(place.siblings, key, labels, report, place.parent) : []
                }}
              />
            ) : null}
            {hasChildItems ? (
              <RACButton
                slot="chevron"
                data-slot="tree-chevron"
                className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-control text-muted outline-none pointer-coarse:size-11 hovered:text-ink"
              >
                <ChevronRightIcon
                  className={cn('size-4 rtl:rotate-180', isExpanded && 'rotate-90 rtl:rotate-90')}
                />
              </RACButton>
            ) : (
              <span aria-hidden="true" className="size-7 shrink-0 pointer-coarse:size-11" />
            )}
            {selectionMode === 'multiple' ? <SelectionCheckbox className="size-7" /> : null}
            {start ? (
              <span className="flex shrink-0 items-center text-muted [&_svg]:size-4.5">{start}</span>
            ) : null}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate">{title}</span>
              {description ? (
                <Text slot="description" className="truncate text-small text-muted">
                  {description}
                </Text>
              ) : null}
            </span>
            {end ? <span className="flex shrink-0 items-center gap-2">{end}</span> : null}
          </div>
        )}
      </TreeItemContent>
      {children}
      {onLoadMore ? (
        <TreeLoadMoreItem
          onLoadMore={() => {
            if (!isLoadingMore) onLoadMore()
          }}
          isLoading={isLoadingMore}
          className="flex min-h-10 items-center gap-2 pl-[calc(40px+(var(--tree-item-level,1)-1)*16px)] text-small text-muted"
        >
          <Spinner size="sm" label={labels.loadingMore} />
        </TreeLoadMoreItem>
      ) : null}
    </RACTreeItem>
  )
}
