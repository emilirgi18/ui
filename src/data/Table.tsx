'use client'
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import {
  Button as RACButton,
  Cell as RACCell,
  Column as RACColumn,
  Row as RACRow,
  Table as RACTable,
  TableBody as RACTableBody,
  TableFooter as RACTableFooter,
  TableHeader as RACTableHeader,
  TableStateContext,
  type CellProps,
  type Key,
  type ColumnProps as RACColumnProps,
  type RowProps,
  type TableBodyProps,
  type TableFooterProps as RACTableFooterProps,
  type TableHeaderProps,
  type TableProps as RACTableProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { safeHref } from '../lib/safe-href.js'
import { composeClass, focusRing } from '../lib/compose.js'
import { ChevronRightIcon } from '../lib/icons.js'

/* ------------------------------------------------------------ detail rows (ADR-010) */

type ExpandContextValue = {
  expandedKeys: ReadonlySet<Key>
  toggle: (key: Key) => void
  /** The table's column count, which a spanning cell must match; 0 until a column reports it. */
  columnCount: number
  setColumnCount: (count: number) => void
  /** The DOM id of a row's detail content, for `aria-controls`. */
  detailId: (key: Key) => string
}

const TableExpandContext = createContext<ExpandContextValue | null>(null)
/** The key of the row a cell belongs to, for RowToggle. */
const RowKeyContext = createContext<Key | null>(null)

const detailKey = (key: Key) => `${String(key)}:detail`
const isDetailKey = (key: Key) => typeof key === 'string' && key.endsWith(':detail')

/** Header content and toggles render inside the table, where its state knows the column count. */
function ColumnCountReporter() {
  const expand = useContext(TableExpandContext)
  const state = useContext(TableStateContext)
  const count = state?.collection.columnCount ?? 0
  useLayoutEffect(() => {
    if (expand && count && count !== expand.columnCount) expand.setColumnCount(count)
  }, [expand, count])
  return null
}

export type TableProps = RACTableProps & {
  /** A ref to the table: a `<table>`, or a `<div>` when it scrolls in a Virtualizer. */
  ref?: Ref<HTMLTableElement | HTMLDivElement>
  /** Classes for the scrolling frame around the table. */
  frameClassName?: string
  /** The rows whose detail is open (controlled). */
  expandedKeys?: Iterable<Key>
  /** The rows whose detail is open at first. */
  defaultExpandedKeys?: Iterable<Key>
  onExpandedChange?: (keys: Set<Key>) => void
  /** `comfortable` (today's rows) or `compact` (shorter rows for long lists). */
  density?: 'comfortable' | 'compact'
}

/**
 * A table of records. Columns can sort (`allowsSorting` on a Column, `sortDescriptor` on the Table);
 * rows can be selected or act on Enter. Arrow keys move between cells. A Row with `detail` opens a
 * row under it (a `RowToggle` in one of its cells), controlled here with `expandedKeys`.
 *
 * Build a long table in a client component, its rows from TableBody's `items`. Rows written in a
 * Server Component stream to the browser in parts, and the collection React Aria builds holds only
 * the rows that have arrived: a 51-row table on the docs site lost its rows after the 33rd and failed
 * to hydrate.
 */
export function Table({
  frameClassName,
  className,
  expandedKeys: expandedProp,
  defaultExpandedKeys,
  onExpandedChange,
  disabledKeys,
  disabledBehavior,
  onRowAction,
  density = 'comfortable',
  ...props
}: TableProps) {
  const [ownKeys, setOwnKeys] = useState<Set<Key>>(() => new Set(defaultExpandedKeys ?? []))
  const expandedKeys = useMemo(
    () => (expandedProp ? new Set(expandedProp) : ownKeys),
    [expandedProp, ownKeys],
  )
  const [columnCount, setColumnCount] = useState(0)
  const idBase = useId()
  const toggle = useCallback(
    (key: Key) => {
      const next = new Set(expandedKeys)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      if (!expandedProp) setOwnKeys(next)
      onExpandedChange?.(next)
    },
    [expandedKeys, expandedProp, onExpandedChange],
  )
  const expand = useMemo<ExpandContextValue>(
    () => ({
      expandedKeys,
      toggle,
      columnCount,
      setColumnCount,
      detailId: (key) => `${idBase}-${String(key).replace(/\s+/g, '_')}-detail`,
    }),
    [expandedKeys, toggle, columnCount, idBase],
  )

  // a detail row is content, not a record: it can't be selected or acted on
  const selectable = props.selectionMode === 'single' || props.selectionMode === 'multiple'
  const details = [...expandedKeys].map(detailKey)
  const disabled = selectable && details.length ? [...(disabledKeys ?? []), ...details] : disabledKeys
  const behaviour =
    selectable && details.length && !disabledKeys ? (disabledBehavior ?? 'selection') : disabledBehavior

  return (
    <TableExpandContext.Provider value={expand}>
      <div
        data-slot="table-frame"
        className={cn('w-full overflow-x-auto rounded-box border border-line bg-surface', frameClassName)}
      >
        <RACTable
          data-slot="table"
          data-density={density}
          {...props}
          disabledKeys={disabled}
          disabledBehavior={behaviour}
          onRowAction={onRowAction ? (key) => (isDetailKey(key) ? undefined : onRowAction(key)) : undefined}
          className={composeClass(className, 'group/table w-full border-collapse text-left text-body')}
        />
      </div>
    </TableExpandContext.Provider>
  )
}

/** A Table's header row: its Columns, as children or from `columns`. */
export function TableHeader<T extends object>({ className, ...props }: TableHeaderProps<T>) {
  return (
    <RACTableHeader
      {...props}
      // in a Virtualizer the header is a <div> in a box of the header's height: fill it, so the ground
      // and the line sit behind the labels, not in a 1px strip above them
      className={composeClass(className, 'border-b border-line bg-surface-2 [&:is(div)]:h-full')}
    />
  )
}

export type ColumnProps = Omit<RACColumnProps, 'children'> & {
  /** The column's header. */
  children: ReactNode
  /** Right-align (numbers). */
  align?: 'start' | 'end'
}

/**
 * A Table's column header. `allowsSorting` lets it sort (the Table's `sortDescriptor` says how);
 * `isRowHeader` names each row by this column's cell; `align="end"` for numbers.
 */
export function Column({ align = 'start', className, children, ...props }: ColumnProps) {
  return (
    <RACColumn
      {...props}
      className={composeClass(
        className,
        cn(
          // content-center: a <th> centres its label by itself, a Virtualizer's <div> cell by this
          'h-11 px-4 text-small font-medium whitespace-nowrap text-muted outline-none group-data-[density=compact]/table:h-9 content-center',
          align === 'end' && 'text-right',
          'data-[allows-sorting]:cursor-pointer data-[allows-sorting]:hovered:text-ink',
          focusRing,
          'focus-ring:-outline-offset-2',
        ),
      )}
    >
      {({ allowsSorting, sortDirection }) => (
        <span
          className={cn('inline-flex max-w-full items-center gap-1.5', align === 'end' && 'flex-row-reverse')}
        >
          <ColumnCountReporter />
          {/* a <th> grows to its label; a column React Aria sizes cuts it, beside the sort arrow */}
          <span className="truncate">{children}</span>
          {allowsSorting ? (
            <svg
              viewBox="0 0 12 12"
              aria-hidden="true"
              className={cn(
                'size-3 shrink-0',
                sortDirection ? 'text-ink' : 'text-muted/60',
                sortDirection === 'descending' && 'rotate-180',
              )}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {sortDirection ? (
                <path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" />
              ) : (
                <path d="M3.5 4.5 6 2l2.5 2.5M3.5 7.5 6 10l2.5-2.5" />
              )}
            </svg>
          ) : null}
        </span>
      )}
    </RACColumn>
  )
}

/**
 * A Table's rows: Rows as children, or `items` with a function that makes each Row.
 * `renderEmptyState` shows when there are none. A long table is built in a client component (see
 * Table).
 */
export function TableBody<T extends object>({ className, ...props }: TableBodyProps<T>) {
  return <RACTableBody {...props} className={composeClass(className, 'empty:text-center')} />
}

/** Rows inside a TableFooter: totals, not data, so they neither highlight nor open a detail. */
const InFooterContext = createContext(false)

export type TableFooterProps<T> = RACTableFooterProps<T>

/**
 * Rows under the body, usually one with the totals: a line above, medium weight, even digits. They
 * stay at the bottom when the body is sorted, and can't be selected or opened.
 */
export function TableFooter<T extends object>({ className, ...props }: TableFooterProps<T>) {
  return (
    <InFooterContext.Provider value={true}>
      <RACTableFooter
        data-slot="table-footer"
        {...props}
        className={cn('border-t border-line-strong font-medium tabular-nums', className)}
      />
    </InFooterContext.Provider>
  )
}

export type TableRowProps<T> = RowProps<T> & {
  /**
   * What opens under the row: one cell spanning every column. Needs the row's `id` and a
   * `RowToggle` in one of its cells.
   */
  detail?: ReactNode
}

/** Gives each cell's content the row's key, so a RowToggle inside knows its row. */
function withRowKey(children: RowProps<object>['children'], key: Key): RowProps<object>['children'] {
  if (typeof children === 'function') return children
  return Children.map(children as ReactNode, (child) => {
    if (!isValidElement(child)) return child
    const cell = child as ReactElement<CellProps>
    const content = cell.props.children
    return cloneElement(cell, {
      children:
        typeof content === 'function' ? (
          (values: Parameters<typeof content>[0]) => (
            <RowKeyContext.Provider value={key}>{content(values)}</RowKeyContext.Provider>
          )
        ) : (
          <RowKeyContext.Provider value={key}>{content}</RowKeyContext.Provider>
        ),
    })
  })
}

/**
 * One record in a Table: its Cells, in the columns' order. `detail` opens a row under it, toggled by
 * a RowToggle in one of its cells.
 */
export function Row<T extends object>({ className, detail, ...props }: TableRowProps<T>) {
  const expand = useContext(TableExpandContext)
  const inFooter = useContext(InFooterContext)
  const key = props.id
  if (inFooter) {
    return (
      <RACRow
        {...props}
        href={undefined}
        className={composeClass(
          className,
          cn('border-b border-line last:border-b-0 outline-none', focusRing, 'focus-ring:-outline-offset-2'),
        )}
      />
    )
  }
  const hasDetail = detail !== undefined && detail !== null && key != null && expand !== null
  const row = (
    <RACRow
      {...props}
      href={safeHref(props.href)}
      {...(hasDetail ? { children: withRowKey(props.children as RowProps<object>['children'], key) } : {})}
      className={composeClass(
        className,
        cn(
          'border-b border-line last:border-b-0 outline-none',
          'data-[href]:cursor-pointer data-selection-mode:cursor-pointer',
          'hovered:bg-surface-2 data-selected:bg-action/8',
          focusRing,
          'focus-ring:-outline-offset-2',
        ),
      )}
    />
  )
  if (!hasDetail || !expand.expandedKeys.has(key) || !expand.columnCount) return row
  return (
    <>
      {row}
      <RACRow
        id={detailKey(key)}
        textValue=""
        data-slot="detail-row"
        className={cn(
          'border-b border-line bg-surface-2 outline-none last:border-b-0',
          focusRing,
          'focus-ring:-outline-offset-2',
        )}
      >
        <RACCell
          colSpan={expand.columnCount}
          className={cn(
            'px-4 py-4 text-left font-normal text-ink outline-none group-data-[density=compact]/table:py-3',
            focusRing,
            'focus-ring:-outline-offset-2',
          )}
        >
          <div id={expand.detailId(key)}>{detail}</div>
        </RACCell>
      </RACRow>
    </>
  )
}

export type RowToggleProps = {
  /** The row's key. Found by itself inside a Row with `detail`; give it when cells come from `columns`. */
  id?: Key
  /** The button's name; it says its state with `aria-expanded`. */
  label?: string
  /** Classes for the button, merged with its own. */
  className?: string
}

/** The button that opens its row's detail. Put it in one of the row's cells, usually the first. */
export function RowToggle({ id, label = 'Show details', className }: RowToggleProps) {
  const expand = useContext(TableExpandContext)
  const rowKey = useContext(RowKeyContext)
  const key = id ?? rowKey
  if (!expand || key == null) return null
  const open = expand.expandedKeys.has(key)
  return (
    <>
      <ColumnCountReporter />
      <RACButton
        data-slot="row-toggle"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? expand.detailId(key) : undefined}
        onPress={() => expand.toggle(key)}
        className={cn(
          '-my-1 mr-2 -ml-1.5 inline-grid size-7 shrink-0 cursor-pointer place-items-center rounded-control align-middle text-muted',
          'pointer-coarse:size-11 hovered:bg-surface-2 hovered:text-ink',
          focusRing,
          className,
        )}
      >
        <ChevronRightIcon className={cn('size-4', open && 'rotate-90')} />
      </RACButton>
    </>
  )
}

export type TableCellProps = CellProps & {
  /** Right-align with even digits (numbers, money). */
  align?: 'start' | 'end'
}

/** One cell of a Row. `align="end"` right-aligns it with even digits (numbers, money). */
export function Cell({ align = 'start', className, ...props }: TableCellProps) {
  return (
    <RACCell
      {...props}
      className={composeClass(
        className,
        cn(
          'px-4 py-3 align-middle text-ink outline-none group-data-[density=compact]/table:py-2',
          // a row toggle stays on the line of its label; a narrow table scrolls in its frame instead
          'has-[[data-slot=row-toggle]]:whitespace-nowrap',
          // a <td> grows to its longest word; in a column React Aria sizes, the word breaks instead
          'wrap-break-word',
          align === 'end' && 'text-right tabular-nums',
          focusRing,
          'focus-ring:-outline-offset-2',
        ),
      )}
    />
  )
}
