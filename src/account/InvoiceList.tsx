import type { ReactNode } from 'react'
import { Badge } from '../data/Badge.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { fill } from '../lib/fill.js'
import { dayText } from '../lib/iso-dates.js'
import { safeHref } from '../lib/safe-href.js'

export type InvoiceStatus = 'paid' | 'open' | 'void' | 'failed'

export type Invoice = {
  id: string
  /** The invoice's number as the app writes it: "INV-0042". */
  number?: string
  /** An ISO date. */
  date: string
  /** The app's amount text: "€24.00". */
  amount: string
  status: InvoiceStatus
  /** The app's page or PDF for it. */
  href?: string
}

export type InvoiceListLabels = {
  caption: string
  date: string
  number: string
  amount: string
  status: string
  view: string
  /** The view link's name for screen readers; `{number}` (or the date when there is none). */
  viewLabel: string
  paid: string
  open: string
  void: string
  failed: string
  empty: string
}

const LABELS: InvoiceListLabels = {
  caption: 'Invoices',
  date: 'Date',
  number: 'Invoice',
  amount: 'Amount',
  status: 'Status',
  view: 'View',
  viewLabel: 'View invoice {number}',
  paid: 'Paid',
  open: 'Open',
  void: 'Void',
  failed: 'Failed',
  empty: 'No invoices yet.',
}

const TONE = { paid: 'success', open: 'info', void: 'neutral', failed: 'danger' } as const

export type InvoiceListProps = {
  /** The invoices, in the order shown. */
  invoices: readonly Invoice[]
  /** Sets how dates and numbers are written. Default `en-GB`. */
  locale?: string
  /** The zone the dates are shown in: UTC by default; pass the visitor's. */
  timeZone?: string
  /** Its words, for another language: the caption, the columns, the statuses and the view link. */
  labels?: Partial<InvoiceListLabels>
  /** Instead of the empty line. */
  empty?: ReactNode
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * Invoices as a table (ADR-022 §8): date, number, amount, a status badge with a word, and a link to
 * the app's invoice. On a phone the number moves under the date, so each invoice stays one row.
 * Server-safe.
 */
export function InvoiceList({
  invoices,
  locale = 'en-GB',
  timeZone = 'UTC',
  labels,
  empty,
  className,
}: InvoiceListProps) {
  const text = { ...LABELS, ...labels }
  if (!invoices.length)
    return (
      <p data-slot="invoice-list" className={cn('text-body text-muted', className)}>
        {empty ?? text.empty}
      </p>
    )
  const th = 'py-2 pr-4 text-left text-small font-medium text-muted last:pr-0'
  return (
    <div data-slot="invoice-list" className={cn('relative overflow-x-auto', className)}>
      <table className="w-full border-collapse text-body text-ink">
        <caption className="sr-only">{text.caption}</caption>
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className={th}>
              {text.date}
            </th>
            <th scope="col" className={cn(th, 'max-sm:hidden')}>
              {text.number}
            </th>
            <th scope="col" className={th}>
              {text.amount}
            </th>
            <th scope="col" className={th}>
              {text.status}
            </th>
            <th scope="col" className={th}>
              <span className="sr-only">{text.view}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((inv) => {
            const date = dayText(inv.date, locale, timeZone)
            return (
              <tr key={inv.id} className="border-b border-line">
                <td className="py-3 pr-4 align-middle">
                  <span className="block whitespace-nowrap">{date}</span>
                  {inv.number ? (
                    <span className="block text-small text-muted sm:hidden">{inv.number}</span>
                  ) : null}
                </td>
                <td className="py-3 pr-4 align-middle text-muted max-sm:hidden">{inv.number}</td>
                <td className="py-3 pr-4 align-middle whitespace-nowrap tabular-nums">{inv.amount}</td>
                <td className="py-3 pr-4 align-middle">
                  <Badge tone={TONE[inv.status] ?? 'neutral'} size="sm">
                    {text[inv.status] ?? inv.status}
                  </Badge>
                </td>
                <td className="py-3 text-right align-middle">
                  {inv.href ? (
                    <a
                      href={safeHref(inv.href)}
                      aria-label={fill(text.viewLabel, { number: inv.number ?? date })}
                      className={cn(
                        'inline-flex min-h-9 items-center rounded-[2px] text-small font-medium text-ink pointer-coarse:min-h-11',
                        focusRing,
                      )}
                    >
                      <span className="link-underline">{text.view}</span>
                    </a>
                  ) : null}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
