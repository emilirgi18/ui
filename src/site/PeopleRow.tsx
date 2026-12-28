import type { ReactNode } from 'react'
import { Col, Grid, type Cols, type Responsive } from '../foundations/Grid.js'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { initials as initialsOf } from '../lib/initials.js'

export type Person = {
  id: string
  name: ReactNode
  role?: ReactNode
  /**
   * Cropped 4:5; `alt` is their name, or empty when it adds nothing to the name below. Optional: a
   * person without one gets their initials.
   */
  photo?: Omit<PhotoProps, 'frameClassName'>
  /** The initials shown without a photo, when `name` is not plain text. From `name` otherwise. */
  initials?: string
  href?: string
  /** Two or three lines about them, always showing under the name and role (outside the link). */
  bio?: ReactNode
}

export type PeopleRowProps = {
  /** The people, in order: each a name, and a role, photo or initials. */
  people: Person[]
  /** 2 when the row sits straight under the page's h1. */
  titleLevel?: 2 | 3 | 4
  /** Classes for the grid, merged with its own. */
  className?: string
}

// the Avatar's quiet fill: ink at 9% over the surface
const initialsFill = 'bg-[color-mix(in_srgb,var(--color-ink)_9%,var(--color-surface))] ring-1 ring-line'

/**
 * The team: portraits with a name and role under each. Four across from 1024px, three from 768px, two
 * below; with bios, three across from 1024px, two from 640px, one below, so the words have room.
 * With no photographs in the row, each person is their initials in a circle beside the name and role,
 * four across from 1024px (with bios three, four from 1280px), two from 640px. Where only some have a photograph, the
 * others get a 4:5 tile with their initials. Server-safe.
 */
export function PeopleRow({ people, titleLevel = 3, className }: PeopleRowProps) {
  const withBio = people.some((person) => person.bio)
  const compact = people.every((person) => !person.photo)
  return (
    <Grid
      as="ul"
      data-slot="people-row"
      data-compact={compact || undefined}
      className={cn('gap-y-8', className)}
    >
      {people.map((person) => {
        const letters = person.initials ?? (typeof person.name === 'string' ? initialsOf(person.name) : '')
        const name = (
          <Heading level={titleLevel} size="card">
            {person.href ? (
              <span className="link-underline group-hover:[background-size:100%_1px,100%_1px]">
                {person.name}
              </span>
            ) : (
              person.name
            )}
          </Heading>
        )
        const role = person.role ? <span className="text-body text-muted">{person.role}</span> : null
        const picture = person.photo ? (
          <Photo {...person.photo} frameClassName="aspect-[4/5] rounded-box" />
        ) : (
          // the name is right beside it, so screen readers skip the letters
          <span
            aria-hidden="true"
            data-slot="person-initials"
            className={cn(
              'grid shrink-0 place-items-center font-medium text-ink',
              initialsFill,
              compact ? 'size-14 rounded-full text-body' : 'aspect-[4/5] w-full rounded-box text-h2',
            )}
          >
            {letters}
          </span>
        )
        const inner = compact ? (
          <>
            {picture}
            <span className="flex min-w-0 flex-col gap-0.5">
              {name}
              {role}
            </span>
          </>
        ) : (
          <>
            {picture}
            <span className="mt-3 flex flex-col gap-0.5">
              {name}
              {role}
            </span>
          </>
        )
        // a bio beside a circle is narrower than the card: three across until 1280px leaves it room
        const span: Responsive<Cols> = compact
          ? withBio
            ? { base: 12, sm: 6, lg: 4, xl: 3 }
            : { base: 12, sm: 6, lg: 3 }
          : withBio
            ? { base: 12, sm: 6, lg: 4 }
            : { base: 6, md: 4, lg: 3 }
        return (
          <Col as="li" key={person.id} data-slot="person" span={span}>
            {person.href ? (
              <a
                href={person.href}
                className={cn('group rounded-box', compact ? 'flex items-center gap-4' : 'block', focusRing)}
              >
                {inner}
              </a>
            ) : compact ? (
              <div className="flex items-center gap-4">{inner}</div>
            ) : (
              inner
            )}
            {person.bio ? (
              <p
                data-slot="person-bio"
                // beside a circle the words line up with the name: 56px circle and 16px gap
                className={cn('mt-3 text-body text-pretty text-ink', compact && 'ps-18')}
              >
                {person.bio}
              </p>
            ) : null}
          </Col>
        )
      })}
    </Grid>
  )
}
