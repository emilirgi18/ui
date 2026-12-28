'use client'
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '../foundations/Button.js'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { fill } from '../lib/fill.js'
import { useHydrated } from '../lib/hydrated.js'
import { ActionSettled } from '../lib/action-settled.js'
import { Price, type PriceLabels } from './prices.js'
import { QuantityField, wholeNumber } from './quantity-field.js'

export type CartLine = {
  /** Posted as `line` beside its `quantity`, and as `remove` from its Remove button. */
  id: string
  name: string
  /** The product's page: the name links to it. */
  href?: string
  photo?: Omit<PhotoProps, 'frameClassName'>
  /** The chosen options as the app words them: ["Colour: Sage", "Size: M"]. */
  options?: readonly string[]
  /** One item's price, as the app formats it. */
  price: ReactNode
  was?: ReactNode
  /** The line's total, as the app works it out: "€48.00". */
  total?: ReactNode
  quantity: number
  /** The quantity's top: what is left, or 99. */
  maxQuantity?: number
}

/** Plain strings, so a server page can pass them. `{name}` is the line's name. */
export type CartLabels = PriceLabels & {
  quantity?: string
  remove?: string
  /** Remove's name for screen readers. */
  removeName?: string
  removing?: string
  update?: string
  empty?: string
  back?: string
}

export type CartProps = {
  /** The cart's lines, in order: each product, its options, price and quantity. */
  lines: readonly CartLine[]
  /**
   * Where the cart posts: a URL (a plain form post, which works before the page's script runs) or a
   * React action, which receives the `FormData`: pairs of `line` and `quantity` in order
   * (`getAll('line')` and `getAll('quantity')`), then `intent=update` from "Update cart" or `remove`
   * with a line's id from its Remove, and `formFields`. With a React action a changed quantity posts
   * by itself after a short pause, and "Update cart" hides. The package keeps no cart.
   */
  action: string | ((formData: FormData) => void | Promise<void>)
  /** For a URL action. */
  method?: 'post' | 'get'
  /** Hidden fields of your own, inside the form: a CSRF token. */
  formFields?: ReactNode
  /** Your answer after a post, announced: "Cart updated". */
  message?: ReactNode
  /** `danger` shows the message as an error. */
  tone?: 'success' | 'danger'
  /** An OrderSummary: beside the lines from 1024px, under them on phones. Not shown when empty. */
  summary?: ReactNode
  /** What shows with no lines. By default a heading and a link back to the shop (`shopHref`). */
  empty?: ReactNode
  /** Where the empty cart's link goes. Default '/'. */
  shopHref?: string
  /**
    Its words, for another language: the quantity, the remove and update buttons, the empty cart and the way
    back.
  */
  labels?: CartLabels
  /** Classes for its root, merged with its own. */
  className?: string
}

const LABELS = {
  quantity: 'Quantity for {name}',
  remove: 'Remove',
  removeName: 'Remove {name}',
  removing: 'Removing…',
  update: 'Update cart',
  empty: 'Your cart is empty',
  back: 'Back to the shop',
}

// how long a quantity rests before it posts by itself
const PAUSE = 600

/**
 * A cart as one form: a line per product with its photo, name, options, price, quantity, Remove and
 * total, then "Update cart"; your OrderSummary beside it. It posts to your action before and after
 * the page's script runs; the app works out the lines and totals and passes them back. With a React
 * action a quantity posts by itself 600 ms after the last change. After a Remove, focus goes to the
 * next line's quantity (or the last line's, or the empty cart's heading) once the new lines arrive.
 * Client part.
 */
