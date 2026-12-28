'use client'
import { useMemo, useState } from 'react'
import type { CalendarDate, DateValue } from '@internationalized/date'
import {
  Calendar as RACCalendar,
  I18nProvider,
  RangeCalendar as RACRangeCalendar,
  type CalendarProps as RACCalendarProps,
} from 'react-aria-components'
import {
  CalendarHeader,
  CalendarMonths,
  MonthPreview,
  calendarStyles,
  currentDay,
  firstMonth,
  useUnavailable,
  yearCount,
  type CalendarBaseProps,
} from './calendar-parts.js'
import { useHydrated } from '../lib/hydrated.js'
import { readDate, writeDate } from './values.js'

type Single = {
  /** One day at a time, the default; `'multiple'` lets several be chosen. */
  selectionMode?: 'single'
  /** The chosen day ('2027-03-12'), or null for none. */
  value?: string | null
  /** The day chosen at first, when the calendar keeps its own state. */
  defaultValue?: string | null
  /** Called with the day chosen ('2027-03-12'). */
  onChange?: (value: string) => void
}
type Multiple = {
  /** Several days can be chosen; the value is a list. */
  selectionMode: 'multiple'
  value?: string[]
  defaultValue?: string[]
  onChange?: (value: string[]) => void
}

export type CalendarProps = CalendarBaseProps & (Single | Multiple)

const readList = (list: string[] | undefined) =>
  list?.map(readDate).filter((d): d is CalendarDate => d !== null)

/**
  A month of days to pick from: arrow keys move between days, Page Up and Page Down between months.
  Takes and gives ISO dates. The server renders a still copy of the month; the live calendar takes
  its place once the page's script runs.
*/
export function Calendar(props: CalendarProps) {
  const {
    minValue,
    maxValue,
    unavailable,
    today,
    timeZone,
    locale = 'en-GB',
    firstDayOfWeek,
    defaultMonth,
    visibleMonths = 1,
    pickers,
    className,
    selectionMode = 'single',
    value,
    defaultValue,
    onChange,
    ...rest
  } = props
  const hydrated = useHydrated()
  const multiple = selectionMode === 'multiple'
  const v = useMemo(
    () =>
      value === undefined
        ? undefined
        : multiple
          ? readList(value as string[])
          : readDate(value as string | null),
    [value, multiple],
  )
  const [dv] = useState(() =>
    multiple ? readList(defaultValue as string[]) : readDate(defaultValue as string),
  )
  const first = (x: string | string[] | null | undefined) => (Array.isArray(x) ? x[0] : x)
  const [month] = useState(() => firstMonth(first(value), first(defaultValue), defaultMonth, today, minValue))
  const min = useMemo(() => readDate(minValue) ?? undefined, [minValue])
  const max = useMemo(() => readDate(maxValue) ?? undefined, [maxValue])
  const isDateUnavailable = useUnavailable(unavailable)

  if (!hydrated) {
    const chosen = new Set(
      [v ?? dv]
        .flat()
        .filter((d): d is CalendarDate => !!d)
        .map((d) => d.toString()),
    )
    return (
      <MonthPreview
        month={month}
        locale={locale}
        firstDayOfWeek={firstDayOfWeek}
        visibleMonths={visibleMonths}
        pickers={pickers}
        className={className}
        flags={(d) => ({
          selected: chosen.has(d.toString()),
          current: today === d.toString(),
          unavailable: isDateUnavailable?.(d),
          disabled: (min && d.compare(min) < 0) || (max && d.compare(max) > 0) || undefined,
        })}
      />
    )
  }

  const change = onChange
    ? (d: DateValue | DateValue[]) =>
        (onChange as (x: string | string[]) => void)(Array.isArray(d) ? d.map(writeDate) : writeDate(d))
    : undefined
  const calendarProps = {
    ...rest,
    selectionMode,
    value: v,
    defaultValue: dv,
    onChange: change,
    minValue: min,
    maxValue: max,
    isDateUnavailable,
    firstDayOfWeek,
    defaultFocusedValue: month ?? undefined,
    visibleDuration: { months: visibleMonths },
  } as unknown as RACCalendarProps<DateValue, 'single'>
  return (
    <I18nProvider locale={locale}>
      <RACCalendar
        data-slot="calendar"
        {...calendarProps}
        className={calendarStyles(visibleMonths, className)}
      >
        <CalendarHeader pickers={pickers} visibleYears={yearCount(minValue, maxValue)} />
        <CalendarMonths visibleMonths={visibleMonths} current={currentDay(today, timeZone)} />
      </RACCalendar>
    </I18nProvider>
  )
}

