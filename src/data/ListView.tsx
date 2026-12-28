'use client'
import {
  Children,
  createContext,
  useContext,
  useMemo,
  useRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react'
import {
  Collection,
  GridList,
  GridListItem,
  GridListLoadMoreItem,
  ListLayout,
  Virtualizer,
  useDragAndDrop,
  type GridListProps,
  type Key,
} from 'react-aria-components'
import { Button } from '../foundations/Button.js'
import { EmptyState } from '../feedback/EmptyState.js'
import { Spinner } from '../feedback/Spinner.js'
import { DragHandle } from '../overlays/HandleMenu.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { useHydrated } from '../lib/hydrated.js'
import { CheckIcon } from '../lib/icons.js'
import { safeHref } from '../lib/safe-href.js'
import {
  SelectionCheckbox,
  fill,
  firstRows,
  moveActions,
  moveLabels,
  renderDropLine,
  useFocusAfterMove,
  type MoveLabels,
} from './collection-parts.js'
import type { ReorderEvent } from './reorder.js'

export type ListViewLabels = MoveLabels & {
  /** The empty list's title. */
  empty?: string
  loadMore?: string
  loadingMore?: string
}

type ListViewContextValue = {
  report: ((event: ReorderEvent) => void) | null
  labels: Required<MoveLabels>
}
const ListViewContext = createContext<ListViewContextValue>({ report: null, labels: moveLabels(undefined) })

export type ListViewProps<T extends object> = Omit<
  GridListProps<T>,
  'children' | 'className' | 'style' | 'layout' | 'dragAndDropHooks' | 'renderEmptyState' | 'aria-label'
> & {
  /** The list's name for screen readers ('Recent files'). */
  'aria-label'?: string
  /** ListViewItems, or a function from each of `items` to one. */
  children: ReactNode | ((item: T) => ReactElement)
  /** Scroll the rows in a box this many pixels tall, drawing only those in view. */
  height?: number
  /** Asks for the next rows; pass it while there are more. Without `height`, a Load more button. */
  onLoadMore?: () => void
  /** The next rows are on their way: a loading row at the foot. */
  isLoadingMore?: boolean
  /** Rows can be moved: a drag handle, the keyboard, or the handle's menu. Apply with `reorderItems`. */
  onReorder?: (event: ReorderEvent) => void
  /** What an empty list shows; by default an EmptyState, "Nothing here yet". */
  renderEmptyState?: () => ReactNode
  /** Its words, for another language: the empty state, Load more, the move handles. */
  labels?: ListViewLabels
  /** Classes for its root, merged with its own. */
  className?: string
}

const ROW = 52

/**
 * A list of records in a bordered box: a title, a line under it, something at each end. Rows can be
 * links, selected (checkboxes with `multiple`), acted on, reordered and loaded as the list scrolls.
 */
export function ListView<T extends object>({
  children,
  items,
  height,
  onLoadMore,
  isLoadingMore = false,
  onReorder,
  renderEmptyState,
  labels,
  className,
  ...props
}: ListViewProps<T>) {
  const ref = useRef<HTMLDivElement>(null)
  const hydrated = useHydrated()
  const virtual = height !== undefined && hydrated
  const { report, fromDrop } = useFocusAfterMove(ref, onReorder)
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder: fromDrop,
    renderDropIndicator: renderDropLine,
    pointerDragSource: 'handle',
    isDisabled: !onReorder,
  })
  const context = useMemo<ListViewContextValue>(
    () => ({ report: onReorder ? report : null, labels: moveLabels(labels) }),
    [onReorder, report, labels],
  )
  const layout = useMemo(() => new ListLayout({ estimatedRowHeight: ROW, loaderHeight: 48 }), [])

  // before the page's script runs, a long list draws the rows that fit, plainly (ADR-018)
  const first = height !== undefined && !hydrated ? firstRows(height, 44) : undefined
  const shownItems = first !== undefined && items ? [...items].slice(0, first) : items
  const shownChildren =
    first !== undefined && typeof children !== 'function'
      ? Children.toArray(children).slice(0, first)
      : children

  const loadMore = () => {
    if (!isLoadingMore) onLoadMore?.()
  }
  const rows =
    shownItems && typeof shownChildren === 'function' ? (
      <Collection items={shownItems}>{shownChildren}</Collection>
    ) : (
      (shownChildren as ReactNode)
    )
  const list = (
    <GridList
      ref={ref}
      data-slot="list-view"
      {...props}
      layout="stack"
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
        'group/list outline-none',
        height !== undefined && 'h-full overflow-auto',
        focusRing,
        'focus-ring:-outline-offset-2',
      )}
    >
      {rows}
      {height !== undefined && onLoadMore && virtual ? (
        <GridListLoadMoreItem
          onLoadMore={loadMore}
          isLoading={isLoadingMore}
          className="flex h-12 items-center justify-center gap-2 text-small text-muted"
        >
          <Spinner size="sm" label={labels?.loadingMore ?? 'Loading more…'} />
        </GridListLoadMoreItem>
      ) : null}
    </GridList>
  )
  return (
    <ListViewContext.Provider value={context}>
      <div
        data-slot="list-view-frame"
        style={height !== undefined ? ({ '--list-height': `${height}px` } as CSSProperties) : undefined}
        className={cn(
          'flex flex-col overflow-hidden rounded-box border border-line bg-surface',
          height !== undefined && 'h-(--list-height)',
          className,
        )}
      >
        {virtual ? <Virtualizer layout={layout}>{list}</Virtualizer> : list}
        {onLoadMore && height === undefined ? (
          <div className="flex justify-center border-t border-line p-2">
            <Button variant="ghost" size="sm" isPending={isLoadingMore} onPress={loadMore}>
              {isLoadingMore ? (labels?.loadingMore ?? 'Loading more…') : (labels?.loadMore ?? 'Load more')}
            </Button>
          </div>
        ) : null}
      </div>
    </ListViewContext.Provider>
  )
}