export function Cart({
  lines,
  action,
  method = 'post',
  formFields,
  message,
  tone = 'success',
  summary,
  empty,
  shopHref = '/',
  labels,
  className,
}: CartProps) {
  const l = { ...LABELS, ...labels }
  const hydrated = useHydrated()
  // a URL action would load a new page mid-change, so only a React action posts by itself
  const auto = hydrated && typeof action === 'function'
  const root = useRef<HTMLDivElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const update = useRef<HTMLButtonElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // the quantities as typed, back to the app's when its lines change
  const fromLines = () => Object.fromEntries(lines.map((line) => [line.id, line.quantity]))
  const [quantities, setQuantities] = useState(fromLines)
  const [seen, setSeen] = useState(lines)
  const [removing, setRemoving] = useState<string | null>(null)
  if (seen !== lines) {
    setSeen(lines)
    setQuantities(fromLines())
    setRemoving(null)
  }

  // a line's quantity input, found by its id as written (no selector built from it)
  const quantityOf = (id: string) =>
    [...(root.current?.querySelectorAll<HTMLElement>('[data-slot="cart-line"]') ?? [])]
      .find((el) => el.dataset.line === id)
      ?.querySelector<HTMLInputElement>('input[name="quantity"]')

  // after a Remove: which line went, and where it was
  const removed = useRef<{ id: string; index: number } | null>(null)
  useEffect(() => {
    const gone = removed.current
    if (!gone || lines.some((line) => line.id === gone.id)) return
    removed.current = null
    const next = lines[Math.min(gone.index, lines.length - 1)]
    // the next line's quantity, or the empty cart's heading (or the empty cart itself, without one)
    const empty = root.current?.querySelector<HTMLElement>('[data-slot="cart-empty"]')
    const target = next
      ? quantityOf(next.id)
      : (empty?.querySelector<HTMLElement>(':is(h1, h2, h3, h4, h5, h6)') ?? empty)
    if (target && !next && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target?.focus()
  }, [lines])

  function schedule() {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      if (update.current) form.current?.requestSubmit(update.current)
    }, PAUSE)
  }

  // What the visitor typed before the page's script ran. React keeps it in the fields while it
  // hydrates, but the next render would put each back to the app's quantity, so it is taken once,
  // here; with a React action it then posts after the pause, as a change would.
  useLayoutEffect(() => {
    const typed: Record<string, number> = {}
    for (const line of lines) {
      const n = wholeNumber(quantityOf(line.id)?.value)
      if (n !== null && n !== Math.min(line.quantity, line.maxQuantity ?? 99)) typed[line.id] = n
    }
    if (!Object.keys(typed).length) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reads the DOM: what was typed before the script
    setQuantities((was) => ({ ...was, ...typed }))
    if (typeof action === 'function') schedule()
    // once, as the page's script takes over; after that every change comes through the fields
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  const settled = useCallback(() => setRemoving(null), [])

  function change(id: string, quantity: number) {
    setQuantities((was) => ({ ...was, [id]: quantity }))
    if (auto) schedule()
  }

  const failed = tone === 'danger' && message != null && message !== ''
  const name = (template: string, line: CartLine) => fill(template, { name: line.name })

  if (!lines.length) {
    return (
      <div ref={root} data-slot="cart" className={className}>
        <div data-slot="cart-empty" className="flex flex-col items-start gap-4">
          {empty ?? (
            <>
              <Heading level={2} size="h3">
                {l.empty}
              </Heading>
              <a
                href={shopHref}
                className={cn('link-underline touch-target rounded-[2px] text-body text-ink', focusRing)}
              >
                {l.back}
              </a>
            </>
          )}
        </div>
        {/* a Remove's answer stays announced when the cart empties */}
        <p
          role={failed ? 'alert' : 'status'}
          data-slot="cart-message"
          className={cn('mt-4 text-small font-medium empty:sr-only', failed ? 'text-danger' : 'text-success')}
        >
          {message}
        </p>
      </div>
    )
  }

  return (
    <div
      ref={root}
      data-slot="cart"
      className={cn(
        'grid gap-y-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start lg:gap-x-(--gutter)',
        className,
      )}
    >
      <form
        ref={form}
        data-slot="cart-form"
        action={action}
        method={typeof action === 'string' ? method : undefined}
        // React resets a form after its action runs; React Aria would then put each quantity back to
        // the one it started with and post again. The app's new lines set them instead.
        onResetCapture={(event) => event.preventDefault()}
        // any post (Enter in a quantity, Remove) takes the place of a waiting timed one
        onSubmitCapture={() => clearTimeout(timer.current)}
        className="flex min-w-0 flex-col"
      >
        {/* first in the form, so Enter in a quantity updates rather than removing the first line;
            also the timed post's submitter */}
        <button ref={update} type="submit" name="intent" value="update" hidden tabIndex={-1} />
        {formFields}
        <ActionSettled onSettle={settled} />
        <ul className="flex flex-col border-t border-line">
          {lines.map((line, index) => (
            <li
              key={line.id}
              data-slot="cart-line"
              data-line={line.id}
              // the photo's column is in px: it needn't grow with the text. A line under 16rem wide (large
              // text on a small phone) gives the quantity row the whole width and the total its own row
              className="@container grid grid-cols-[64px_minmax(0,1fr)] gap-x-4 gap-y-3 border-b border-line py-6 sm:grid-cols-[96px_minmax(0,1fr)]"
            >
              <div className="row-span-2 @max-[16rem]:row-span-1">
                {line.photo ? (
                  <Photo sizes="96px" {...line.photo} frameClassName="aspect-square rounded-[8px]" />
                ) : null}
              </div>
              <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-4 @max-[16rem]:grid-cols-1">
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="text-body font-medium break-words text-ink">
                    {line.href ? (
                      <a
                        href={line.href}
                        className={cn('link-underline touch-target rounded-[2px]', focusRing)}
                      >
                        {line.name}
                      </a>
                    ) : (
                      line.name
                    )}
                  </p>
                  {line.options?.length ? (
                    <p className="text-small text-muted">{line.options.join(' · ')}</p>
                  ) : null}
                  <Price price={line.price} was={line.was} labels={l} className="text-small" />
                </div>
                {line.total !== undefined ? (
                  <p
                    data-slot="cart-line-total"
                    className="text-body font-medium text-ink tabular-nums @max-[16rem]:mt-1"
                  >
                    {line.total}
                  </p>
                ) : null}
              </div>
              <div className="col-start-2 flex flex-wrap items-center gap-x-4 gap-y-2 @max-[16rem]:col-span-2 @max-[16rem]:col-start-1">
                {/* `line` just before its `quantity`, so the two lists pair up in the post */}
                <input type="hidden" name="line" value={line.id} />
                <QuantityField
                  label={name(l.quantity, line)}
                  hideLabel
                  value={quantities[line.id] ?? line.quantity}
                  onChange={(quantity) => change(line.id, quantity)}
                  maxValue={line.maxQuantity ?? 99}
                />
                <button
                  type="submit"
                  name="remove"
                  value={line.id}
                  aria-label={removing === line.id ? l.removing : name(l.removeName, line)}
                  // while it runs the button stays (and keeps focus) but does nothing
                  aria-disabled={removing === line.id || undefined}
                  onClick={(event) => {
                    if (removing === line.id) return event.preventDefault()
                    removed.current = { id: line.id, index }
                    if (typeof action === 'function') setRemoving(line.id)
                  }}
                  className={cn(
                    'min-h-11 cursor-pointer rounded-[2px] text-small text-muted underline decoration-1 underline-offset-4 hover:text-ink aria-disabled:cursor-default aria-disabled:no-underline',
                    focusRing,
                  )}
                >
                  {removing === line.id ? l.removing : l.remove}
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="flex flex-col items-start gap-3 pt-6">
          {auto ? null : (
            <Button type="submit" name="intent" value="update" variant="secondary">
              {l.update}
            </Button>
          )}
          <p
            role={failed ? 'alert' : 'status'}
            data-slot="cart-message"
            className={cn('text-small font-medium empty:sr-only', failed ? 'text-danger' : 'text-success')}
          >
            {message}
          </p>
        </div>
      </form>
      {summary ? (
        <div
          data-slot="cart-summary"
          className="min-w-0 lg:sticky lg:top-[calc(var(--nav,72px)+var(--announce,0px)+24px)]"
        >
          {summary}
        </div>
      ) : null}
    </div>
  )
}