/** A range of days ('2027-06-10' to '2027-06-13'). */
export type DateRange = { start: string; end: string }

export type RangeCalendarProps = CalendarBaseProps & {
  /** The chosen range (`{ start: '2027-06-10', end: '2027-06-13' }`), or null for none. */
  value?: DateRange | null
  /** The range chosen at first, when the calendar keeps its own state. */
  defaultValue?: DateRange | null
  /** Called with the range once both its ends are chosen. */
  onChange?: (value: DateRange) => void
  /** Whether a range may run across an unavailable day. Default false. */
  allowsNonContiguousRanges?: boolean
}

const readRange = (r: DateRange | null | undefined) => {
  if (!r) return null
  const start = readDate(r.start)
  const end = readDate(r.end)
  return start && end ? { start, end } : null
}

/** Two presses pick a range: the first day, then the last. Takes and gives `{ start, end }`. */
export function RangeCalendar({
  minValue,
  maxValue,
  unavailable,
  today,
  timeZone,
  locale = 'en-GB',
  firstDayOfWeek,
  defaultMonth,
  visibleMonths = 1,
  pickers,
  className,
  value,
  defaultValue,
  onChange,
  ...rest
}: RangeCalendarProps) {
  const hydrated = useHydrated()
  const v = useMemo(() => (value === undefined ? undefined : readRange(value)), [value])
  const [dv] = useState(() => readRange(defaultValue))
  const [month] = useState(() => firstMonth(value?.start, defaultValue?.start, defaultMonth, today, minValue))
  const min = useMemo(() => readDate(minValue) ?? undefined, [minValue])
  const max = useMemo(() => readDate(maxValue) ?? undefined, [maxValue])
  const isDateUnavailable = useUnavailable(unavailable)

  if (!hydrated) {
    const r = v ?? dv
    return (
      <MonthPreview
        month={month}
        locale={locale}
        firstDayOfWeek={firstDayOfWeek}
        visibleMonths={visibleMonths}
        pickers={pickers}
        className={className}
        range
        flags={(d) => ({
          selected: !!r && d.compare(r.start) >= 0 && d.compare(r.end) <= 0,
          'selection-start': !!r && d.compare(r.start) === 0,
          'selection-end': !!r && d.compare(r.end) === 0,
          current: today === d.toString(),
          unavailable: isDateUnavailable?.(d),
          disabled: (min && d.compare(min) < 0) || (max && d.compare(max) > 0) || undefined,
        })}
      />
    )
  }

  return (
    <I18nProvider locale={locale}>
      <RACRangeCalendar
        data-slot="range-calendar"
        {...rest}
        value={v}
        defaultValue={dv}
        onChange={
          onChange ? (r) => onChange({ start: writeDate(r.start), end: writeDate(r.end) }) : undefined
        }
        minValue={min}
        maxValue={max}
        isDateUnavailable={isDateUnavailable}
        firstDayOfWeek={firstDayOfWeek}
        defaultFocusedValue={month ?? undefined}
        visibleDuration={{ months: visibleMonths }}
        className={calendarStyles(visibleMonths, className)}
      >
        <CalendarHeader pickers={pickers} visibleYears={yearCount(minValue, maxValue)} />
        <CalendarMonths visibleMonths={visibleMonths} current={currentDay(today, timeZone)} range />
      </RACRangeCalendar>
    </I18nProvider>
  )
}
