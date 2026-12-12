import type { ReactNode } from 'react'
import { Card } from '../data/Card.js'
import { LinkCard } from '../data/LinkCard.js'
import { Col, Grid, type Cols, type Responsive } from '../foundations/Grid.js'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

export type FeatureItem = {
  id: string
  title: ReactNode
  text?: ReactNode
  /** A small mark above the title: an IconTile, or an icon. */
  icon?: ReactNode
  /** A picture above the title instead: a Photo, an AppFrame, a piece of the product's UI. */
  visual?: ReactNode
  /** Makes the whole card one link. */
  href?: string
}

export type FeatureGridProps = {
  items: FeatureItem[]
  /**
   * `grid`: equal cards, two across from 640px (three from 1024px for 3 or 6 items). `bento`: the
   * first card, with its visual, spans two columns and two rows; the rest fill around it.
   */
  layout?: 'grid' | 'bento'
  /** The cards' heading level: 3 under the section's h2. */
  titleLevel?: 3 | 4
  className?: string
}

function spanFor(layout: 'grid' | 'bento', index: number, count: number): Responsive<Cols> {
  if (layout === 'grid') return { base: 12, sm: 6, lg: count === 3 || count === 6 ? 4 : 6 }
  if (index === 0) return { base: 12, lg: 8 }
  if (index <= 2) return { base: 12, sm: 6, lg: 4 }
  const below = count - 3 // the cards under the lead one and its two neighbours
  return { base: 12, sm: 6, lg: below === 1 ? 12 : below === 2 ? 6 : 4 }
}

/**
 * Cards that say what the product does: a title, a line, and an icon or a picture. Inside a Section,
 * under its SectionHead. Server-safe.
 */
export function FeatureGrid({ items, layout = 'grid', titleLevel = 3, className }: FeatureGridProps) {
  return (
    <Grid
      as="ul"
      data-slot="feature-grid"
      data-layout={layout}
      className={cn('gap-y-(--card-gap)', className)}
    >
      {items.map((item, index) => {
        const lead = layout === 'bento' && index === 0
        const body = (
          <span className="flex h-full flex-col gap-5">
            {item.visual ? (
              <span className={cn('block overflow-hidden rounded-control', lead && 'lg:flex-1')}>
                {item.visual}
              </span>
            ) : item.icon ? (
              <span className="flex">{item.icon}</span>
            ) : null}
            <span className="flex flex-col gap-2">
              <Heading level={titleLevel} size="card">
                {item.title}
              </Heading>
              {item.text ? <span className="text-body text-muted">{item.text}</span> : null}
            </span>
          </span>
        )
        return (
          <Col
            as="li"
            key={item.id}
            data-slot="feature"
            span={spanFor(layout, index, items.length)}
            className={cn('flex', lead && 'lg:row-span-2')}
          >
            {item.href ? (
              <LinkCard href={item.href} className="w-full">
                {body}
              </LinkCard>
            ) : (
              <Card className="w-full">{body}</Card>
            )}
          </Col>
        )
      })}
    </Grid>
  )
}
