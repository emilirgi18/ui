'use client'
/*
  What Calendar, RangeCalendar, Booking and EventCalendar share: the header (back, the month, next,
  or the month and year pickers), the month grid and its day cells, and the still preview the
  server renders in the grid's place (ADR-017 §3). The preview has the same boxes and classes as the
  live grid, so nothing moves when React Aria takes over after hydration.
*/
import { useMemo, type ReactNode } from 'react'
import {
  DateFormatter,
  createCalendar,
  endOfMonth,
  getWeeksInMonth,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  toCalendar,
  type CalendarDate,
  type DateValue,
} from '@internationalized/date'
import {
  Button,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  CalendarMonthPicker,
  CalendarYearPicker,
  Heading,
  type CalendarCellRenderProps,
} from 'react-aria-components'
import { iconButtonVariants } from '../foundations/buttonStyles.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { ChevronLeftIcon, ChevronRightIcon } from '../lib/icons.js'
import { plainSpaces } from '../lib/date-text.js'
import { readDate, todayIn, writeDate } from './values.js'

export type FirstDayOfWeek = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat'

/** Days that can't be chosen: a list of dates, or a function of a date ('2027-03-12'). */
export type Unavailable = string[] | ((date: string) => boolean)

/** What every calendar takes. */
export type CalendarBaseProps = {
  /** The first day that can be chosen ('2027-01-04'). */
  minValue?: string
  /** The last day that can be chosen. */
  maxValue?: string
  /** Days greyed out and struck through; they can't be chosen. */
  unavailable?: Unavailable
  /**
    Today's date ('2027-03-12'), marked with a ring. Left out, it is worked out once the page's
    script runs, in `timeZone` (or the browser's zone).
  */
  today?: string
  /** The zone whose today is marked. */
  timeZone?: string
  /** Sets the first day of the week and the names. Default 'en-GB'. */
  locale?: string
  /** The day each week starts on ('mon'); the locale's own without it. */
  firstDayOfWeek?: FirstDayOfWeek
  /** The month shown at the start when no day is chosen ('2027-03'). */
  defaultMonth?: string
  /** 1, or 2 side by side from 768px (stacked below). */
  visibleMonths?: 1 | 2
  /**
    Month and year menus in the heading, for jumping far (a date of birth). The year menu lists every
    year from `minValue` to `maxValue`, or 200 years round the shown one when a bound is missing.
  */
  pickers?: boolean
  /** Greys out the whole calendar: nothing can be focused or chosen. */
  isDisabled?: boolean
  /** Shows the chosen days, but none can be changed. */
  isReadOnly?: boolean
  /** Focuses the chosen day (or today) when the calendar appears. */
  autoFocus?: boolean
  /** Its name for screen readers ('Delivery date'), read with the month shown. */
  'aria-label'?: string
  /** The id of an element on the page that names it. */
  'aria-labelledby'?: string
  /** The id of an element on the page that describes it, such as a hint. */
  'aria-describedby'?: string
  /** Classes for the calendar's root, merged with its own. */
  className?: string
}

/** React Aria's isDateUnavailable from our list or function. */
export function useUnavailable(unavailable: Unavailable | undefined) {
  return useMemo(() => {
    if (!unavailable) return undefined
    if (typeof unavailable === 'function') return (d: DateValue) => unavailable(writeDate(d))
    const set = new Set(unavailable)
    return (d: DateValue) => set.has(writeDate(d))
  }, [unavailable])
}

/** The month shown at the start: the first of the candidates that reads as a date. */
export function firstMonth(...candidates: (string | null | undefined)[]): CalendarDate | null {
  for (const c of candidates) {
    if (!c) continue
    const d = readDate(/^\d{4}-\d{2}$/.test(c) ? `${c}-01` : c)
    if (d) return d
  }
  return null
}

/** How many years the year menu lists: the whole span between the bounds, else 200 round the shown year. */
export function yearCount(minValue?: string, maxValue?: string) {
  const min = readDate(minValue)
  const max = readDate(maxValue)
  return min && max && max.year >= min.year ? max.year - min.year + 1 : 201
}

/** Today's date for the ring: the app's, or worked out now (only call it after hydration). */
export const currentDay = (today: string | undefined, timeZone: string | undefined) =>
  today ?? todayIn(timeZone)

const navButton = cn(iconButtonVariants({ variant: 'ghost', size: 'sm' }))
const pickerStyles = cn(
  'h-9 min-w-0 cursor-pointer rounded-control border border-line-strong bg-surface px-2 text-body text-ink pointer-coarse:h-11',
  'hover:border-ink/60',
  focusRing,
)
const headingStyles = 'min-w-0 flex-1 text-center text-body font-medium text-ink'

