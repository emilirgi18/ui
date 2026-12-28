'use client'
import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import {
  Collection,
  ColumnResizer,
  ResizableTableContainer,
  TableColumnResizeStateContext,
  TableLayout,
  TableLoadMoreItem,
  Virtualizer,
  useDragAndDrop,
  useLocale,
  type ColumnProps as RACColumnProps,
  type Key,
  type Selection,
  type SortDescriptor,
} from 'react-aria-components'
import { Button } from '../foundations/Button.js'
import { EmptyState } from '../feedback/EmptyState.js'
import { Skeleton } from '../feedback/Skeleton.js'
import { Spinner } from '../feedback/Spinner.js'
import { SearchField } from '../forms/SearchField.js'
import { DragHandle, HandleMenu } from '../overlays/HandleMenu.js'
import { cn } from '../lib/cn.js'
import { useControlled } from '../lib/controlled.js'
import { useHydrated } from '../lib/hydrated.js'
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

/** A column width: pixels, a percentage or a fraction (`'1fr'`). */
export type ColumnSize = NonNullable<RACColumnProps['width']>
import { Cell, Column, Row, Table, TableBody, TableHeader } from './Table.js'

export type DataTableColumn<T> = {
  /** The field shown when there is no `render`, and the column's key. */
  id: string
  /** The header. */
  label: ReactNode
  /** The header's words when `label` isn't text. */
  textValue?: string
  sortable?: boolean
  /** `end` right-aligns with even digits (numbers, money). */
  align?: 'start' | 'end'
  width?: ColumnSize
  /** Pixels or a percentage. In a scrolling or resizable table, 128px without it. */
  minWidth?: RACColumnProps['minWidth']
  /** Pixels or a percentage. */
  maxWidth?: RACColumnProps['maxWidth']
  /** The cell that names its row (the first column unless one says so). */
  isRowHeader?: boolean
  /** The cell's content; `row[id]` as text without it. */
  render?: (row: T) => ReactNode
  /** What sorts: a string, a number or a Date; empty values go last. `row[id]` without it. */
  sortValue?: (row: T) => unknown
  /** What search reads; the field's text without it. */
  filterValue?: (row: T) => string
}

export type DataTableLabels = MoveLabels & {
  search?: string
  /** "{shown} of {total} rows". */
  count?: (shown: number, total: number, format: (n: number) => string) => string
  /** "No rows match “{words}”". */
  noMatch?: string
  clearSearch?: string
  empty?: string
  loading?: string
  loadMore?: string
  loadingMore?: string
  /** The drag handles' column. */
  reorder?: string
  /**
    The resize handle's name, read with the column's ("Width Customer"). It is also read after the
    column's name in its header, so keep it short. React Aria's own is "Resizer".
  */
  resizer?: string
  /** "Column width: {name}", the resize handle's menu. */
  resizeMenu?: string
  narrower?: string
  wider?: string
  resetWidth?: string
}

export type DataTableProps<T> = {
  /** The table's name for screen readers ('Orders'). */
  'aria-label': string
  /** The columns, in order: what each shows, and how it sorts and searches. */
  columns: readonly DataTableColumn<T>[]
  /** The records, one row each. */
  rows: readonly T[]
  /** Each row's key; `row.id` by default. */
  rowKey?: (row: T) => Key
  /** The column and direction sorted by, when the app keeps the state. */
  sort?: SortDescriptor | null
  /** The sort at first, when the table keeps its own state. */
  defaultSort?: SortDescriptor | null
  /** Called with the new sort when a header is pressed. */
  onSortChange?: (sort: SortDescriptor | null) => void
  /** The app sorts: the change is reported and `rows` shown as given. */
  manualSort?: boolean
  /** A search field above the rows. */
  searchable?: boolean
  /** The search words, when the app keeps the state. */
  filter?: string
  /** The search words at first, when the table keeps its own state. */
  defaultFilter?: string
  /** Called with the words as the search changes. */
  onFilterChange?: (filter: string) => void
  /** The app filters: the words are reported and `rows` shown as given. */
  manualFilter?: boolean
  /** How many rows there are in all (server data), for the count line. */
  total?: number
  /** Lets rows be chosen: single, or multiple with a checkbox on each and Select all. Default none. */
  selectionMode?: 'none' | 'single' | 'multiple'
  /** The chosen rows' keys, when the app keeps the state. */
  selectedKeys?: Iterable<Key>
  /** The rows chosen at first, when the table keeps its own state. */
  defaultSelectedKeys?: Iterable<Key>
  /** Select all gives the rows shown, never hidden ones. */
  onSelectionChange?: (keys: Set<Key>) => void
  /** Rows that can't be chosen or acted on. */
  disabledKeys?: Iterable<Key>
  /** Called with a row's key when it is clicked, or Enter is pressed on it. */
  onRowAction?: (key: Key) => void
  /** Makes each row a link. */
  rowHref?: (row: T) => string | undefined
  /** Widths change by a drag, the keyboard or the handle's menu. */
  resizableColumns?: boolean
  /** Called with every column's width once a resize ends. */
  onColumnResize?: (widths: Map<Key, ColumnSize>) => void
  /** Scroll the rows in a box this many pixels tall under a sticky header, drawing only those in view. */
  height?: number
  /** Asks for the next rows; pass it while there are more. Without `height`, a Load more button. */
  onLoadMore?: () => void
  /** The next rows are on their way: a loading row at the foot. */
  isLoadingMore?: boolean
  /** The first rows are on their way: skeleton rows. */
  isLoading?: boolean
  /** What an empty table shows; by default an EmptyState, "Nothing here yet". */
  renderEmptyState?: () => ReactNode
  /** Rows can be moved (not while sorted): a handle, the keyboard or its menu. Apply with `reorderItems`. */
  onReorder?: (event: ReorderEvent) => void
  /** comfortable (the default) or compact, with shorter rows. */
  density?: 'comfortable' | 'compact'
  /** Its words, for another language: the search, the count, the empty and loading states, the handles. */
  labels?: DataTableLabels
  /** Classes for its root, around the search, the table and the count. */
  className?: string
}

