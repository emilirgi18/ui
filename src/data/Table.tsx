'use client'
import type { ReactNode } from 'react'
import {
  Cell as RACCell,
  Column as RACColumn,
  Row as RACRow,
  Table as RACTable,
  TableBody as RACTableBody,
  TableHeader as RACTableHeader,
  type CellProps,
  type ColumnProps as RACColumnProps,
  type RowProps,
  type TableBodyProps,
  type TableHeaderProps,
  type TableProps as RACTableProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'

export type TableProps = RACTableProps & {
  /** Classes for the scrolling frame around the table. */
  frameClassName?: string
}

/**
 * A table of records. Columns can sort (`allowsSorting` on a Column, `sortDescriptor` on the Table);
 * rows can be selected or act on Enter. Arrow keys move between cells.
 */
export function Table({ frameClassName, className, ...props }: TableProps) {
  return (
    <div className={cn('w-full overflow-x-auto rounded-box border border-line bg-surface', frameClassName)}>
      <RACTable
        data-slot="table"
        {...props}
        className={composeClass(className, 'w-full border-collapse text-left text-body')}
      />
    </div>
  )
}

export function TableHeader<T extends object>({ className, ...props }: TableHeaderProps<T>) {
  return (
    <RACTableHeader {...props} className={composeClass(className, 'border-b border-line bg-surface-2')} />
  )
}

export type ColumnProps = Omit<RACColumnProps, 'children'> & {
  children: ReactNode
  /** Right-align (numbers). */
  align?: 'start' | 'end'
}

export function Column({ align = 'start', className, children, ...props }: ColumnProps) {
  return (
    <RACColumn
      {...props}
      className={composeClass(
        className,
        cn(
          'h-11 px-4 text-small font-medium whitespace-nowrap text-muted outline-none',
          align === 'end' && 'text-right',
          'data-[allows-sorting]:cursor-pointer data-[allows-sorting]:hovered:text-ink',
          focusRing,
          'focus-ring:-outline-offset-2',
        ),
      )}
    >
      {({ allowsSorting, sortDirection }) => (
        <span className={cn('inline-flex items-center gap-1.5', align === 'end' && 'flex-row-reverse')}>
          {children}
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

export function TableBody<T extends object>({ className, ...props }: TableBodyProps<T>) {
  return <RACTableBody {...props} className={composeClass(className, 'empty:text-center')} />
}

export function Row<T extends object>({ className, ...props }: RowProps<T>) {
  return (
    <RACRow
      {...props}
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
}

export type TableCellProps = CellProps & {
  /** Right-align with even digits (numbers, money). */
  align?: 'start' | 'end'
}

export function Cell({ align = 'start', className, ...props }: TableCellProps) {
  return (
    <RACCell
      {...props}
      className={composeClass(
        className,
        cn(
          'px-4 py-3 align-middle text-ink outline-none',
          align === 'end' && 'text-right tabular-nums',
          focusRing,
          'focus-ring:-outline-offset-2',
        ),
      )}
    />
  )
}