/** One day: 40px tall (44 on touch), sharing the month's width up to 44px. */
export const cellStyles = [
  'relative mx-auto flex h-10 w-full max-w-11 cursor-default items-center justify-center rounded-control text-body tabular-nums text-ink pointer-coarse:h-11',
  'hovered:bg-surface-2 pressed:bg-surface-2',
  'data-outside-month:invisible',
  'data-current:font-medium data-current:inset-ring-1 data-current:inset-ring-action',
  'data-unavailable:cursor-not-allowed data-unavailable:text-muted data-unavailable:line-through',
  'data-disabled:cursor-not-allowed data-disabled:text-muted',
  'data-selected:bg-action data-selected:text-action-ink data-selected:inset-ring-0',
  focusRing,
].join(' ')

/** A range's days: the ends solid, the days between tinted. */
export const rangeCellStyles = [
  cellStyles,
  'data-selected:rounded-none data-selected:bg-action/15 data-selected:text-ink',
  'data-selection-start:rounded-s-control data-selection-start:bg-action data-selection-start:text-action-ink',
  'data-selection-end:rounded-e-control data-selection-end:bg-action data-selection-end:text-action-ink',
].join(' ')

const gridStyles = 'w-full table-fixed border-collapse'
const weekdayStyles = 'pb-1 text-center text-small font-normal text-muted'
const monthsStyles = 'flex flex-col gap-6 md:flex-row md:items-start'

/**
  The live header: back, the month (or the two menus), next. React Aria adds its own hidden heading
  that names the calendar and the month for screen readers, and hides this visible one.
*/
export function CalendarHeader({ pickers, visibleYears }: { pickers?: boolean; visibleYears?: number }) {
  return (
    <div className="flex items-center gap-1 pb-2">
      <Button slot="previous" className={navButton}>
        <ChevronLeftIcon className="rtl:rotate-180" />
      </Button>
      {pickers ? (
        <div className="flex min-w-0 flex-1 justify-center gap-2">
          <CalendarMonthPicker>
            {({ items, value, onChange, 'aria-label': label }) => (
              <select
                aria-label={label}
                className={pickerStyles}
                value={String(value)}
                onChange={(e) => onChange(Number(e.target.value))}
              >
                {items.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.formatted}
                  </option>
                ))}
              </select>
            )}
          </CalendarMonthPicker>
          <CalendarYearPicker visibleYears={visibleYears}>
            {({ items, value, onChange, 'aria-label': label }) => (
              <select
                aria-label={label}
                className={pickerStyles}
                value={String(value)}
                onChange={(e) => onChange(Number(e.target.value))}
              >
                {items.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.formatted}
                  </option>
                ))}
              </select>
            )}
          </CalendarYearPicker>
        </div>
      ) : (
        <Heading className={headingStyles} />
      )}
      <Button slot="next" className={navButton}>
        <ChevronRightIcon className="rtl:rotate-180" />
      </Button>
    </div>
  )
}

/** The live month grids: one, or two side by side. */
export function CalendarMonths({
  visibleMonths = 1,
  current,
  range,
  day,
}: {
  visibleMonths?: 1 | 2
  /** Today's date, for the ring. */
  current?: string
  range?: boolean
  /** Extra content in a day (EventCalendar's dot). */
  day?: (date: string) => ReactNode
}) {
  const grid = (offset?: { months: number }) => (
    <CalendarGrid className={gridStyles} offset={offset}>
      <CalendarGridHeader>
        {(name) => <CalendarHeaderCell className={weekdayStyles}>{name}</CalendarHeaderCell>}
      </CalendarGridHeader>
      <CalendarGridBody>
        {(date) => {
          const iso = writeDate(date)
          return (
            <CalendarCell
              date={date}
              data-slot="calendar-cell"
              data-current={iso === current || undefined}
              className={range ? rangeCellStyles : cellStyles}
            >
              {day
                ? ({ formattedDate, isOutsideMonth }: CalendarCellRenderProps) => (
                    <>
                      {formattedDate}
                      {isOutsideMonth ? null : day(iso)}
                    </>
                  )
                : undefined}
            </CalendarCell>
          )
        }}
      </CalendarGridBody>
    </CalendarGrid>
  )
  return (
    <div className={monthsStyles}>
      {grid()}
      {visibleMonths === 2 ? grid({ months: 1 }) : null}
    </div>
  )
}

/** The calendar's outer box, live or still. */
export const calendarStyles = (visibleMonths: 1 | 2 = 1, className?: string) =>
  cn('w-full', visibleMonths === 2 ? 'max-w-[19.25rem] md:max-w-[40rem]' : 'max-w-[19.25rem]', className)

type DayFlags = (date: CalendarDate) => Record<string, boolean | undefined>