/* ---------------------------------------------------------------- sorting and search, pure */

/** Text folded for search: lower case, accents off ("Pärnu" finds "parnu"). */
export const foldText = (text: string) => text.normalize('NFKD').replace(/\p{M}/gu, '').toLocaleLowerCase()

const fieldOf = <T,>(row: T, id: string) => (row as Record<string, unknown>)[id]

function asText(value: unknown): string {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? '' : value.toISOString().slice(0, 10)
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint')
    return String(value)
  if (typeof value === 'boolean') return value ? 'yes' : 'no'
  return ''
}

const cellText = <T,>(row: T, column: DataTableColumn<T>) =>
  column.filterValue ? column.filterValue(row) : asText(fieldOf(row, column.id))

/** The rows holding every word of `filter` in some column (case and accents ignored). */
export function filterRows<T>(
  rows: readonly T[],
  columns: readonly DataTableColumn<T>[],
  filter: string,
): T[] {
  const words = foldText(filter).split(/\s+/).filter(Boolean)
  if (!words.length) return [...rows]
  return rows.filter((row) => {
    const text = foldText(columns.map((column) => cellText(row, column)).join(' '))
    return words.every((word) => text.includes(word))
  })
}

const isEmpty = (value: unknown) =>
  value === null ||
  value === undefined ||
  value === '' ||
  (value instanceof Date && Number.isNaN(value.getTime()))

/** The rows in a column's order: numbers, dates or text (numbers inside text count); empty last. */
export function sortRows<T>(
  rows: readonly T[],
  column: DataTableColumn<T>,
  direction: SortDescriptor['direction'],
  collator: Intl.Collator,
): T[] {
  const valueOf = (row: T) => (column.sortValue ? column.sortValue(row) : fieldOf(row, column.id))
  const sign = direction === 'descending' ? -1 : 1
  return rows
    .map((row, index) => ({ row, index, value: valueOf(row) }))
    .sort((a, b) => {
      const aEmpty = isEmpty(a.value)
      const bEmpty = isEmpty(b.value)
      if (aEmpty || bEmpty) return aEmpty === bEmpty ? a.index - b.index : aEmpty ? 1 : -1
      let order: number
      if (typeof a.value === 'number' && typeof b.value === 'number') order = a.value - b.value
      else if (a.value instanceof Date && b.value instanceof Date)
        order = a.value.getTime() - b.value.getTime()
      else order = collator.compare(asText(a.value), asText(b.value))
      return order * sign || a.index - b.index
    })
    .map((entry) => entry.row)
}

/* ---------------------------------------------------------------- the part */

const LABELS = {
  search: 'Search',
  noMatch: 'No rows match “{words}”',
  clearSearch: 'Show all rows',
  empty: 'Nothing here yet',
  loading: 'Loading',
  loadMore: 'Load more',
  loadingMore: 'Loading more…',
  reorder: 'Reorder',
  resizer: 'Width',
  resizeMenu: 'Column width: {name}',
  narrower: 'Narrower',
  wider: 'Wider',
  resetWidth: 'Reset width',
}

