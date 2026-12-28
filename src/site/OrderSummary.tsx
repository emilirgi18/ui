import type { ReactNode } from 'react'
import { buttonVariants } from '../foundations/buttonStyles.js'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

export type OrderSummaryRow = {
  label: ReactNode
  /** The app's formatted value: "€48.00", "Free", "−€5.00". Shown exactly as given. */
  value: ReactNode
  /** `discount` draws the value in the success colour. */
  tone?: 'discount'
}

export type OrderSummaryCode = {
  /** Where the code goes, posted as `code`: a URL or a React action. */
  action: string | ((formData: FormData) => void | Promise<void>)
  method?: 'post' | 'get'
  label?: string
  buttonLabel?: string
  /** The app's answer: "Code SPRING applied" or why it was refused. */
  message?: ReactNode
  /** `danger` shows the message as an error. */
  tone?: 'success' | 'danger'
  /** More hidden fields for this form: a CSRF token. */
  formFields?: ReactNode
}

export type OrderSummaryProps = {
  /** The app's rows, in order: "Subtotal", "Shipping", "Discount". The package adds nothing up. */
  rows: OrderSummaryRow[]
  /** The last row, set large: its label and the app's formatted amount. */
  total: { label: ReactNode; value: ReactNode }
  /** Under the total: "Taxes included". */
  note?: ReactNode
  /** The link to the app's checkout. */
  checkout?: { label: ReactNode; href: string }
  /** A field for a discount code in its own form. Keep it outside the cart's form (forms can't nest). */
  code?: OrderSummaryCode
  /** The summary's heading. Default 'Order summary'. */
  heading?: ReactNode
  /** The heading's level in the page's outline, 2 by default. */
  headingLevel?: 2 | 3
  /** Classes for the `<section>`, merged with its own. */
  className?: string
}

/**
 * An order's totals as the app works them out: its rows, the total, a note, a code field and the way to
 * checkout. For the cart (Cart's `summary`), the checkout page and the thank-you page. A description
 * list; it adds nothing up. Server-safe.
 */
export function OrderSummary({
  rows,
  total,
  note,
  checkout,
  code,
  heading = 'Order summary',
  headingLevel = 2,
  className,
}: OrderSummaryProps) {
  const failed = code?.tone === 'danger' && code.message != null && code.message !== ''
  return (
    <section
      data-slot="order-summary"
      className={cn('flex flex-col gap-5 rounded-box border border-line bg-surface p-5 sm:p-6', className)}
    >
      <Heading level={headingLevel} size="card">
        {heading}
      </Heading>
      <dl className="flex flex-col gap-3 text-body">
        {rows.map((row, i) => (
          <div key={i} className="flex flex-wrap items-baseline justify-between gap-x-4">
            <dt className="text-muted">{row.label}</dt>
            <dd className={cn('tabular-nums', row.tone === 'discount' ? 'text-success' : 'text-ink')}>
              {row.value}
            </dd>
          </div>
        ))}
        <div
          data-slot="order-total"
          className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-line pt-4 text-lead font-medium"
        >
          <dt className="text-ink">{total.label}</dt>
          <dd className="text-ink tabular-nums">{total.value}</dd>
        </div>
      </dl>
      {note ? <p className="-mt-2 text-small text-muted">{note}</p> : null}
      {code ? (
        <form
          data-slot="order-code"
          action={code.action}
          method={typeof code.action === 'string' ? (code.method ?? 'post') : undefined}
          className="flex flex-col gap-1.5"
        >
          {code.formFields}
          <div className="flex items-end gap-2">
            {/* the label wraps its input, so the pair needs no id (and the part no hook) */}
            <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-small font-medium text-ink">
              {code.label ?? 'Discount code'}
              <input
                name="code"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                aria-invalid={failed || undefined}
                className={cn(
                  'h-11 w-full min-w-0 rounded-control border border-line-strong bg-surface px-3 text-body font-normal text-ink',
                  'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus focus-visible:outline-solid',
                  failed && 'border-danger',
                )}
              />
            </label>
            <button type="submit" className={buttonVariants({ variant: 'secondary' })}>
              {code.buttonLabel ?? 'Apply'}
            </button>
          </div>
          <p
            role={failed ? 'alert' : 'status'}
            data-slot="order-code-message"
            className={cn('text-small font-medium empty:sr-only', failed ? 'text-danger' : 'text-success')}
          >
            {code.message}
          </p>
        </form>
      ) : null}
      {checkout ? (
        <a href={checkout.href} className={cn(buttonVariants({ variant: 'primary' }), 'w-full')}>
          {checkout.label}
        </a>
      ) : null}
    </section>
  )
}
