'use client'
import { useMemo } from 'react'
import {
  DateInput,
  DateSegment,
  I18nProvider,
  TimeField as RACTimeField,
  type TimeFieldProps as RACTimeFieldProps,
  type TimeValue,
} from 'react-aria-components'
import { composeClass } from '../lib/compose.js'
import { FieldDescription, FieldError, FieldLabel, fieldStyles, type FieldParts } from '../forms/Field.js'
import { IsoInput, dateInputStyles, segmentStyles, type IsoValueProps } from './field-parts.js'
import { readTime, writeTime } from './values.js'

type Replaced =
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'minValue'
  | 'maxValue'
  | 'placeholderValue'
  | 'granularity'
  | 'children'

export type TimeFieldProps = Omit<RACTimeFieldProps<TimeValue>, Replaced> &
  FieldParts &
  IsoValueProps & {
    /** 'minute' (the default), 'hour', or 'second' (then values carry seconds: '10:00:30'). */
    granularity?: 'hour' | 'minute' | 'second'
    /** Sets the 12- or 24-hour clock unless `hourCycle` is given. Default 'en-GB'. */
    locale?: string
  }

/** A time of day typed in segments, or stepped with the arrow keys. Takes and gives '10:00'. */
export function TimeField({
  label,
  description,
  errorMessage,
  value,
  defaultValue,
  onChange,
  minValue,
  maxValue,
  granularity = 'minute',
  locale = 'en-GB',
  name,
  form,
  className,
  ...props
}: TimeFieldProps) {
  const seconds = granularity === 'second'
  const write = (t: TimeValue | null | undefined) => (t ? writeTime(t, seconds) : null)
  const parsed = useMemo(() => (value === undefined ? undefined : readTime(value)), [value])
  // React Aria reads the default once, as an input does
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const parsedDefault = useMemo(() => readTime(defaultValue), [])
  const min = useMemo(() => readTime(minValue) ?? undefined, [minValue])
  const max = useMemo(() => readTime(maxValue) ?? undefined, [maxValue])
  return (
    <I18nProvider locale={locale}>
      <RACTimeField
        data-slot="time-field"
        {...props}
        value={parsed}
        defaultValue={parsedDefault}
        minValue={min}
        maxValue={max}
        onChange={onChange ? (t) => onChange(write(t)) : undefined}
        granularity={granularity}
        className={composeClass(className, fieldStyles)}
      >
        {({ state }) => (
          <>
            {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
            <DateInput data-slot="date-input" className={dateInputStyles}>
              {(segment) => <DateSegment segment={segment} className={segmentStyles} />}
            </DateInput>
            <IsoInput
              name={name}
              form={form}
              value={write(state.value as TimeValue | null)}
              isDisabled={props.isDisabled}
            />
            {description ? <FieldDescription>{description}</FieldDescription> : null}
            <FieldError>{errorMessage}</FieldError>
          </>
        )}
      </RACTimeField>
    </I18nProvider>
  )
}