export type ListViewItemProps = {
  /** The row's key, for selection and moving; `items`' own id when they come from `items`. */
  id?: Key
  /** The row's main words. */
  title: ReactNode
  /** A line under the title. */
  description?: ReactNode
  /** An Avatar or icon before the text. */
  start?: ReactNode
  /** A Badge, a button or a DropdownMenu at the end. */
  end?: ReactNode
  /** Makes the row a link. */
  href?: string
  /** The row's words for typing to jump and for announcements; needed when `title` isn't text. */
  textValue?: string
  /** The row can't be chosen or acted on. */
  isDisabled?: boolean
  /** Classes for the row, merged with its own. */
  className?: string
}

/** One row of a ListView. */
export function ListViewItem({
  id,
  title,
  description,
  start,
  end,
  href,
  textValue,
  isDisabled,
  className,
}: ListViewItemProps) {
  const { report, labels } = useContext(ListViewContext)
  const name = textValue ?? (typeof title === 'string' ? title : '')
  return (
    <GridListItem
      id={id}
      href={safeHref(href)}
      textValue={name}
      isDisabled={isDisabled}
      data-slot="list-view-item"
      className={cn(
        'relative flex min-h-11 items-center gap-3 border-b border-line px-4 py-2 text-body text-ink outline-none last:border-b-0',
        'pointer-coarse:min-h-14',
        description && 'min-h-14',
        'data-href:cursor-pointer data-selection-mode:cursor-pointer data-has-action:cursor-pointer',
        'hovered:bg-surface-2 data-selected:bg-action/8 data-dragging:opacity-50',
        'data-disabled:cursor-not-allowed data-disabled:text-muted',
        focusRing,
        'focus-ring:-outline-offset-2',
        className,
      )}
    >
      {({ id: key, allowsDragging, selectionMode, isSelected, state }) => (
        <>
          {allowsDragging && report ? (
            <DragHandle
              className="-ml-2"
              menuLabel={fill(labels.menu, { name })}
              getActions={() => {
                if (key == null) return []
                const siblings = [...state.collection]
                  .filter((node) => node.type === 'item')
                  .map((node) => node.key)
                return moveActions(siblings, key, labels, report)
              }}
            />
          ) : null}
          {selectionMode === 'multiple' ? <SelectionCheckbox className="-ml-1 size-7" /> : null}
          {start ? <span className="flex shrink-0 items-center">{start}</span> : null}
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-medium">{title}</span>
            {description ? (
              <>
                {' '}
                <span className="truncate text-small text-muted">{description}</span>
              </>
            ) : null}
          </span>
          {end ? <span className="flex shrink-0 items-center gap-2">{end}</span> : null}
          {selectionMode === 'single' && isSelected ? (
            <CheckIcon className="size-4 shrink-0 text-action" />
          ) : null}
        </>
      )}
    </GridListItem>
  )
}
