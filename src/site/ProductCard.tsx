import type { ReactNode } from 'react'
import { Badge } from '../data/Badge.js'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { Price, type PriceLabels } from './prices.js'
import { swatchFill } from './product-options.js'
import { Rating, type RatingProps } from './Rating.js'

/** `color`: any CSS colour; anything with `url(` or a backslash is drawn empty. */
export type ProductSwatch = { color: string; label: string }

export type ProductCardLabels = PriceLabels & {
  /** `{count}` is filled in. */
  colours?: { one: string; other: string }
}

export type ProductCardProps = {
  /** The product's page. The whole card is this one link, named by `name`. */
  href: string
  /** The product's name: the card's heading, and the link's name. */
  name: ReactNode
  /** The product's photo: its src, alt text, size and any other Photo prop. */
  photo: Omit<PhotoProps, 'frameClassName'>
  /** The app's formatted price: "€24.00", "from €9". */
  price: ReactNode
  /** The price before a reduction, struck through. */
  was?: ReactNode
  /** Short words over the photo: "New", "Sale", "Sold out". */
  badges?: string[]
  /** Shown small, "4.6 (128)", with the whole sentence for screen readers. */
  rating?: Omit<RatingProps, 'size' | 'href'>
  /** The colours it comes in: up to four dots and "{count} colours". */
  swatches?: ProductSwatch[]
  /** The photo's shape: `portrait` 4:5 (default), `square`, `landscape` 4:3. */
  ratio?: 'portrait' | 'square' | 'landscape'
  /** The name's outline level. */
  titleLevel?: 2 | 3 | 4
  /** The photo's `sizes`; a grid sets it for its columns. */
  sizes?: string
  /** How the colour dots are read out, for another language. */
  labels?: ProductCardLabels
  /** Classes for the card, merged with its own. */
  className?: string
}

const RATIO = { portrait: 'aspect-[4/5]', square: 'aspect-square', landscape: 'aspect-[4/3]' }
const COLOURS = { one: '{count} colour', other: '{count} colours' }

/**
 * One product in a grid: its photo, name, price, rating and colours. The name is the only link and
 * covers the card; the badges sit over the photo but come after the price when read. On hover the
 * photo zooms inside its frame (motion.css). Server-safe.
 */
export function ProductCard({
  href,
  name,
  photo,
  price,
  was,
  badges,
  rating,
  swatches,
  ratio = 'portrait',
  titleLevel = 3,
  sizes,
  labels,
  className,
}: ProductCardProps) {
  const colours = labels?.colours ?? COLOURS
  return (
    <article
      data-slot="product"
      className={cn(
        'relative flex min-w-0 flex-col gap-1.5 rounded-box',
        'has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-focus has-focus-visible:outline-solid',
        className,
      )}
    >
      <Heading level={titleLevel} size="card" className="text-body text-balance">
        <a href={href} className="outline-none after:absolute after:inset-0 after:content-['']">
          {name}
        </a>
      </Heading>
      <Price price={price} was={was} labels={labels} />
      {rating ? <Rating {...rating} size="sm" /> : null}
      {swatches?.length ? (
        <p data-slot="product-swatches" className="flex items-center gap-2 text-small text-muted">
          <span aria-hidden="true" className="flex gap-1">
            {swatches.slice(0, 4).map((swatch) => (
              <svg key={swatch.label} viewBox="0 0 12 12" className="size-3 shrink-0">
                <circle
                  cx="6"
                  cy="6"
                  r="5.5"
                  fill={swatchFill(swatch.color)}
                  className="stroke-line-strong"
                />
              </svg>
            ))}
          </span>
          {(swatches.length === 1 ? colours.one : colours.other).replace('{count}', String(swatches.length))}
        </p>
      ) : null}
      <div className="relative order-first mb-2.5">
        <Photo sizes={sizes} {...photo} frameClassName={cn('rounded-box', RATIO[ratio])} />
        {badges?.length ? (
          <p data-slot="product-badges" className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {badges.map((badge) => (
              <Badge key={badge} tone="neutral" variant="soft" size="sm" className="shadow-raised">
                {badge}
              </Badge>
            ))}
          </p>
        ) : null}
      </div>
    </article>
  )
}

export type ProductGridItem = ProductCardProps & { id: string }

export type ProductGridProps = {
  /** The products, in order: each a ProductCard's props and an id. */
  products: ProductGridItem[]
  /** Shown in place of the grid when there are no products. Nothing shows without it. */
  empty?: ReactNode
  /** The names' outline level: 2 right under the page's h1, 3 under a section's h2. */
  titleLevel?: 2 | 3 | 4
  /** Classes for the grid, merged with its own. */
  className?: string
}

/**
 * A shop's products: two across on phones, three from 768px, four from 1280px. A list; each card one
 * link. Pair it with TagFilter for categories. Server-safe.
 */
export function ProductGrid({ products, empty, titleLevel = 3, className }: ProductGridProps) {
  if (!products.length) {
    return empty ? (
      <div
        data-slot="product-grid"
        data-empty=""
        className={cn(
          'rounded-box border border-line px-6 py-12 text-center text-body text-muted',
          className,
        )}
      >
        {empty}
      </div>
    ) : null
  }
  return (
    <ul
      data-slot="product-grid"
      className={cn('grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4', className)}
    >
      {products.map(({ id, ...product }) => (
        <li key={id} className="flex min-w-0">
          <ProductCard
            titleLevel={titleLevel}
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
            {...product}
            className={cn('flex-1', product.className)}
          />
        </li>
      ))}
    </ul>
  )
}
