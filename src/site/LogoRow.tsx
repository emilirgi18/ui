import type { ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'

export type LogoRowItem = {
  /** The company's name: the logo's text for screen readers. */
  name: string
  /** The logo file's address, or an inline SVG element. Shown in its own colours. */
  logo: string | ReactNode
  href?: string
}

export type LogoRowProps = {
  /** A quiet line above the logos: "Teams that run on Komune". */
  label?: ReactNode
  /** Up to eight. The package ships no logos: they come from the page, with the right to use them. */
  logos: LogoRowItem[]
  className?: string
}

/** Customers' logos in equal cells: four across from 768px, three from 640px, two below. Server-safe. */
export function LogoRow({ label, logos, className }: LogoRowProps) {
  return (
    <div data-slot="logo-row" className={cn('flex flex-col gap-5', className)}>
      {label ? <p className="text-small font-medium text-muted">{label}</p> : null}
      <ul className="grid grid-cols-2 gap-(--card-gap) sm:grid-cols-3 md:grid-cols-4">
        {logos.map((item) => {
          const mark =
            typeof item.logo === 'string' ? (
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
          const cell = 'grid h-20 place-items-center rounded-box border border-line bg-surface px-4'
          return (
            <li key={item.name} className="min-w-0">
              {item.href ? (
                <a href={item.href} className={cn(cell, 'hover:border-line-strong', focusRing)}>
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
