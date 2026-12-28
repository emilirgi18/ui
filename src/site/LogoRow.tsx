import type { ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'

export type LogoRowItem = {
  /** The company's name: the logo's text for screen readers. */
  name: string
  /**
   * The logo file's address, or an inline SVG element, shown in its own colours. Without one the
   * name is set as text in the cell, until the logo file arrives.
   */
  logo?: string | ReactNode
  href?: string
}

export type LogoRowProps = {
  /** A quiet line above the logos: "Teams that run on Komune". */
  label?: ReactNode
  /**
   * Up to eight in a row, up to 24 in a wall. The package ships no logos: they come from the page,
   * with the right to use them.
   */
  logos: LogoRowItem[]
  /**
   * `row`: boxed cells, four across from 768px. `wall`: no boxes, split by hairlines, six across from
   * 1024px, four from 768px, three from 640px, two below.
   */
  variant?: 'row' | 'wall'
  /** Classes for its root, merged with its own. */
  className?: string
}

/** Customers' logos in equal cells: a row of boxes, or a wall split by hairlines. Server-safe. */
export function LogoRow({ label, logos, variant = 'row', className }: LogoRowProps) {
  const wall = variant === 'wall'
  return (
    <div data-slot="logo-row" data-variant={variant} className={cn('flex flex-col gap-5', className)}>
      {label ? <p className="text-small font-medium text-muted">{label}</p> : null}
      <ul
        className={
          wall
            ? // each cell draws the lines above and before it; the wall clips those on its outer edges
              'grid grid-cols-2 overflow-hidden sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6'
            : 'grid grid-cols-2 gap-(--card-gap) sm:grid-cols-3 md:grid-cols-4'
        }
      >
        {logos.map((item) => {
          const mark =
            item.logo === undefined || item.logo === null ? (
              <span
                data-slot="logo-name"
                className="max-w-full text-center text-lead font-medium text-balance break-words text-ink"
              >
                {item.name}
              </span>
            ) : typeof item.logo === 'string' ? (
              <img
                src={item.logo}
                alt={item.name}
                loading="lazy"
                decoding="async"
                className="max-h-8 w-auto max-w-[70%] object-contain"
              />
            ) : (
              <span
                role="img"
                aria-label={item.name}
                className="flex max-h-8 max-w-[70%] [&>svg]:h-8 [&>svg]:w-auto"
              >
                {item.logo}
              </span>
            )
          const cell = wall
            ? 'grid h-24 place-items-center px-4'
            : 'grid h-20 place-items-center rounded-box border border-line bg-surface px-4'
          return (
            <li
              key={item.name}
              className={cn('min-w-0', wall && '-mt-px -ml-px border-t border-l border-line')}
            >
              {item.href ? (
                <a
                  href={item.href}
                  className={cn(
                    cell,
                    focusRing,
                    // the wall clips its outer edges, so its ring sits inside the cell
                    wall ? 'hover:bg-surface focus-ring:outline-offset-[-4px]' : 'hover:border-line-strong',
                  )}
                >
                  {mark}
                </a>
              ) : (
                <span className={cell}>{mark}</span>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