const defaultCount: NonNullable<DataTableLabels['count']> = (shown, total, format) =>
  shown === total
    ? `${format(total)} ${total === 1 ? 'row' : 'rows'}`
    : `${format(shown)} of ${format(total)} rows`

type WidthContextValue = {
  labels: typeof LABELS
  onColumnResize?: (widths: Map<Key, ColumnSize>) => void
  /** Each column's first measured width, for Reset. */
  first: Map<Key, number>
}
const WidthContext = createContext<WidthContextValue | null>(null)

/** A column's resize handle: drag, keyboard, or a press without moving for Narrower, Wider, Reset. */
function WidthHandle({ columnKey, name }: { columnKey: Key; name: string }) {
  const resize = useContext(TableColumnResizeStateContext)
  const context = useContext(WidthContext)
  const ref = useRef<HTMLDivElement>(null)
  const down = useRef<{ x: number; y: number; time: number } | null>(null)
  const [open, setOpen] = useState(false)
  useLayoutEffect(() => {
    const width = resize?.getColumnWidth(columnKey)
    if (context && width && !context.first.has(columnKey)) context.first.set(columnKey, width)
  })
  if (!resize || !context) return null
  const { labels } = context
  const setWidth = (width: number) => {
    const clamped = Math.min(
      resize.getColumnMaxWidth(columnKey),
      Math.max(resize.getColumnMinWidth(columnKey), width),
    )
    // the same steps as a drag: start, set, end
    resize.startResize(columnKey)
    const widths = resize.updateResizedColumns(columnKey, Math.round(clamped))
    resize.endResize()
    context.onColumnResize?.(widths)
  }
  const now = () => resize.getColumnWidth(columnKey)
  return (
    <>
      <ColumnResizer
        ref={ref}
        data-slot="column-resizer"
        aria-label={labels.resizer}
        onPointerDown={(event) => {
          down.current = { x: event.clientX, y: event.clientY, time: event.timeStamp }
        }}
        onPointerUp={(event) => {
          const start = down.current
          down.current = null
          if (
            start &&
            Math.hypot(event.clientX - start.x, event.clientY - start.y) < 4 &&
            event.timeStamp - start.time < 500
          )
            setOpen(true)
        }}
        className={cn(
          'absolute inset-y-0 -right-1.5 z-10 flex w-3 cursor-col-resize touch-none justify-center outline-none box-border',
          'before:h-full before:w-px before:bg-line hovered:before:w-0.5 hovered:before:bg-action',
          'data-resizing:before:w-0.5 data-resizing:before:bg-action',
          'data-focus-visible:before:w-0.5 data-focus-visible:before:bg-focus',
          'pointer-coarse:-right-5 pointer-coarse:w-11',
        )}
      />
      <HandleMenu
        triggerRef={ref}
        isOpen={open}
        onOpenChange={setOpen}
        label={fill(labels.resizeMenu, { name })}
        actions={[
          { id: 'narrower', label: labels.narrower, onAction: () => setWidth(now() - 32) },
          { id: 'wider', label: labels.wider, onAction: () => setWidth(now() + 32) },
          {
            id: 'reset',
            label: labels.resetWidth,
            onAction: () => setWidth(context.first.get(columnKey) ?? now()),
          },
        ]}
      />
    </>
  )
}

/**
 * Records in a table that sorts and searches by itself (or leaves both to the app), selects, resizes
 * its columns, scrolls long lists in a box and loads more as it goes. Built on Table.
 */
