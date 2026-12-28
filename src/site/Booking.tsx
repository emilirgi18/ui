'use client'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import type { DateValue } from '@internationalized/date'
import { Calendar as RACCalendar, I18nProvider } from 'react-aria-components'
import { TextArea, TextField } from '../forms/TextField.js'
import { Button } from '../foundations/Button.js'
import { cn } from '../lib/cn.js'
import { ActionSettled } from '../lib/action-settled.js'
import { Honeypot } from '../forms/Honeypot.js'
import { ZoneNote } from './ZoneNote.js'
import {
  CalendarHeader,
  CalendarMonths,
  MonthPreview,
  calendarStyles,
  currentDay,
  firstMonth,
  type FirstDayOfWeek,
} from '../dates/calendar-parts.js'
import { useHydrated } from '../lib/hydrated.js'
import { TimeSlots, type Slot, type TimeSlotsLabels } from '../dates/TimeSlots.js'
import { readDate, todayIn, writeDate } from '../dates/values.js'
import { DateText } from '../lib/date-text.js'

type Field = 'name' | 'email' | 'note' | 'date' | 'time'
type TextFieldName = 'name' | 'email' | 'note'

const NONE: ReadonlySet<Field> = new Set()

/** One bookable day and its times, from the app. */
export type BookingDay = {
  /** '2027-03-12'. */
  date: string
  /** The day's times ('09:30'), a taken one as `{ time, taken: true }`. */
  slots: Slot[]
}

export type BookingLabels = TimeSlotsLabels & {
  /** The calendar's name. Default 'Date'. */
  date?: string
  name?: string
  email?: string
  note?: string
  /** The error on the times when Book is pressed without one. Default 'Choose a time'. */
  chooseTime?: string
  /** The note for a visitor in another zone; `{city}` becomes the venue's city. */
  zone?: string
  /** Shown for a day without free times. Default 'No times left on this day'. */
  noTimes?: ReactNode
}

export type BookingProps = {
  /**
   * The days that can be booked and their times. A day not listed, or with every time taken, is
   * greyed out; so are days before `today`. The package never works out availability.
   */
  availability: BookingDay[]
  /** The venue's zone (IANA, 'Europe/Tallinn'): the times are on its clock, and it is posted. */
  timeZone: string
  /**
   * Where the booking goes: a URL (a plain form post) or a React action, a function that receives the
   * form's `FormData`: `date`, `time`, `timeZone`, `name`, `email`, `note` and whatever `children` add.
   * The package sends and stores nothing.
   */
  action: string | ((formData: FormData) => void | Promise<void>)
  /** For a URL action. */
  method?: 'post' | 'get'
  /** Your answer after a send, shown under the button and announced. */
  message?: ReactNode
  /** `danger` shows the message as an error. */
  tone?: 'success' | 'danger'
  /** Your checks' answers, each under its field (`date` under the calendar, `time` on the times). */
  errors?: Partial<Record<Field, ReactNode>>
  /** What the form holds when it shows again after a failed send, the day and time included. */
  defaultValues?: Partial<Record<Field, string>>
  /** Its words, for another language: the fields, the time prompt, the zone note and the no-times line. */
  labels?: BookingLabels
  /** Default 'Book'. */
  buttonLabel?: ReactNode
  /** A small line under the button: how you confirm. */
  note?: ReactNode
  /** Today's date on the venue's clock ('2027-03-10'). Left out, it is worked out in the browser. */
  today?: string
  /** For the calendar and times. Default 'en-GB'. */
  locale?: string
  /** The day each week starts on in the calendar ('mon'); the locale's own without it. */
  firstDayOfWeek?: FirstDayOfWeek
  /** 12 or 24, to set the clock whatever the locale's own. */
  hourCycle?: 12 | 24
  /** Names a hidden field a person never fills and a bot often does ('website'). Off by default. */
  honeypot?: string
  /** More fields after the note: people, a phone line for questions, consent. */
  children?: ReactNode
  /** Classes for the `<form>`, merged with its own. */
  className?: string
}

