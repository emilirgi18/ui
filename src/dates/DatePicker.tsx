'use client'
import { useMemo, useState } from 'react'
import {
  Button,
  Calendar as RACCalendar,
  DateInput,
  DatePicker as RACDatePicker,
  DateRangePicker as RACDateRangePicker,
  Group,
  I18nProvider,
  RangeCalendar as RACRangeCalendar,
  type DatePickerProps as RACDatePickerProps,
  type DateRangePickerProps as RACDateRangePickerProps,
  type DateValue,
} from 'react-aria-components'
import { iconButtonVariants } from '../foundations/buttonStyles.js'
import { FieldDescription, FieldError, FieldLabel, fieldStyles, type FieldParts } from '../forms/Field.js'
import { cn } from '../lib/cn.js'
import { composeClass } from '../lib/compose.js'
import { CalendarIcon } from '../lib/icons.js'
import { Popover } from '../overlays/Popover.js'
import {
  CalendarHeader,
  CalendarMonths,
  calendarStyles,
  currentDay,
  firstMonth,
  useUnavailable,
  yearCount,
  type FirstDayOfWeek,
  type Unavailable,
} from './calendar-parts.js'
import type { DateRange } from './Calendar.js'
import { IsoInput, dateInputStyles, Segment, useIsoDateProps, type IsoValueProps } from './field-parts.js'
import { readDate, writeDate, type Granularity } from './values.js'

type Replaced =
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'minValue'
  | 'maxValue'
  | 'placeholderValue'
  | 'granularity'
  | 'isDateUnavailable'
  | 'children'
  | 'firstDayOfWeek'

type PickerParts = {
  /** Days greyed out in the calendar; typing one shows the field's error. */
  unavailable?: Unavailable
  /** Today's date ('2027-03-12'), ringed in the calendar; worked out in the browser when left out. */
  today?: string
  /** Sets the order of the segments, the first day of the week and the clock. Default 'en-GB'. */
  locale?: string
  /** The day each week starts on in the calendar ('mon'); the locale's own without it. */
  firstDayOfWeek?: FirstDayOfWeek
  /** 1, or 2 months side by side from 768px. */
  visibleMonths?: 1 | 2
  /** Month and year menus in the calendar's heading (a date of birth). */
  pickers?: boolean
  /** The calendar button's name. Default 'Show calendar'. */
  calendarLabel?: string
  /** The zone whose today is ringed; on a field with a time, also the zone a moment ('…Z') is shown in. */
  timeZone?: string
}

/** The field's frame with the calendar button at its end, the button over the frame's edge. */
const groupStyles = cn(dateInputStyles, 'py-0 pe-0')
const triggerStyles = cn(
  iconButtonVariants({ variant: 'ghost', size: 'md' }),
  '-my-px -me-px rounded-s-none rounded-e-control [&_svg]:size-4',
)
/** The popover never wider than the screen less 12px each side; the calendar shrinks with it. */
const popoverWidth = (months: 1 | 2) =>
  months === 2 ? 'max-w-[min(42rem,calc(100vw-1.5rem))]' : 'max-w-[min(22.25rem,calc(100vw-1.5rem))]'

export type DatePickerProps = Omit<RACDatePickerProps<DateValue>, Replaced> &
  FieldParts &
  IsoValueProps &
  PickerParts & {
    /** 'day' (the default); 'minute' adds a time and the value becomes '2027-03-12T10:00'. */
    granularity?: Granularity
  }

