'use client'
import { useId, useMemo, type ReactNode } from 'react'
import { RadioButton, RadioField, RadioGroup, type RadioGroupProps } from 'react-aria-components'
import { FieldDescription, FieldError, FieldLabel, type FieldParts } from '../forms/Field.js'
import { composeClass, focusRing } from '../lib/compose.js'
import { useHydrated } from '../lib/hydrated.js'
import { useKeptRadio } from '../lib/kept-choice.js'
import { tabStopBeforeScript } from '../lib/radio-tab.js'
import { readTime } from './values.js'
import { DateText } from '../lib/date-text.js'

/** A time ('09:30'), or one with a label, taken, or a short note ('2 left'). */
export type Slot = string | { time: string; label?: ReactNode; taken?: boolean; note?: ReactNode }

export type TimeSlotsLabels = {
  morning?: ReactNode
  afternoon?: ReactNode
  evening?: ReactNode
  /** Said after a taken time. Default 'taken'. */
  taken?: string
}

export type TimeSlotsProps = Omit<
  RadioGroupProps,
  'children' | 'value' | 'defaultValue' | 'onChange' | 'orientation'
> &
  FieldParts & {
    /** The day's times, in order. */
    slots: Slot[]
    /** The chosen time ('09:30'), or null for none. */
    value?: string | null
    /** The time chosen at first, when the part keeps its own state. */
    defaultValue?: string | null
    /** Called with the chosen time ('09:30'). */
    onChange?: (time: string) => void
    /** Groups the times under Morning, Afternoon (from 12:00) and Evening (from 17:00). Default true. */
    groups?: boolean
    /**
      The group headings (Morning, Afternoon, Evening) and the word said after a taken time, for another
      language.
    */
    labels?: TimeSlotsLabels
    /** Under the times: whose clock they are on ('Tallinn time'). */
    timeZoneLabel?: ReactNode
    /** Shown when the day has no times. Default 'No times left on this day'. */
    empty?: ReactNode
    /** Sets how times are written. Default 'en-GB' (24-hour). */
    locale?: string
    /** 12 or 24, to set the clock whatever the locale's own. */
    hourCycle?: 12 | 24
  }

const slotStyles = [
  'flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-control border border-line-strong bg-surface px-2 py-1 text-center text-body tabular-nums text-ink',
  'hovered:border-ink/60',
  'data-selected:border-action data-selected:bg-action data-selected:text-action-ink',
  'data-disabled:cursor-not-allowed data-disabled:border-line data-disabled:bg-surface-2 data-disabled:text-muted data-disabled:line-through',
  focusRing,
].join(' ')
// before the page's script runs, the chosen time and the focus ring follow the native radio
const slotBeforeScript = [
  'flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-control border border-line-strong bg-surface px-2 py-1 text-center text-body tabular-nums text-ink',
  'has-checked:border-action has-checked:bg-action has-checked:text-action-ink',
  'data-disabled:cursor-not-allowed data-disabled:border-line data-disabled:bg-surface-2 data-disabled:text-muted data-disabled:line-through',
  'outline-none has-focus-visible:outline-solid has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus',
].join(' ')

const GROUPS = ['morning', 'afternoon', 'evening'] as const
type GroupKey = (typeof GROUPS)[number]
const groupOf = (minutes: number): GroupKey =>
  minutes < 720 ? 'morning' : minutes < 1020 ? 'afternoon' : 'evening'

const normalise = (s: Slot) => (typeof s === 'string' ? { time: s } : s)

/** One time; picked before the page's script runs, it stays picked. */
function TimeSlot({ time, disabled, children }: { time: string; disabled: boolean; children: ReactNode }) {
  const ref = useKeptRadio(time)
  const hydrated = useHydrated()
  return (
    <RadioField value={time} isDisabled={disabled} ref={ref} className="contents">
      <RadioButton
        data-slot="time-slot"
        render={tabStopBeforeScript(hydrated)}
        className={hydrated ? slotStyles : slotBeforeScript}
      >
        {children}
      </RadioButton>
    </RadioField>
  )
}

/**
  One day's times as buttons, one to choose, arrow keys between them (a radio group). A taken time is
  greyed out, struck through and said as taken; it can't be chosen. `name` posts the time ('09:30').
*/
export function TimeSlots({
  slots,
  label,
  description,
  errorMessage,
  groups = true,
  labels,
  timeZoneLabel,
  empty = 'No times left on this day',
  locale = 'en-GB',
  hourCycle,
  className,
  ...props
}: TimeSlotsProps) {
  const id = useId()
  const format = useMemo(() => {
    const cycle = hourCycle ? { hourCycle: hourCycle === 12 ? ('h12' as const) : ('h23' as const) } : {}
    const twelve = /h1[12]/.test(
      new Intl.DateTimeFormat(locale, { hour: 'numeric', ...cycle }).resolvedOptions().hourCycle ?? '',
    )
    // 24-hour times padded ('09:30'), 12-hour ones not ('9:30 AM')
    const f = new DateText(locale, {
      hour: twelve ? 'numeric' : '2-digit',
      minute: '2-digit',
      timeZone: 'UTC',
      ...cycle,
    })
    return (h: number, m: number) => f.format(Date.UTC(2000, 0, 1, h, m))
  }, [locale, hourCycle])
  const items = slots.map(normalise).flatMap((s) => {
    const t = readTime(s.time)
    return t ? [{ ...s, hour: t.hour, minute: t.minute }] : []
  })
  const byGroup = GROUPS.map((g) => ({
    key: g,
    items: items.filter((s) => groupOf(s.hour * 60 + s.minute) === g),
  })).filter((g) => g.items.length)
  const grouped = groups && byGroup.length > 1
  const groupNames: Record<GroupKey, ReactNode> = {
    morning: labels?.morning ?? 'Morning',
    afternoon: labels?.afternoon ?? 'Afternoon',
    evening: labels?.evening ?? 'Evening',
  }
  const taken = labels?.taken ?? 'taken'

  const grid = (list: typeof items) => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2">
      {list.map((s) => (
        <TimeSlot key={s.time} time={s.time} disabled={s.taken === true}>
          <span>{s.label ?? format(s.hour, s.minute)}</span>
          {s.note ? <span className="text-small">{s.note}</span> : null}
          {s.taken ? <span className="sr-only">, {taken}</span> : null}
        </TimeSlot>
      ))}
    </div>
  )

  return (
    <RadioGroup
      data-slot="time-slots"
      {...props}
      // React Aria names an unnamed group itself, and the radios would post under that made-up name:
      // without `name`, an empty `form` keeps them out of every form (React Aria's own trick)
      form={props.name ? props.form : ''}
      className={composeClass(className, 'group flex flex-col gap-3')}
    >
      {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
      {items.length === 0 ? (
        <p className="text-body text-muted">{empty}</p>
      ) : grouped ? (
        byGroup.map((g) => (
          <div key={g.key} role="group" aria-labelledby={`${id}-${g.key}`} className="flex flex-col gap-2">
            <span id={`${id}-${g.key}`} className="text-small font-medium text-muted">
              {groupNames[g.key]}
            </span>
            {grid(g.items)}
          </div>
        ))
      ) : (
        grid(items)
      )}
      {timeZoneLabel || description ? (
        <FieldDescription>
          {timeZoneLabel}
          {timeZoneLabel && description ? ' ' : null}
          {description}
        </FieldDescription>
      ) : null}
      <FieldError>{errorMessage}</FieldError>
    </RadioGroup>
  )
}
