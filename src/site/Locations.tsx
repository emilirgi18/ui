'use client'
import type { ReactNode } from 'react'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { fill } from '../lib/fill.js'
import { HOURS_LABELS, rangeText, statusLine, useMinute } from './Hours.js'
import { rangesOn, statusAt, zonedNow, type SpecialDay, type Week } from './opening-hours.js'

export type LocationPlace = {
  id: string
  name: ReactNode
  /** The street, without a house number if you'd rather not print it: "Rüütli". */
  street: ReactNode
  /** The district or town: "Old Town, Pärnu". */
  district: ReactNode
  photo?: Omit<PhotoProps, 'frameClassName'>
  /** The place's own page: the name links to it. */
  href?: string
  /** A map link for directions: your own address on a map service. No map is loaded. */
  mapUrl?: string
  /** For "Open now" and today's hours. */
  week?: Week
  special?: SpecialDay[]
  /** The place's IANA zone: "Europe/Tallinn". Needed with `week`. */
  timeZone?: string
}

export type LocationsLabels = Partial<typeof HOURS_LABELS> & {
  /** Before today's hours. */
  todayHours?: string
  directions?: string
  /** Read after "Get directions": `{name}` is filled in from the place's name when it is a string. */
  directionsTo?: string
}

export type LocationsProps = {
  /** The places, in order: each a name, its street and district, and its hours, photo and map link. */
  places: LocationPlace[]
  /** The "Open now" line. Show it only when the hours are real. */
  showStatus?: boolean
  /** For times and day names. */
  locale?: string
  /** The names' outline level. */
  titleLevel?: 2 | 3 | 4
  /** Its words, for another language: today's hours and the directions link. */
  labels?: LocationsLabels
  /** Classes for the list, merged with its own. */
  className?: string
}

/**
 * A list of places: each with its photo, name, street and district, today's hours, "Open now" worked
 * out in the place's own zone, and a link for directions to the app's map address. The status and
 * today's hours appear once the page runs (never in the server's HTML), as in Hours. No map is loaded.
 * One column on phones, two from 768px, three from 1280px.
 */
export function Locations({
  places,
  showStatus = true,
  locale = 'en-GB',
  titleLevel = 3,
  labels,
  className,
}: LocationsProps) {
  const now = useMinute()
  const l = {
    ...HOURS_LABELS,
    todayHours: 'Today',
    directions: 'Get directions',
    directionsTo: 'to {name}',
    ...labels,
  }
  return (
    <ul
      data-slot="locations"
      className={cn('grid gap-x-(--gutter) gap-y-12 md:grid-cols-2 xl:grid-cols-3', className)}
    >
      {places.map((place) => {
        let today: ReactNode = null
        let line: ReactNode = null
        if (now && place.week && place.timeZone) {
          try {
            const here = zonedNow(now, place.timeZone)
            today = rangeText(rangesOn(here.date, place.week, place.special), locale, l.closed)
            line = showStatus
              ? statusLine(statusAt(now, place.week, place.special ?? [], place.timeZone), l, locale)
              : null
          } catch {
            // an unknown zone: no status, as in Hours
          }
        }
        const named = typeof place.name === 'string' ? place.name : ''
        return (
          <li key={place.id} data-slot="location" className="flex min-w-0 flex-col gap-4">
            {place.photo ? (
              <Photo
                sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                {...place.photo}
                frameClassName="aspect-[4/3] rounded-box"
              />
            ) : null}
            <div className="flex flex-col gap-1">
              <Heading level={titleLevel} size="card">
                {place.href ? (
                  <a href={place.href} className={cn('link-underline rounded-[2px]', focusRing)}>
                    {place.name}
                  </a>
                ) : (
                  place.name
                )}
              </Heading>
              <p className="text-body text-muted">
                {place.street}
                <br />
                {place.district}
              </p>
            </div>
            {place.week && place.timeZone ? (
              <div className="flex flex-col gap-1 text-body">
                {showStatus ? (
                  <p data-slot="location-status" className="min-h-[1.625em] text-muted">
                    {line}
                  </p>
                ) : null}
                <p data-slot="location-today" className="min-h-[1.625em] text-ink tabular-nums">
                  {today !== null ? (
                    <>
                      <span className="text-muted">{l.todayHours}</span> {today}
                    </>
                  ) : null}
                </p>
              </div>
            ) : null}
            {place.mapUrl ? (
              <a
                href={place.mapUrl}
                data-slot="location-directions"
                // the name starts with the visible words (WCAG 2.5.3) and says which place
                aria-label={named ? `${l.directions} ${fill(l.directionsTo, { name: named })}` : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center self-start rounded-[2px] text-body font-medium text-ink',
                  focusRing,
                )}
              >
                <span className="link-underline">{l.directions}</span>
              </a>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
