/*
  Fernlow's one signature detail: money set as a receipt line, a label, a dotted leader and the
  amount in figures that line up. Used wherever the site shows a price, nowhere else.
  Server-safe; tokens only.
*/
import type { ReactNode } from 'react'

export type ReceiptLineProps = {
  label: ReactNode
  amount: ReactNode
  /** The last line of a receipt: the total, in ink and a step larger. */
  total?: boolean
}

export function ReceiptLine({ label, amount, total = false }: ReceiptLineProps) {
  return (
    <div
      className={
        total
          ? 'flex items-baseline gap-2 border-t border-line pt-3 text-lead text-ink'
          : 'flex items-baseline gap-2 text-body text-muted'
      }
    >
      {/* the leader is the label's own ::after, so the list holds only dt and dd */}
      <dt className="flex min-w-0 flex-1 items-baseline gap-2 after:min-w-4 after:flex-1 after:border-b after:border-dotted after:border-line-strong after:content-['']">
        {label}
      </dt>
      <dd className="shrink-0 tabular-nums text-ink">{amount}</dd>
    </div>
  )
}

/** A list of receipt lines (a `dl`, so each label reads with its amount). */
export function Receipt({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={['flex flex-col gap-2', className].filter(Boolean).join(' ')}>{children}</dl>
}
