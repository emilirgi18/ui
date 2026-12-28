'use client'
/*
  What the date fields share: the input frame and segment looks, the ISO conversion of value,
  defaultValue, onChange and the bounds, and the hidden input that puts the ISO string in the
  form's data (React Aria's own sends '10:00:00'; ours sends what onChange gives, '10:00').
*/
import { useMemo, useState, type ComponentProps } from 'react'
import { DateSegment, type DateValue } from 'react-aria-components'
import { plainSpaces } from '../lib/date-text.js'
import { isMoment, readDate, readValue, writeValue, type Granularity } from './values.js'

/** The frame round the segments: the TextField look, its ring while a segment has focus. */
export const dateInputStyles = [
  'flex min-h-11 w-full min-w-0 flex-wrap items-center rounded-control border border-line-strong bg-surface px-3 py-1 text-body text-ink',
  'hovered:border-ink/60',
  'outline-none data-focus-within:outline-solid data-focus-within:outline-2 data-focus-within:outline-offset-2 data-focus-within:outline-focus',
  'data-invalid:border-danger group-data-invalid:border-danger',
  'data-disabled:cursor-not-allowed data-disabled:opacity-50',
].join(' ')

/**
  One segment (day, month, hour…): typed into or stepped with the arrow keys. At least 24px wide, its
  digits centred, so a one-digit hour is a target WCAG 2.2 counts (2.5.8); the literals between stay
  as wide as their text.
*/
export const segmentStyles = [
  'rounded-[4px] px-0.5 tabular-nums caret-transparent outline-none',
  'not-data-[type=literal]:min-w-6 not-data-[type=literal]:text-center',
  'data-placeholder:not-data-focused:text-muted',
  'data-[type=literal]:px-0',
  'data-focused:bg-action data-focused:text-action-ink',
].join(' ')

/**
  One segment. A literal (":", "/", the space before "PM") is written with plain spaces: Node's ICU
  puts a narrow no-break space before "PM" where Chromium puts a plain one, and the server's text
  must match the browser's (see lib/date-text.ts).
*/
export function Segment({ segment }: { segment: ComponentProps<typeof DateSegment>['segment'] }) {
  const shown = segment.type === 'literal' ? { ...segment, text: plainSpaces(segment.text) } : segment
  return <DateSegment segment={shown} className={segmentStyles} />
}

export type IsoValueProps = {
  /**
    The value as ISO text, or null for none: a day ('2027-03-12'), a day and time ('2027-03-12T09:30'), or in
    TimeField a time ('10:00').
  */
  value?: string | null
  /** The value at first, when the field keeps its own state; written as `value` is. */
  defaultValue?: string | null
  /** Called with the new value, written the way `value` came in; null when the field is cleared. */
  onChange?: (value: string | null) => void
  /** The earliest value allowed, written as `value` is; an earlier one shows the field's error. */
  minValue?: string
  /** The latest value allowed, written as `value` is; a later one shows the field's error. */
  maxValue?: string
}

/** A bound may be a date even on a field with a time: '2027-01-04' means from that day. */
const readBound = (iso: string | undefined, granularity: Granularity, timeZone?: string) =>
  iso === undefined
    ? undefined
    : ((/^\d{4}-\d{2}-\d{2}$/.test(iso) ? readDate(iso) : readValue(iso, granularity, timeZone)) ?? undefined)

/** React Aria's date props from ISO strings, and a writer back to the form they came in. */
export function useIsoDateProps(
  { value, defaultValue, onChange, minValue, maxValue }: IsoValueProps,
  granularity: Granularity,
  timeZone?: string,
) {
  const moment = isMoment(value ?? defaultValue)
  const parsed = useMemo(
    () => (value === undefined ? undefined : readValue(value, granularity, timeZone)),
    [value, granularity, timeZone],
  )
  const [parsedDefault] = useState(() => readValue(defaultValue, granularity, timeZone))
  const min = useMemo(() => readBound(minValue, granularity, timeZone), [minValue, granularity, timeZone])
  const max = useMemo(() => readBound(maxValue, granularity, timeZone), [maxValue, granularity, timeZone])
  const write = (d: DateValue | null | undefined) => writeValue(d, granularity, { moment, timeZone })
  return {
    props: {
      value: parsed,
      defaultValue: parsedDefault,
      minValue: min,
      maxValue: max,
      onChange: onChange ? (d: DateValue | null) => onChange(write(d)) : undefined,
    },
    write,
  }
}

/** The form's copy of the value, as an ISO string. */
export function IsoInput({
  name,
  form,
  value,
  isDisabled,
}: {
  name?: string
  form?: string
  value: string | null
  isDisabled?: boolean
}) {
  if (!name) return null
  return <input type="hidden" name={name} form={form} value={value ?? ''} disabled={isDisabled} />
}