const free = (slots: Slot[]) => slots.some((s) => typeof s === 'string' || !s.taken)
const isFree = (slots: Slot[], time: string | undefined) =>
  !!time && slots.some((s) => (typeof s === 'string' ? s === time : s.time === time && !s.taken))

/**
  A booking section: a calendar of the days with free times, the chosen day's times, then name,
  email, an optional note and your own fields, and Book. Posts `date`, `time` and `timeZone` with
  the fields, like ContactForm, and shows your answer the same way. The calendar and times need the
  page's script.
*/
export function Booking({
  availability,
  timeZone,
  action,
  method = 'post',
  message,
  tone = 'success',
  errors,
  defaultValues,
  labels,
  buttonLabel = 'Book',
  note,
  today,
  locale = 'en-GB',
  firstDayOfWeek,
  hourCycle,
  honeypot,
  children,
  className,
}: BookingProps) {
  const hydrated = useHydrated()
  const days = useMemo(() => new Map(availability.map((d) => [d.date, d.slots])), [availability])
  const open = useCallback(
    (day: string) => free(days.get(day) ?? []) && (!today || day >= today),
    [days, today],
  )
  const [date, setDate] = useState<string | null>(() => {
    const wanted = defaultValues?.date
    if (wanted && open(wanted)) return wanted
    return [...days.keys()].sort().find(open) ?? null
  })
  const [time, setTime] = useState<string | null>(() =>
    date && isFree(days.get(date) ?? [], defaultValues?.time) ? (defaultValues?.time ?? null) : null,
  )
  const [month] = useState(() => firstMonth(date, today))
  const [missingTime, setMissingTime] = useState(false)

  // A site's error stands until the visitor edits its field (ContactForm's rule); a new answer shows again.
  const [edited, setEdited] = useState(NONE)
  const [answered, setAnswered] = useState(errors)
  if (answered !== errors) {
    setAnswered(errors)
    setEdited(NONE)
  }
  const clearEdits = useCallback(() => setEdited(NONE), [])
  const edit = (name: Field) => setEdited((was) => (was.has(name) ? was : new Set(was).add(name)))
  const errorOf = (name: Field) => (edited.has(name) ? undefined : errors?.[name])

  const form = useRef<HTMLFormElement>(null)
  const times = useRef<HTMLDivElement>(null)
  const timeCheck = useRef<HTMLInputElement>(null)
  const chooseTime = labels?.chooseTime ?? 'Choose a time'
  const focusTimes = () =>
    times.current
      ?.querySelector<HTMLElement>('input[type="radio"]:checked, input[type="radio"]:not(:disabled)')
      ?.focus()

  // The browser's own check: no time, no send. Its message is ours, shown on the times.
  useEffect(() => {
    timeCheck.current?.setCustomValidity(time ? '' : chooseTime)
  }, [time, chooseTime])

  // after a send with errors, the first field in error takes focus
  useEffect(() => {
    if (!errors || !Object.values(errors).some(Boolean)) return
    if (errors.date || errors.time) focusTimes()
    else form.current?.querySelector<HTMLElement>('[data-slot="input"][aria-invalid="true"]')?.focus()
  }, [errors])

  const field = (name: TextFieldName, fallback: string) => {
    const error = errorOf(name)
    return {
      name,
      label: labels?.[name] ?? fallback,
      defaultValue: defaultValues?.[name],
      isInvalid: error ? true : undefined,
      errorMessage: error,
      onChange: error ? () => edit(name) : undefined,
    }
  }

  const day = new DateText(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })
  const slots = date ? (days.get(date) ?? []) : []
  const timeError = missingTime ? chooseTime : errorOf('time')
  const dateError = errorOf('date')
  const failed = tone === 'danger' && message != null && message !== ''
  const calendarLabel = labels?.date ?? 'Date'
  const unavailable = (d: DateValue) => !open(writeDate(d))

  const calendar = hydrated ? (
    <I18nProvider locale={locale}>
      <RACCalendar
        data-slot="calendar"
        aria-label={calendarLabel}
        value={readDate(date) ?? null}
        onChange={(d: DateValue) => {
          const picked = writeDate(d)
          setDate(picked)
          setTime((was) => (isFree(days.get(picked) ?? [], was ?? undefined) ? was : null))
          edit('date')
        }}
        minValue={readDate(today ?? todayIn(timeZone)) ?? undefined}
        isDateUnavailable={unavailable}
        defaultFocusedValue={month ?? undefined}
        firstDayOfWeek={firstDayOfWeek}
        className={calendarStyles(1)}
      >
        <CalendarHeader />
        <CalendarMonths current={currentDay(today, timeZone)} />
      </RACCalendar>
    </I18nProvider>
  ) : (
    <MonthPreview
      month={month}
      locale={locale}
      firstDayOfWeek={firstDayOfWeek}
      flags={(d) => {
        const iso = d.toString()
        return {
          selected: iso === date,
          current: iso === today,
          unavailable: !free(days.get(iso) ?? []) || undefined,
          disabled: (today && iso < today) || undefined,
        }
      }}
    />
  )

  return (
    <form
      ref={form}
      data-slot="booking"
      action={action}
      method={typeof action === 'string' ? method : undefined}
      className={cn('flex flex-col gap-8', className)}
    >
      <div className="grid gap-8 lg:grid-cols-[19.25rem_minmax(0,1fr)] lg:gap-x-(--gutter)">
        <div className="flex flex-col gap-2">
          {calendar}
          {dateError ? (
            <p data-slot="booking-date-error" className="text-small text-danger">
              {dateError}
            </p>
          ) : null}
        </div>
        <div ref={times} className="flex flex-col gap-3">
          <TimeSlots
            key={date ?? ''}
            label={date ? day.format(new Date(`${date}T00:00:00Z`)) : calendarLabel}
            slots={slots}
            value={time}
            onChange={(t) => {
              setTime(t)
              setMissingTime(false)
              edit('time')
            }}
            isInvalid={timeError ? true : undefined}
            errorMessage={timeError}
            labels={labels}
            empty={labels?.noTimes}
            locale={locale}
            hourCycle={hourCycle}
          />
          {/* no name, so nothing posts: it only carries the browser's "Choose a time" check */}
          <div aria-hidden="true" className="sr-only">
            <input
              ref={timeCheck}
              tabIndex={-1}
              onInvalid={(e) => {
                e.preventDefault()
                setMissingTime(true)
                const first = [...(e.currentTarget.form?.elements ?? [])].find(
                  (el) => 'validity' in el && !(el as HTMLInputElement).validity.valid,
                )
                if (first === e.currentTarget) focusTimes()
              }}
            />
          </div>
          <ZoneNote timeZone={timeZone} label={labels?.zone} />
        </div>
      </div>
      <input type="hidden" name="date" value={date ?? ''} />
      <input type="hidden" name="time" value={time ?? ''} />
      <input type="hidden" name="timeZone" value={timeZone} />
      <div className="grid gap-5 sm:grid-cols-2 sm:gap-x-(--gutter)">
        <TextField {...field('name', 'Name')} isRequired autoComplete="name" />
        <TextField {...field('email', 'Email')} isRequired type="email" autoComplete="email" />
      </div>
      <TextArea {...field('note', 'Note')} rows={3} />
      {children}
      {honeypot ? <Honeypot name={honeypot} /> : null}
      <ActionSettled onSettle={clearEdits} />
      <div className="flex flex-col items-start gap-3">
        <SendButton>{buttonLabel}</SendButton>
        {note ? <p className="text-small text-muted">{note}</p> : null}
        <p
          role={failed ? 'alert' : 'status'}
          data-slot="booking-message"
          className={cn('text-small font-medium empty:sr-only', failed ? 'text-danger' : 'text-success')}
        >
          {message}
        </p>
      </div>
    </form>
  )
}

/** The submit button reads its form's status: pending while a function action runs. */
function SendButton({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus()
  return (
    <Button type="submit" isPending={pending} className="max-sm:w-full">
      {children}
    </Button>
  )
}
