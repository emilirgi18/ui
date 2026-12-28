'use client'
import { useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import { Radio, RadioGroup } from 'react-aria-components'
import { FieldLabel } from '../forms/Field.js'
import { Button } from '../foundations/Button.js'
import { Photo } from '../foundations/Photo.js'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { fill } from '../lib/fill.js'
import { useHydrated } from '../lib/hydrated.js'
import { tabStopBeforeScript } from '../lib/radio-tab.js'
import type { GalleryPhoto } from './Gallery.js'
import { PHOTO_DIALOG_LABELS, PhotoDialog, type PhotoDialogLabels } from './photo-dialog.js'
import { Price, type PriceLabels } from './prices.js'
import {
  chosenVariant,
  firstChoice,
  moveTo,
  photosFor,
  swatchFill,
  valueState,
  type ProductChoice,
  type ProductOption,
  type ProductOptionValue,
  type ProductVariant,
  type ValueState,
} from './product-options.js'
import { QuantityField, wholeNumber } from './quantity-field.js'
import { Rating, type RatingProps } from './Rating.js'
import { ScrollRow } from './ScrollRow.js'

/** A Gallery photo, and the option value it shows (`sage`): it shows while that value is chosen. */
export type ProductPhoto = GalleryPhoto & { value?: string }

/** Plain strings, so a server page can pass them. Counts take `{count}`; `changed` takes `{option}` and `{value}`. */
export type ProductHeaderLabels = PriceLabels &
  PhotoDialogLabels & {
    /** Names the photo row on phones: `{name}` is the product's. */
    photos?: string
    open?: string
    add?: string
    adding?: string
    soldOut?: string
    notAvailable?: string
    left?: { one: string; other: string }
    changed?: string
    quantity?: string
  }

export type ProductHeaderProps = {
  /** Posted as `product`. */
  id: string
  /** The page's h1. */
  name: string
  /** The app's string: "€38.00". A chosen variant's own price replaces it. */
  price: ReactNode
  /** The price before a sale, struck through: "€48.00". */
  was?: ReactNode
  /** The product's rating, as a Rating takes it: the score, the count and a link to the reviews. */
  rating?: RatingProps
  /** The product's photos, in order; the first is the large one. */
  photos: readonly ProductPhoto[]
  /** The photos' shape. */
  ratio?: 'portrait' | 'square' | 'landscape'
  /** The choices a buyer makes (size, colour), each with its values. */
  options?: readonly ProductOption[]
  /** Each combination of options: its id, and its own price, sale price or stock. */
  variants?: readonly ProductVariant[]
  /** The first choice; otherwise the first variant in stock. */
  defaultOptions?: ProductChoice
  /** The quantity's top, lowered to a variant's `left`. */
  maxQuantity?: number
  /**
   * Where Add to cart posts: a URL (a plain form post, which works before the page's script runs) or
   * a React action, which receives the `FormData`: `product`, each option by its `name`, `quantity`,
   * `variant` once the page runs, and `formFields`. The package keeps no cart.
   */
  action: string | ((formData: FormData) => void | Promise<void>)
  /** For a URL action. */
  method?: 'post' | 'get'
  /** Hidden fields of your own, inside the form: a CSRF token. */
  formFields?: ReactNode
  /** Your answer after a post, under the button and announced: "Added to your cart" with a link. */
  message?: ReactNode
  /** `danger` shows the message as an error. */
  tone?: 'success' | 'danger'
  /** A small line under the button: "Free delivery over €50". */
  note?: ReactNode
  /** The description, under the note. */
  children?: ReactNode
  /**
    Its words, for another language: the photos and their dialog, the prices, the stock lines, the quantity
    and the add button.
  */
  labels?: ProductHeaderLabels
  /** Classes for its root, merged with its own. */
  className?: string
}

const LABELS = {
  ...PHOTO_DIALOG_LABELS,
  photos: 'Photos of {name}',
  open: 'Open larger',
  add: 'Add to cart',
  adding: 'Adding…',
  soldOut: 'Sold out',
  notAvailable: 'Not available',
  left: { one: 'Only {count} left', other: 'Only {count} left' },
  changed: '{option} changed to {value}',
  quantity: 'Quantity',
}

const RATIO = { portrait: 'aspect-[4/5]', square: 'aspect-square', landscape: 'aspect-[4/3]' }
// the main photo's widest, so its height fits the room under the header
const FIT = {
  portrait: 'lg:max-w-[calc(var(--room)*0.8)]',
  square: 'lg:max-w-(--room)',
  landscape: 'lg:max-w-[calc(var(--room)*4/3)]',
}
// one size for the phone row and the wide screen's main photo, so a browser picks one file for both
const SIZES = '(min-width: 1024px) 50vw, 88vw'

/**
 * One product's first screen: its photos, name, rating and price, its options and Add to cart. The
 * form posts to your action before and after the page's script runs; the package keeps no cart.
 * Under 1024px the photos are a row you scroll; from 1024px a main photo with thumbnails, kept in
 * view while the details scroll, and "Open larger" opens the photos in a dialog. Options are radio
 * groups that are never disabled: a value the other choices don't make is marked "Not available",
 * and choosing it moves them to the first combination that has it, which the status line says.
 * Under a SiteHeader, give it the `below-header` class from site.css, so the fixed header does not
 * cover its photos. Client part.
 */
export function ProductHeader({
  id,
  name,
  price,
  was,
  rating,
  photos,
  ratio = 'portrait',
  options = [],
  variants = [],
  defaultOptions,
  maxQuantity = 99,
  action,
  method = 'post',
  formFields,
  message,
  tone = 'success',
  note,
  children,
  labels,
  className,
}: ProductHeaderProps) {
  const l = { ...LABELS, ...labels }
  const hydrated = useHydrated()
  const [chosen, setChosen] = useState(() => firstChoice(options, variants, defaultOptions))
  const [moved, setMoved] = useState('')
  const [quantity, setQuantity] = useState(1)

  const variant = variants.length ? chosenVariant(variants, chosen) : undefined
  // with variants, a choice none of them makes can't be bought
  const missing = variants.length > 0 && !variant
  const soldOut = variant?.soldOut === true
  const max = Math.max(1, Math.min(maxQuantity, variant?.left ?? maxQuantity))

  // the status line: "Size changed to L. Fit changed to Loose."
  const movedWords = (next: ProductChoice, keys: readonly string[]) =>
    [...new Set(keys)]
      .map((key) => {
        const o = options.find((x) => x.name === key)
        const v = o?.values.find((x) => x.id === next[key])
        return o && v ? fill(l.changed, { option: o.label, value: v.label }) : ''
      })
      .filter(Boolean)
      .join('. ')

  function choose(option: string, value: string) {
    const next = moveTo(variants, chosen, option, value)
    setChosen(next.chosen)
    setMoved(movedWords(next.chosen, next.moved))
  }

  // What the visitor chose and typed before the page's script ran. React keeps it in the form while
  // it hydrates, but the next render would put every input back to this state, so it is taken once,
  // here, as though chosen now (a value the others don't make moves them, and the line says so).
  const form = useRef<HTMLFormElement>(null)
  useLayoutEffect(() => {
    const el = form.current
    if (!el) return
    let next = chosen
    const keys: string[] = []
    // only what the visitor changed: a radio still on the server's choice moves nothing back
    for (const input of el.querySelectorAll<HTMLInputElement>('input[type="radio"]:checked')) {
      const option = options.find((o) => o.name === input.name)
      if (
        !option ||
        chosen[option.name] === input.value ||
        !option.values.some((v) => v.id === input.value)
      ) {
        continue
      }
      const step = moveTo(variants, next, option.name, input.value)
      next = step.chosen
      keys.push(...step.moved)
    }
    if (next !== chosen) {
      setChosen(next)
      setMoved(movedWords(next, keys))
    }
    const typed = wholeNumber(el.querySelector<HTMLInputElement>('input[name="quantity"]')?.value)
    if (typed !== null && typed !== quantity) setQuantity(typed)
    // once, as the page's script takes over; after that every change comes through the inputs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const shown = photosFor(photos, chosen)
  const failed = tone === 'danger' && message != null && message !== ''
  const left = variant?.left
  const plural = (forms: { one: string; other: string }, count: number) =>
    (new Intl.PluralRules().select(count) === 'one' ? forms.one : forms.other).replace(
      '{count}',
      String(count),
    )

  return (
    <div
      data-slot="product-header"
      className={cn(
        'grid gap-y-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-start lg:gap-x-(--gutter)',
        className,
      )}
    >
      <ProductPhotos photos={shown} name={name} ratio={ratio} labels={l} />
      <div data-slot="product-details" className="flex min-w-0 flex-col gap-8">
        <div className="flex flex-col gap-3">
          <Heading level={1} size="h2">
            {name}
          </Heading>
          {rating ? <Rating {...rating} /> : null}
          <Price
            price={variant?.price ?? price}
            was={variant?.price !== undefined ? variant.was : was}
            size="lead"
            labels={l}
          />
        </div>
        <form
          ref={form}
          data-slot="product-form"
          action={action}
          method={typeof action === 'string' ? method : undefined}
          // React resets a form after its action runs, and React Aria would then put every option
          // back to its first value: the visitor's choice stays
          onResetCapture={(event) => event.preventDefault()}
          className="flex flex-col gap-6"
        >
          <input type="hidden" name="product" value={id} />
          {/* before the page runs, the app works the variant out from the options */}
          {hydrated && variant ? <input type="hidden" name="variant" value={variant.id} /> : null}
          {formFields}
          {options.map((option) => (
            <OptionGroup
              key={option.name}
              option={option}
              value={chosen[option.name]}
              stateOf={(value) => valueState(variants, chosen, option.name, value)}
              onChange={(value) => choose(option.name, value)}
              beforeScript={!hydrated}
              labels={l}
            />
          ))}
          <p role="status" data-slot="product-moved" className="-mt-3 text-small text-muted empty:sr-only">
            {moved ? `${moved}.` : ''}
          </p>
          <div className="flex flex-col gap-3">
            {left !== undefined && !soldOut ? (
              <p data-slot="product-left" className="text-small font-medium text-ink">
                {plural(l.left, left)}
              </p>
            ) : null}
            <div className="flex flex-wrap items-end gap-3">
              <QuantityField label={l.quantity} value={quantity} onChange={setQuantity} maxValue={max} />
              <AddButton
                unavailable={soldOut ? l.soldOut : missing ? l.notAvailable : null}
                add={l.add}
                adding={l.adding}
              />
            </div>
            {note ? <p className="text-small text-muted">{note}</p> : null}
            <p
              role={failed ? 'alert' : 'status'}
              data-slot="product-message"
              className={cn('text-small font-medium empty:sr-only', failed ? 'text-danger' : 'text-success')}
            >
              {message}
            </p>
          </div>
        </form>
        {children ? (
          <div data-slot="product-description" className="flex flex-col gap-4 text-body text-ink">
            {children}
          </div>
        ) : null}
      </div>
    </div>
  )
}

/**
 * Add to cart, or a disabled "Sold out" or "Not available". While a React action runs it keeps its
 * place and width, shows a spinner and is named "Adding…".
 */
function AddButton({
  unavailable,
  add,
  adding,
}: {
  unavailable: string | null
  add: string
  adding: string
}) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" isDisabled={unavailable !== null} isPending={pending} className="flex-[1_1_12rem]">
      {unavailable ?? (pending ? adding : add)}
    </Button>
  )
}

type OptionGroupProps = {
  option: ProductOption
  value: string | undefined
  stateOf: (value: string) => ValueState
  onChange: (value: string) => void
  /** Until the page's script runs, the look follows the native radios (see `BEFORE_SCRIPT`). */
  beforeScript: boolean
  labels: typeof LABELS
}

// Before the page's script runs, React Aria's `data-selected` and `data-focus-visible` stay where the
// server put them: the choice and the focus ring follow the native radio instead.
const BEFORE_SCRIPT = {
  button:
    'has-checked:border-ink has-checked:shadow-[inset_0_0_0_1px_var(--color-ink)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus has-focus-visible:outline-solid',
  swatch:
    'has-focus-visible:outline-2 has-focus-visible:outline-offset-0 has-focus-visible:outline-focus has-focus-visible:outline-solid',
  ring: 'group-has-checked/swatch:stroke-ink',
}

function OptionGroup({ option, value, stateOf, onChange, beforeScript, labels }: OptionGroupProps) {
  const swatch = option.kind === 'swatch'
  const current = option.values.find((v) => v.id === value)
  const mark = (state: ValueState) =>
    state === 'sold-out' ? labels.soldOut : state === 'not-available' ? labels.notAvailable : ''
  return (
    <RadioGroup
      data-slot="product-option"
      name={option.name}
      orientation="horizontal"
      value={value ?? null}
      onChange={onChange}
      className="flex flex-col gap-2"
    >
      <FieldLabel>
        {option.label}
        {swatch && current ? (
          // the chosen swatch's name, which its colour alone doesn't say; the radio reads it out
          <span aria-hidden="true" className="font-normal text-muted">
            : {current.label}
          </span>
        ) : null}
      </FieldLabel>
      <div className={cn('flex flex-wrap', swatch ? 'gap-1' : 'gap-2')}>
        {option.values.map((v) => {
          const state = stateOf(v.id)
          const said = mark(state)
          return swatch ? (
            <Swatch key={v.id} value={v} state={state} said={said} beforeScript={beforeScript} />
          ) : (
            <Radio
              key={v.id}
              value={v.id}
              data-state={state}
              render={tabStopBeforeScript(!beforeScript)}
              className={cn(
                'grid min-h-11 min-w-11 cursor-pointer place-items-center rounded-[8px] border border-line-strong bg-bg px-4 text-body text-ink',
                'outline-none hovered:border-ink',
                beforeScript
                  ? BEFORE_SCRIPT.button
                  : 'data-selected:border-ink data-selected:shadow-[inset_0_0_0_1px_var(--color-ink)] data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus data-focus-visible:outline-solid',
                state !== 'available' && 'text-muted line-through decoration-1',
              )}
            >
              {v.label}
              {said ? <span className="sr-only">, {said}</span> : null}
            </Radio>
          )
        })}
      </div>
    </RadioGroup>
  )
}

/** A round colour with a ring, crossed out when it can't be bought with the other choices. */
function Swatch({
  value,
  state,
  said,
  beforeScript,
}: {
  value: ProductOptionValue
  state: ValueState
  said: string
  beforeScript: boolean
}) {
  return (
    <Radio
      value={value.id}
      data-state={state}
      render={tabStopBeforeScript(!beforeScript)}
      className={cn(
        'group/swatch grid size-11 cursor-pointer place-items-center rounded-full outline-none',
        beforeScript
          ? BEFORE_SCRIPT.swatch
          : 'data-focus-visible:outline-2 data-focus-visible:outline-offset-0 data-focus-visible:outline-focus data-focus-visible:outline-solid',
      )}
    >
      <span className="sr-only">
        {value.label}
        {said ? `, ${said}` : ''}
      </span>
      {/* the ring shows the choice; the swatch's own edge (line-strong) keeps a white or near-white
          colour visible on the ground; the colour is an SVG fill, so no inline style */}
      <svg viewBox="0 0 40 40" aria-hidden="true" className="size-10">
        <circle
          cx="20"
          cy="20"
          r="18.5"
          className={cn(
            'fill-none stroke-transparent stroke-2 group-data-hovered/swatch:stroke-line-strong',
            beforeScript ? BEFORE_SCRIPT.ring : 'group-data-selected/swatch:stroke-ink',
          )}
        />
        <circle cx="20" cy="20" r="14" fill={swatchFill(value.color)} className="stroke-line-strong" />
        {state !== 'available' ? (
          <line x1="10" y1="30" x2="30" y2="10" className="stroke-ink stroke-[1.5]" strokeLinecap="round" />
        ) : null}
      </svg>
    </Radio>
  )
}

type PhotosProps = {
  photos: readonly ProductPhoto[]
  name: string
  ratio: keyof typeof RATIO
  labels: typeof LABELS
}

/**
 * The photo row on phones and the main photo with thumbnails from 1024px. Each is a link to its
 * large file, so it works without script; with script the row and the main photo open the dialog,
 * and a thumbnail shows its photo as the main one.
 */
function ProductPhotos({ photos, name, ratio, labels }: PhotosProps) {
  const [current, setCurrent] = useState(0)
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  // a new set of photos (another colour) starts at its first
  const key = photos.map((p) => p.id).join(' ')
  const [shownKey, setShownKey] = useState(key)
  if (shownKey !== key) {
    setShownKey(key)
    setCurrent(0)
  }
  const main = useRef<HTMLAnchorElement>(null)
  const tiles = useRef<(HTMLAnchorElement | null)[]>([])
  const opener = useRef<'main' | 'row'>('main')
  const at = Math.min(current, photos.length - 1)
  const mainPhoto = photos[at]

  function plain(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0) return false
    return !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
  }

  function openAt(event: MouseEvent<HTMLAnchorElement>, from: 'main' | 'row', i: number) {
    if (!plain(event)) return
    event.preventDefault()
    opener.current = from
    setIndex(i)
    setOpen(true)
  }

  if (!mainPhoto) return <div data-slot="product-photos" />
  const photo = ({ id: _id, full: _full, value: _value, sizes, ...rest }: ProductPhoto) => ({
    ...rest,
    sizes: sizes ?? SIZES,
  })

  const tile = (p: ProductPhoto, i: number) => (
    <a
      key={p.id}
      ref={(node) => {
        tiles.current[i] = node
      }}
      href={p.full}
      data-slot="product-photo-tile"
      onClick={(event) => openAt(event, 'row', i)}
      className={cn('block rounded-box', focusRing)}
    >
      <Photo {...photo(p)} priority={i === 0} frameClassName={cn('rounded-box', RATIO[ratio])} />{' '}
      <span className="sr-only">{labels.open}</span>
    </a>
  )

  return (
    <div
      data-slot="product-photos"
      className="min-w-0 lg:sticky lg:top-[calc(var(--nav,72px)+var(--announce,0px)+24px)]"
    >
      <div className="lg:hidden">
        {photos.length > 1 ? (
          <ScrollRow
            label={fill(labels.photos, { name })}
            itemSize="wide"
            labels={{ previous: labels.previous, next: labels.next }}
          >
            {photos.map(tile)}
          </ScrollRow>
        ) : (
          tile(mainPhoto, 0)
        )}
      </div>
      {/* the room under the header: the main photo is never taller, so the column stays in view */}
      <div className="hidden gap-3 lg:flex lg:[--room:calc(100svh-var(--nav,72px)-var(--announce,0px)-48px)]">
        {photos.length > 1 ? (
          // padding: the current thumbnail's ring and the focus ring stay inside the scrolling list
          <ul
            data-slot="product-thumbs"
            className="flex max-h-(--room) w-20 shrink-0 flex-col gap-3 overflow-y-auto p-1"
          >
            {photos.map((p, i) => (
              <li key={p.id}>
                <a
                  href={p.full}
                  data-slot="product-thumb"
                  aria-current={i === at ? 'true' : undefined}
                  onClick={(event) => {
                    if (!plain(event)) return
                    event.preventDefault()
                    setCurrent(i)
                  }}
                  className={cn(
                    'block rounded-[8px] ring-offset-2 ring-offset-bg aria-[current=true]:ring-2 aria-[current=true]:ring-ink',
                    focusRing,
                  )}
                >
                  <Photo {...photo(p)} sizes="72px" frameClassName={cn('rounded-[8px]', RATIO[ratio])} />
                </a>
              </li>
            ))}
          </ul>
        ) : null}
        <a
          ref={main}
          href={mainPhoto.full}
          data-slot="product-photo-main"
          onClick={(event) => openAt(event, 'main', at)}
          className={cn('block min-w-0 flex-1 rounded-box', FIT[ratio], focusRing)}
        >
          <Photo
            key={mainPhoto.id}
            {...photo(mainPhoto)}
            priority
            frameClassName={cn('rounded-box', RATIO[ratio])}
          />{' '}
          <span className="sr-only">{labels.open}</span>
        </a>
      </div>
      <PhotoDialog
        photos={photos}
        isOpen={open}
        onOpenChange={(next) => {
          setOpen(next)
          // closing leaves the photo last shown as the main one
          if (!next) setCurrent(index)
        }}
        index={index}
        onIndexChange={setIndex}
        restoreFocus={() => (opener.current === 'main' ? main.current : (tiles.current[index] ?? null))}
        labels={labels}
      />
    </div>
  )
}