/**
  The still month the server renders where the grid will be: the same header, weekday row and day
  boxes, hidden from screen readers and out of reach until React Aria takes over. Without a month to
  show (no value, today or default month) the frame keeps its size and stays empty.
*/
export function MonthPreview({
  month,
  locale,
  firstDayOfWeek,
  visibleMonths = 1,
  pickers,
  className,
  flags,
  day,
  range,
}: {
  month: CalendarDate | null
  locale: string
  firstDayOfWeek?: FirstDayOfWeek
  visibleMonths?: 1 | 2
  pickers?: boolean
  className?: string
  flags?: DayFlags
  day?: (date: string) => ReactNode
  range?: boolean
}) {
  const formatters = useMemo(() => {
    const calendarId = new DateFormatter(locale).resolvedOptions().calendar
    const opts = { timeZone: 'UTC', calendar: calendarId }
    return {
      calendar: createCalendar(calendarId as Parameters<typeof createCalendar>[0]),
      title: new DateFormatter(locale, { month: 'long', year: 'numeric', ...opts }),
      monthName: new DateFormatter(locale, { month: 'short', ...opts }),
      year: new DateFormatter(locale, { year: 'numeric', ...opts }),
      weekday: new DateFormatter(locale, { weekday: 'narrow', timeZone: 'UTC' }),
      day: new DateFormatter(locale, { day: 'numeric', ...opts }),
    }
  }, [locale])
  const start = month ? startOfMonth(toCalendar(month, formatters.calendar)) : null
  const starts = start ? (visibleMonths === 2 ? [start, start.add({ months: 1 })] : [start]) : []
  const last = starts.at(-1)
  // plain spaces round a two-month title's dash, the same on the server and in the browser
  const title = plainSpaces(
    start && last
      ? visibleMonths === 2
        ? formatters.title.formatRange(start.toDate('UTC'), endOfMonth(last).toDate('UTC'))
        : formatters.title.format(start.toDate('UTC'))
      : '',
  )
  const dayNumber = (d: CalendarDate) =>
    formatters.day.formatToParts(d.toDate('UTC')).find((p) => p.type === 'day')?.value ?? String(d.day)

  const grid = (first: CalendarDate) => {
    const weeks = getWeeksInMonth(first, locale, firstDayOfWeek)
    const weekStart = startOfWeek(first, locale, firstDayOfWeek)
    return (
      <table key={first.toString()} className={gridStyles} role="presentation">
        <thead>
          <tr>
            {Array.from({ length: 7 }, (_, i) => (
              <th key={i} className={weekdayStyles}>
                {formatters.weekday.format(weekStart.add({ days: i }).toDate('UTC'))}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: weeks }, (_, w) => {
            const from = startOfWeek(first.add({ weeks: w }), locale, firstDayOfWeek)
            return (
              <tr key={w}>
                {Array.from({ length: 7 }, (_, i) => {
                  const d = from.add({ days: i })
                  const outside = !isSameMonth(d, first)
                  const attrs = Object.fromEntries(
                    Object.entries(outside ? {} : (flags?.(d) ?? {}))
                      .filter(([, v]) => v)
                      .map(([k]) => [`data-${k}`, true]),
                  )
                  return (
                    <td key={i} className="p-0">
                      <div
                        data-slot="calendar-cell"
                        data-outside-month={outside || undefined}
                        {...attrs}
                        className={range ? rangeCellStyles : cellStyles}
                      >
                        {dayNumber(d)}
                        {!outside && day ? day(writeDate(d)) : null}
                      </div>
                    </td>
                  )
                })}
              </tr>
            )
          })}
        </tbody>
      </table>
    )
  }

  return (
    <div
      data-slot="calendar"
      data-preview=""
      aria-hidden="true"
      inert
      className={calendarStyles(visibleMonths, className)}
    >
      <div className="flex items-center gap-1 pb-2">
        <span className={navButton}>
          <ChevronLeftIcon className="rtl:rotate-180" />
        </span>
        {pickers && start ? (
          <div className="flex min-w-0 flex-1 justify-center gap-2">
            <select className={pickerStyles} tabIndex={-1} defaultValue="0">
              <option value="0">{formatters.monthName.format(start.toDate('UTC'))}</option>
            </select>
            <select className={pickerStyles} tabIndex={-1} defaultValue="0">
              <option value="0">{formatters.year.format(start.toDate('UTC'))}</option>
            </select>
          </div>
        ) : (
          <p className={headingStyles}>{title}</p>
        )}
        <span className={navButton}>
          <ChevronRightIcon className="rtl:rotate-180" />
        </span>
      </div>
      {/* no month to show: an empty box about a month's height */}
      <div className={cn(monthsStyles, starts.length ? '' : 'min-h-64')}>{starts.map(grid)}</div>
    </div>
  )
}
