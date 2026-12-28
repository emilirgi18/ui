import { Badge } from '../data/Badge.js'
import { buttonProps } from '../foundations/buttonStyles.js'
import { cn } from '../lib/cn.js'
import { fill } from '../lib/fill.js'
import { CardIcon } from '../lib/icons.js'
import { safeHref } from '../lib/safe-href.js'

export type PaymentMethodLabels = {
  /** `{brand}` and `{last4}`. */
  card: string
  /** `{date}` is the expiry as the app writes it. */
  expires: string
  expired: string
  update: string
}

const LABELS: PaymentMethodLabels = {
  card: '{brand} ending {last4}',
  expires: 'Expires {date}',
  expired: 'Expired',
  update: 'Update',
}

export type PaymentMethodProps = {
  /** The card's brand as the payment provider names it: "Visa". */
  brand: string
  /** The last four digits, from the provider: the package never sees a card number. */
  last4: string
  /** The expiry as the app writes it: "04/28". */
  expires?: string
  /** Marks the card as expired, beside its expiry. */
  expired?: boolean
  /** The app's page (or the provider's) for a new card. */
  updateHref?: string
  /** Its words, for another language: the card line, the expiry, the expired mark and the update link. */
  labels?: Partial<PaymentMethodLabels>
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * The card on file, as text (ADR-022 §8): "Visa ending 4242, expires 04/28" and the app's Update
 * link. Card fields belong to the payment provider's own page or script. Server-safe.
 */
export function PaymentMethod({
  brand,
  last4,
  expires,
  expired,
  updateHref,
  labels,
  className,
}: PaymentMethodProps) {
  const text = { ...LABELS, ...labels }
  return (
    <div
      data-slot="payment-method"
      className={cn(
        'flex flex-wrap items-center gap-x-4 gap-y-3 rounded-box border border-line bg-surface p-4',
        className,
      )}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-control bg-surface-2 text-ink">
        <CardIcon className="size-5" />
      </span>
      <div className="flex min-w-0 flex-1 basis-40 flex-col gap-0.5">
        <p className="text-body font-medium text-ink">{fill(text.card, { brand, last4 })}</p>
        {expires || expired ? (
          <p className="flex flex-wrap items-center gap-2 text-small text-muted">
            {expires ? fill(text.expires, { date: expires }) : null}
            {expired ? (
              <Badge tone="danger" size="sm">
                {text.expired}
              </Badge>
            ) : null}
          </p>
        ) : null}
      </div>
      {updateHref ? (
        <a href={safeHref(updateHref)} {...buttonProps({ variant: 'secondary', size: 'sm' })}>
          {text.update}
        </a>
      ) : null}
    </div>
  )
}
