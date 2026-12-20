'use client'
import {
  DateField as RACDateField,
  DateInput,
  DateSegment,
  I18nProvider,
  type DateFieldProps as RACDateFieldProps,
  type DateValue,
} from 'react-aria-components'
import { composeClass } from '../lib/compose.js'
import { FieldDescription, FieldError, FieldLabel, fieldStyles, type FieldParts } from '../forms/Field.js'
import {
  IsoInput,
  dateInputStyles,
  segmentStyles,
  useIsoDateProps,
  type IsoValueProps,
} from './field-parts.js'
import type { Granularity } from './values.js'

type Replaced =
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'minValue'
  | 'maxValue'
  | 'placeholderValue'
  | 'granularity'
  | 'children'

export type DateFieldProps = Omit<RACDateFieldProps<DateValue>, Replaced> &
  FieldParts &
  IsoValueProps & {
    /** 'day' (the default) for a date; 'hour', 'minute' or 'second' add a time ('2027-03-12T10:00'). */
    granularity?: Granularity
    /** The zone a moment ('…Z' or with an offset) is shown in, and given back in. */
    timeZone?: string
    /** Sets the order of the segments and the clock. Default 'en-GB'. */
    locale?: string
  }

/**
  A date typed in segments (day, month, year), or stepped with the arrow keys. Takes and gives ISO
  strings: '2027-03-12'. `name` puts the same string in the form's data.
*/
export function DateField({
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
  locale = 'en-GB',
  name,
  form,
  className,
  ...props
}: DateFieldProps) {
  const iso = useIsoDateProps({ value, defaultValue, onChange, minValue, maxValue }, granularity, timeZone)
  return (
    <I18nProvider locale={locale}>
      <RACDateField
        data-slot="date-field"
        {...props}
        {...iso.props}
        granularity={granularity}
        className={composeClass(className, fieldStyles)}
      >
        {({ state }) => (
          <>
            {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
            <DateInput data-slot="date-input" className={dateInputStyles}>
              {(segment) => <DateSegment segment={segment} className={segmentStyles} />}
            </DateInput>
            <IsoInput name={name} form={form} value={iso.write(state.value)} isDisabled={props.isDisabled} />
            {description ? <FieldDescription>{description}</FieldDescription> : null}
            <FieldError>{errorMessage}</FieldError>
          </>
        )}
      </RACDateField>
    </I18nProvider>
  )
}
