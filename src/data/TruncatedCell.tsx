'use client'
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Button as RACButton } from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { Cell, type TableCellProps } from './Table.js'

const CLAMP = { 1: 'line-clamp-1', 2: 'line-clamp-2', 3: 'line-clamp-3', 4: 'line-clamp-4' } as const

export type TruncatedCellProps = Omit<TableCellProps, 'children'> & {
  /** The cell's text, cut to `lines` until it is opened. */
  children: ReactNode
  /** How many lines show while it is closed. */
  lines?: keyof typeof CLAMP
  /** The button's words, for another language. Default 'Show all' and 'Show less'. */
  labels?: { more?: string; less?: string }
}

/**
 * A cell whose long text is cut to a few lines. "Show all" appears only when the text overflows, and
 * opens it in place. The whole text is always in the page, so screen readers read all of it.
 */
export function TruncatedCell({ children, lines = 2, labels = {}, ...props }: TruncatedCellProps) {
  return (
    <Cell {...props}>
      <Truncate lines={lines} more={labels.more ?? 'Show all'} less={labels.less ?? 'Show less'}>
        {children}
      </Truncate>
    </Cell>
  )
}

function Truncate({
  children,
  lines,
  more,
  less,
}: {
  children: ReactNode
  lines: keyof typeof CLAMP
  more: string
  less: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  const [open, setOpen] = useState(false)
  const [overflows, setOverflows] = useState(false)

  // measured while closed: does the text run past its lines?
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || open) return
    const measure = () => setOverflows(el.scrollHeight > el.clientHeight + 1)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [open, lines, children])

  return (
    <div data-slot="truncated-cell" className="flex flex-col items-start gap-1">
      <div ref={ref} id={id} className={cn('whitespace-normal', !open && CLAMP[lines])}>
        {children}
      </div>
      {overflows || open ? (
        <RACButton
          data-slot="truncate-toggle"
          aria-expanded={open}
          aria-controls={id}
          onPress={() => setOpen((v) => !v)}
          className={cn(
            'cursor-pointer rounded-[2px] text-small font-medium text-action underline decoration-1 underline-offset-2',
            'pointer-coarse:min-h-11',
            focusRing,
          )}
        >
          {open ? less : more}
        </RACButton>
      ) : null}
    </div>
  )
}