/**
  A date field with a calendar that opens from its button. Takes and gives ISO strings; `name` puts
  the same string in the form's data.
*/
export function DatePicker({
  label,
  description,
  errorMessage,
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  granularity = 'day',
  timeZone,
  unavailable,
  today,
  locale = 'en-GB',
  firstDayOfWeek,
  visibleMonths = 1,
  pickers,
  calendarLabel = 'Show calendar',
  name,
  form,
  className,
  ...props
}: DatePickerProps) {
  const iso = useIsoDateProps({ value, defaultValue, onChange, minValue, maxValue }, granularity, timeZone)
  const isDateUnavailable = useUnavailable(unavailable)
  const [month] = useState(() => firstMonth(today, minValue))
  return (
    <I18nProvider locale={locale}>
      <RACDatePicker
        data-slot="date-picker"
        {...props}
        {...iso.props}
        granularity={granularity}
        isDateUnavailable={isDateUnavailable}
        firstDayOfWeek={firstDayOfWeek}
        className={composeClass(className, fieldStyles)}
      >
        {({ state }) => (
          <>
            {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
            <Group data-slot="date-input" className={groupStyles}>
              <DateInput className="flex min-w-0 flex-1 flex-wrap items-center py-1">
                {(segment) => <Segment segment={segment} />}
              </DateInput>
              <Button aria-label={calendarLabel} className={triggerStyles}>
                <CalendarIcon />
              </Button>
            </Group>
            <IsoInput name={name} form={form} value={iso.write(state.value)} isDisabled={props.isDisabled} />
            {description ? <FieldDescription>{description}</FieldDescription> : null}
            <FieldError>{errorMessage}</FieldError>
            <Popover placement="bottom start" className={popoverWidth(visibleMonths)}>
              <RACCalendar
                data-slot="calendar"
                // the chosen day's month when there is one (React Aria's default), else today's
                defaultFocusedValue={state.value ? undefined : (month ?? undefined)}
                visibleDuration={{ months: visibleMonths }}
                className={calendarStyles(visibleMonths)}
              >
                <CalendarHeader pickers={pickers} visibleYears={yearCount(minValue, maxValue)} />
                <CalendarMonths visibleMonths={visibleMonths} current={currentDay(today, timeZone)} />
              </RACCalendar>
            </Popover>
          </>
        )}
      </RACDatePicker>
    </I18nProvider>
  )
}

export type DateRangePickerProps = Omit<
  RACDateRangePickerProps<DateValue>,
  Replaced | 'startName' | 'endName'
> &
  FieldParts &
  PickerParts & {
    /** The chosen range (`{ start: '2027-06-10', end: '2027-06-13' }`), or null for none. */
    value?: DateRange | null
    /** The range at first, when the picker keeps its own state. */
    defaultValue?: DateRange | null
    /** Called with the new range, or with null when it is cleared. */
    onChange?: (value: DateRange | null) => void
    /** The earliest day that can be chosen ('2027-03-01'); earlier ones show the field's error. */
    minValue?: string
    /** The latest day that can be chosen; later ones show the field's error. */
    maxValue?: string
    /** The form's field for the first day. */
    startName?: string
    /** The form's field for the last day. */
    endName?: string
  }

const readRange = (r: DateRange | null | undefined) => {
  if (!r) return null
  const start = readDate(r.start)
  const end = readDate(r.end)
  return start && end ? { start, end } : null
}

/** Two date fields, first and last day, with a range calendar. Takes and gives `{ start, end }`. */
export function DateRangePicker({
  label,
  description,
  errorMessage,
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  unavailable,
  today,
  timeZone,
  locale = 'en-GB',
  firstDayOfWeek,
  visibleMonths = 1,
  pickers,
  calendarLabel = 'Show calendar',
  startName,
  endName,
  form,
  className,
  ...props
}: DateRangePickerProps) {
  const v = useMemo(() => (value === undefined ? undefined : readRange(value)), [value])
  const [dv] = useState(() => readRange(defaultValue))
  const min = useMemo(() => readDate(minValue) ?? undefined, [minValue])
  const max = useMemo(() => readDate(maxValue) ?? undefined, [maxValue])
  const isDateUnavailable = useUnavailable(unavailable)
  const [month] = useState(() => firstMonth(today, minValue))
  const segments = (slot: 'start' | 'end') => (
    <DateInput slot={slot} className="flex flex-wrap items-center">
      {(segment) => <Segment segment={segment} />}
    </DateInput>
  )
  return (
    <I18nProvider locale={locale}>
      <RACDateRangePicker
        data-slot="date-range-picker"
        {...props}
        value={v}
        defaultValue={dv}
        onChange={
          onChange
            ? (r) => onChange(r ? { start: writeDate(r.start), end: writeDate(r.end) } : null)
            : undefined
        }
        minValue={min}
        maxValue={max}
        isDateUnavailable={isDateUnavailable}
        firstDayOfWeek={firstDayOfWeek}
        className={composeClass(className, fieldStyles)}
      >
        {({ state }) => (
          <>
            {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
            <Group data-slot="date-input" className={groupStyles}>
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 py-1">
                {segments('start')}
                <span aria-hidden="true" className="text-muted">
                  –
                </span>
                {segments('end')}
              </div>
              <Button aria-label={calendarLabel} className={triggerStyles}>
                <CalendarIcon />
              </Button>
            </Group>
            <IsoInput
              name={startName}
              form={form}
              value={state.value?.start ? writeDate(state.value.start) : null}
              isDisabled={props.isDisabled}
            />
            <IsoInput
              name={endName}
              form={form}
              value={state.value?.end ? writeDate(state.value.end) : null}
              isDisabled={props.isDisabled}
            />
            {description ? <FieldDescription>{description}</FieldDescription> : null}
            <FieldError>{errorMessage}</FieldError>
            <Popover placement="bottom start" className={popoverWidth(visibleMonths)}>
              <RACRangeCalendar
                data-slot="range-calendar"
                defaultFocusedValue={state.value?.start ? undefined : (month ?? undefined)}
                visibleDuration={{ months: visibleMonths }}
                className={calendarStyles(visibleMonths)}
              >
                <CalendarHeader pickers={pickers} visibleYears={yearCount(minValue, maxValue)} />
                <CalendarMonths visibleMonths={visibleMonths} current={currentDay(today, timeZone)} range />
              </RACRangeCalendar>
            </Popover>
          </>
        )}
      </RACDateRangePicker>
    </I18nProvider>
  )
}
