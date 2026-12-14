import type { ReactNode } from 'react'
import { Col, Grid } from '../foundations/Grid.js'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'

export type Person = {
  id: string
  name: ReactNode
  role?: ReactNode
  /** Cropped 4:5; `alt` is their name, or empty when it adds nothing to the name below. */
  photo: Omit<PhotoProps, 'frameClassName'>
  href?: string
  /** Two or three lines about them, always showing under the name and role (outside the link). */
  bio?: ReactNode
}

export type PeopleRowProps = {
  people: Person[]
  titleLevel?: 3 | 4
  className?: string
}

/**
 * The team: portraits with a name and role under each. Four across from 1024px, three from 768px, two
 * below; with bios, three across from 1024px, two from 640px, one below, so the words have room.
 * Server-safe.
 */
export function PeopleRow({ people, titleLevel = 3, className }: PeopleRowProps) {
  const withBio = people.some((person) => person.bio)
  return (
    <Grid as="ul" data-slot="people-row" className={cn('gap-y-8', className)}>
      {people.map((person) => {
        const inner = (
          <>
            <Photo {...person.photo} frameClassName="aspect-[4/5] rounded-box" />
            <span className="mt-3 flex flex-col gap-0.5">
              <Heading level={titleLevel} size="card">
                {person.href ? (
                  <span className="link-underline group-hover:[background-size:100%_1px,100%_1px]">
                    {person.name}
                  </span>
                ) : (
                  person.name
                )}
              </Heading>
              {person.role ? <span className="text-body text-muted">{person.role}</span> : null}
            </span>
          </>
        )
        return (
          <Col
            as="li"
            key={person.id}
            data-slot="person"
            span={withBio ? { base: 12, sm: 6, lg: 4 } : { base: 6, md: 4, lg: 3 }}
          >
            {person.href ? (
              <a href={person.href} className={cn('group block rounded-box', focusRing)}>
                {inner}
              </a>
            ) : (
              inner
            )}
            {person.bio ? (
              <p data-slot="person-bio" className="mt-3 text-body text-pretty text-ink">
                {person.bio}
              </p>
            ) : null}
          </Col>
        )
      })}
    </Grid>
  )
}