export function DataTable<T>({
  'aria-label': ariaLabel,
  columns,
  rows,
  rowKey,
  sort,
  defaultSort = null,
  onSortChange,
  manualSort = false,
  searchable = false,
  filter,
  defaultFilter = '',
  onFilterChange,
  manualFilter = false,
  total,
  selectionMode = 'none',
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  disabledKeys,
  onRowAction,
  rowHref,
  resizableColumns = false,
  onColumnResize,
  height,
  onLoadMore,
  isLoadingMore = false,
  isLoading = false,
  renderEmptyState,
  onReorder,
  density = 'comfortable',
  labels: labelProps,
  className,
}: DataTableProps<T>) {
  const { locale } = useLocale()
  const labels = useMemo(() => ({ ...LABELS, ...labelProps }), [labelProps])
  const moves = useMemo(() => moveLabels(labelProps), [labelProps])
  const getKey = rowKey ?? ((row: T) => (row as { id: Key }).id)

  const [sortShown, setSort] = useControlled<SortDescriptor | null>(sort, defaultSort, onSortChange)
  const [filterShown, setFilter] = useControlled(filter, defaultFilter, onFilterChange)
  const [selection, setSelection] = useControlled<Iterable<Key>>(
    selectedKeys,
    defaultSelectedKeys ?? [],
    (keys) => onSelectionChange?.(new Set(keys)),
  )
  const collator = useMemo(() => new Intl.Collator(locale, { numeric: true, sensitivity: 'base' }), [locale])
  const sortColumn = sortShown ? columns.find((column) => column.id === sortShown.column) : undefined
  const shown = useMemo(() => {
    let list = manualFilter ? [...rows] : filterRows(rows, columns, filterShown)
    if (!manualSort && sortColumn && sortShown)
      list = sortRows(list, sortColumn, sortShown.direction, collator)
    return list.map((row) => ({ id: getKey(row), row }))
    // getKey is the app's, read as it is
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, columns, filterShown, manualFilter, manualSort, sortColumn, sortShown, collator])

  const hydrated = useHydrated()
  const virtual = height !== undefined && hydrated
  const first =
    height !== undefined && !hydrated ? firstRows(height, density === 'compact' ? 40 : 48) : undefined
  const items = first !== undefined ? shown.slice(0, first) : shown

  // reordering follows the rows' own order, so it waits while a column sorts them
  const canReorder = Boolean(onReorder) && !(sortColumn && !manualSort)
  const tableRef = useRef<HTMLTableElement | HTMLDivElement>(null)
  const { report, fromDrop } = useFocusAfterMove(tableRef, onReorder)
  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder: fromDrop,
    renderDropIndicator: renderDropLine,
    pointerDragSource: 'handle',
    isDisabled: !canReorder,
  })

  const rowHeader = columns.find((column) => column.isRowHeader) ?? columns[0]
  const nameOf = (row: T) => (rowHeader ? cellText(row, rowHeader) : '')
  const format = (n: number) => new Intl.NumberFormat(locale).format(n)
  const all = total ?? rows.length
  const countLine =
    searchable || total !== undefined
      ? (labels.count ?? defaultCount)(manualFilter ? rows.length : shown.length, all, format)
      : null
  const searching = filterShown.trim() !== ''
  const widths = useMemo<WidthContextValue>(
    () => ({ labels, onColumnResize, first: new Map() }),
    [labels, onColumnResize],
  )

  const loadMore = () => {
    if (!isLoadingMore) onLoadMore?.()
  }
  const emptyState = () => {
    if (isLoading)
      return (
        <div className="flex flex-col gap-3 py-2" data-slot="data-table-loading">
          <span className="sr-only">{labels.loading}</span>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className={cn('h-4', i === 3 ? 'w-2/5' : 'w-full')} />
          ))}
        </div>
      )
    if (searching && !shown.length)
      return (
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <p className="text-body text-ink">{fill(labels.noMatch, { words: filterShown.trim() })}</p>
          <Button variant="secondary" size="sm" onPress={() => setFilter('')}>
            {labels.clearSearch}
          </Button>
        </div>
      )
    return renderEmptyState ? (
      renderEmptyState()
    ) : (
      <EmptyState size="compact" headingLevel={3} title={labels.empty} />
    )
  }

  const renderRow = (item: { id: Key; row: T }) => (
    <Row id={item.id} href={rowHref?.(item.row)} textValue={nameOf(item.row)}>
      {canReorder ? (
        <Cell className="w-11 px-2">
          <DragHandle
            menuLabel={fill(moves.menu, { name: nameOf(item.row) })}
            getActions={() =>
              moveActions(
                shown.map((entry) => entry.id),
                item.id,
                moves,
                report,
              )
            }
          />
        </Cell>
      ) : null}
      {selectionMode === 'multiple' ? (
        <Cell className="w-11 px-2">
          <SelectionCheckbox className="size-7" />
        </Cell>
      ) : null}
      {columns.map((column) => (
        <Cell key={column.id} align={column.align}>
          {column.render ? column.render(item.row) : asText(fieldOf(item.row, column.id))}
        </Cell>
      ))}
    </Row>
  )

  const table = (
    <Table
      ref={tableRef}
      aria-label={ariaLabel}
      density={density}
      sortDescriptor={sortShown ?? undefined}
      onSortChange={(next) => setSort(next)}
      selectionMode={selectionMode}
      selectedKeys={new Set(selection)}
      onSelectionChange={(keys: Selection) =>
        setSelection(keys === 'all' ? shown.map((entry) => entry.id) : keys)
      }
      disabledKeys={disabledKeys}
      onRowAction={onRowAction}
      // always given: React Aria's hooks can't come and go between renders
      dragAndDropHooks={dragAndDropHooks}
      frameClassName={cn(
        (resizableColumns || height !== undefined) && 'rounded-none border-0',
        resizableColumns && 'overflow-visible',
        height !== undefined && !resizableColumns && 'h-full overflow-auto',
      )}
      className={cn(virtual && !resizableColumns && 'h-full overflow-auto')}
    >
      <TableHeader
        className={cn(
          // the rows scroll under it: the surface with the header's tint over it, so none shows through
          height !== undefined && 'sticky top-0 z-10 bg-surface bg-linear-to-b from-surface-2 to-surface-2',
        )}
      >
        {canReorder ? (
          <Column id="__reorder" width={44} minWidth={44} className="px-2">
            <span className="sr-only">{labels.reorder}</span>
          </Column>
        ) : null}
        {selectionMode === 'multiple' ? (
          <Column id="__select" width={44} minWidth={44} className="px-2">
            <SelectionCheckbox className="size-7" />
          </Column>
        ) : null}
        {columns.map((column) => {
          const name = column.textValue ?? (typeof column.label === 'string' ? column.label : column.id)
          return (
            <Column
              key={column.id}
              id={column.id}
              textValue={name}
              isRowHeader={column === rowHeader}
              allowsSorting={column.sortable}
              align={column.align}
              width={column.width}
              // where React Aria sizes the columns, room for a word or a label beside its arrow on a
              // phone: its own floor is 75px, and a resizable column's was 64
              minWidth={column.minWidth ?? (resizableColumns || height !== undefined ? 128 : undefined)}
              maxWidth={column.maxWidth}
              className={cn(resizableColumns && 'relative')}
            >
              {column.label}
              {resizableColumns ? <WidthHandle columnKey={column.id} name={name} /> : null}
            </Column>
          )
        })}
      </TableHeader>
      <TableBody renderEmptyState={emptyState} dependencies={[columns, selectionMode, canReorder, rowHref]}>
        <Collection items={items} dependencies={[columns, selectionMode, canReorder, rowHref]}>
          {renderRow}
        </Collection>
        {onLoadMore && virtual ? (
          <TableLoadMoreItem
            onLoadMore={loadMore}
            isLoading={isLoadingMore}
            className="flex h-12 items-center justify-center text-small text-muted"
          >
            <Spinner size="sm" label={labels.loadingMore} />
          </TableLoadMoreItem>
        ) : null}
      </TableBody>
    </Table>
  )

  const box = virtual ? (
    <Virtualizer
      layout={TableLayout}
      layoutOptions={{
        estimatedRowHeight: density === 'compact' ? 40 : 48,
        estimatedHeadingHeight: density === 'compact' ? 36 : 44,
        loaderHeight: 48,
      }}
    >
      {table}
    </Virtualizer>
  ) : (
    table
  )

  return (
    <div data-slot="data-table" className={cn('flex min-w-0 flex-col gap-3', className)}>
      {searchable || countLine ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          {searchable ? (
            <SearchField
              aria-label={labels.search}
              placeholder={labels.search}
              value={filterShown}
              onChange={setFilter}
              className="w-full max-w-xs"
            />
          ) : null}
          {countLine ? (
            <p data-slot="data-table-count" aria-live="polite" className="text-small text-muted tabular-nums">
              {countLine}
            </p>
          ) : null}
        </div>
      ) : null}
      <WidthContext.Provider value={widths}>
        <div
          data-slot="data-table-frame"
          aria-busy={isLoading || isLoadingMore || undefined}
          style={height !== undefined ? ({ '--table-height': `${height}px` } as CSSProperties) : undefined}
          className={cn(
            (resizableColumns || height !== undefined) &&
              'overflow-hidden rounded-box border border-line bg-surface',
            height !== undefined && 'h-(--table-height)',
          )}
        >
          {resizableColumns ? (
            <ResizableTableContainer
              onResizeEnd={onColumnResize}
              className={cn('relative w-full overflow-auto', height !== undefined && 'h-full')}
            >
              {box}
            </ResizableTableContainer>
          ) : (
            box
          )}
        </div>
      </WidthContext.Provider>
      {onLoadMore && height === undefined ? (
        <div className="flex justify-center">
          <Button variant="secondary" size="sm" isPending={isLoadingMore} onPress={loadMore}>
            {isLoadingMore ? labels.loadingMore : labels.loadMore}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
