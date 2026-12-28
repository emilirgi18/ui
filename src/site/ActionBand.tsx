import type { ReactNode } from 'react'
import { Heading, Text } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

export type ActionBandProps = {
  /** The heading's id, for the Section's aria-labelledby when the band is the section. */
  id?: string
  /** What to do, in a few words: "Book a workshop seat". */
  title: ReactNode
  /** One line under it. */
  line?: ReactNode
  /** One or two buttons: a ButtonRow. */
  actions: ReactNode
  /** 2 when the band is a section of its own, 3 inside a section under its heading. */
  level?: 2 | 3
  /** `surface`: a raised panel. `brand`: the panel on the brand colour (`.ground-brand`). */
  ground?: 'surface' | 'brand'
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * A call to action in the middle of a page: a rounded panel on the columns with a title, a line and
 * one or two buttons, the buttons on the right from 1024px. Inside a Section. Server-safe.
 */
export function ActionBand({
  id,
  title,
  line,
  actions,
  level = 2,
  ground = 'surface',
  className,
}: ActionBandProps) {
  return (
    <div
      data-slot="action-band"
      data-ground={ground}
      className={cn(
        'grid gap-8 rounded-panel p-8 sm:p-12 lg:grid-cols-12 lg:items-end lg:gap-x-(--gutter) lg:p-16',
        ground === 'brand' ? 'ground-brand' : 'border border-line bg-surface',
        className,
      )}
    >
      <div className="flex flex-col gap-3 lg:col-span-7">
        <Heading level={level} id={id} size={level === 2 ? 'h2' : 'h3'} className="text-balance">
          {title}
        </Heading>
        {line ? (
          <Text size="lead" measure>
            {line}
          </Text>
        ) : null}
      </div>
      <div className="flex lg:col-span-5 lg:justify-end">{actions}</div>
    </div>
  )
}
