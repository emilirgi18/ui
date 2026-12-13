import type { ComponentProps, ReactNode } from 'react'
import { TextLink } from '../foundations/TextLink.js'
import { Card, CardFooter, CardHeader, type CardPadding, type CardVariant } from './Card.js'
import { ListCardRowLink } from './ListCardRow.js'

export type ListCardItem = {
  id: string
  title: ReactNode
  detail?: ReactNode
  /** A figure or status on the right. */
  value?: ReactNode
  /** An icon or Avatar before the text. */
  leading?: ReactNode
  /** Makes the whole row a link. */
  href?: string
}

export type ListCardProps = Omit<ComponentProps<'div'>, 'title' | 'children'> & {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  items: readonly ListCardItem[]
  /** A link at the foot to the full list. */
  seeAll?: { label: ReactNode; href: string }
  /** Shown in place of the rows when there are none. */
  empty?: ReactNode
  headingLevel?: 2 | 3 | 4 | 5 | 6
  variant?: CardVariant
  padding?: CardPadding
}

const row = 'flex min-h-14 items-center gap-3 px-(--card-pad) py-3'

/** A short list in a card: a title, a few rows and "See all". Server-safe. */
export function ListCard({
  title,
  description,
  action,
  items,
  seeAll,
  empty = 'Nothing here yet',
  headingLevel = 3,
  variant = 'outline',
  padding = 'md',
  ...props
}: ListCardProps) {
  return (
    <Card variant={variant} padding={padding} data-slot="list-card" {...props}>
      <CardHeader title={title} description={description} action={action} headingLevel={headingLevel} />
      {items.length ? (
        <ul className="-mx-(--card-pad) flex flex-col">
          {items.map((item) => {
            const content = (
              <>
                {item.leading ? <span className="flex shrink-0 items-center">{item.leading}</span> : null}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium text-ink">{item.title}</span>
                  {item.detail ? <span className="truncate text-small text-muted">{item.detail}</span> : null}
                </span>
                {item.value ? <span className="shrink-0 text-ink tabular-nums">{item.value}</span> : null}
              </>
            )
            return (
              <li key={item.id} className="border-t border-line">
                {item.href ? (
                  <ListCardRowLink href={item.href} filled={variant === 'filled'} className={row}>
                    {content}
                  </ListCardRowLink>
                ) : (
                  <div data-slot="list-card-row" className={row}>
                    {content}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="-mx-(--card-pad) border-t border-line px-(--card-pad) py-6 text-center text-small text-muted">
          {empty}
        </p>
      )}
      {seeAll ? (
        <CardFooter align="start" className="mt-0">
          <TextLink href={seeAll.href} arrow>
            {seeAll.label}
          </TextLink>
        </CardFooter>
      ) : null}
    </Card>
  )
}
