'use client'
import { useSyncExternalStore } from 'react'
import { cn } from '../lib/cn.js'
import { zoneCity } from './dates.js'

export type ZoneNoteProps = {
  /** The venue's zone (IANA, 'Europe/Tallinn'): the zone the times are written in. */
  timeZone: string
  /** The words; `{city}` becomes the zone's city. Default 'Times are {city} time'. */
  label?: string
  /** Classes for the line, merged with its own. */
  className?: string
}

const subscribe = () => () => {}
const visitorZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone
const onServer = () => null

/** A zone's UTC offsets in winter and summer: two zones with the same pair keep the same clock. */
function offsets(timeZone: string) {
  try {
    const format = new Intl.DateTimeFormat('en-GB', { timeZone, timeZoneName: 'longOffset' })
    return ['2027-01-15T12:00:00Z', '2027-07-15T12:00:00Z']
      .map((at) => format.formatToParts(new Date(at)).find((p) => p.type === 'timeZoneName')?.value)
      .join(' ')
  } catch {
    return timeZone
  }
}

/** True when a visitor in `visitor` reads the venue's times on their own clock. */
export const sameClock = (visitor: string, venue: string) =>
  visitor === venue || offsets(visitor) === offsets(venue)

/**
 * "Times are Tallinn time", for a visitor whose clock differs from the venue's. It appears only after
 * the page's script runs (the server can't know the visitor's zone), so the server's HTML and the
 * browser's first render agree; it shows nothing when the clocks match.
 */
export function ZoneNote({ timeZone, label = 'Times are {city} time', className }: ZoneNoteProps) {
  const visitor = useSyncExternalStore(subscribe, visitorZone, onServer)
  if (!visitor || sameClock(visitor, timeZone)) return null
  return (
    <p data-slot="zone-note" className={cn('text-small text-muted', className)}>
      {label.replace('{city}', zoneCity(timeZone))}
    </p>
  )
}
