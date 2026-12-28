import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { CartIcon } from '../lib/icons.js'

/** `{count}` is filled in; `empty` names the link when the cart has nothing in it. */
export type CartLinkLabels = {
  empty?: string
  count?: { one: string; other: string }
}

export type CartLinkProps = {
  /** The cart page. */
  href: string
  /** How many items the app's cart holds. Shown from 1, as "99+" above 99. */
  count: number
  /** Its words, for another language: how an empty cart and the count are read out. */
  labels?: CartLinkLabels
  /** Classes for the link, merged with its own. */
  className?: string
}

const COUNT = { one: 'Cart, {count} item', other: 'Cart, {count} items' }

/**
 * A cart icon link with the number of items, named "Cart, 2 items". For SiteHeader's `end` or a page's
 * own header. It shows what it is given and announces nothing: the add-to-cart result does that.
 * Server-safe.
 */
export function CartLink({ href, count, labels, className }: CartLinkProps) {
  const forms = labels?.count ?? COUNT
  const name =
    count > 0
      ? (new Intl.PluralRules().select(count) === 'one' ? forms.one : forms.other).replace(
          '{count}',
          String(count),
        )
      : (labels?.empty ?? 'Cart')
  return (
    <a
      href={href}
      data-slot="cart-link"
      className={cn(
        'relative inline-grid size-11 shrink-0 place-items-center rounded-[4px] text-ink hover:bg-surface-2',
        focusRing,
        className,
      )}
    >
      <CartIcon className="size-5" />
      <span className="sr-only">{name}</span>
      {count > 0 ? (
        <span
          aria-hidden="true"
          data-slot="cart-count"
          className="absolute top-0.5 right-0 grid h-5 min-w-5 place-items-center rounded-full bg-action px-1 text-label leading-none font-medium text-action-ink tabular-nums"
        >
          {count > 99 ? '99+' : count}
        </span>
      ) : null}
    </a>
  )
}
