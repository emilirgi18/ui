'use client'
import type { ReactNode } from 'react'
import {
  FieldError as RACFieldError,
  Label as RACLabel,
  Text,
  type FieldErrorProps,
  type LabelProps,
  type TextProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass } from '../lib/compose.js'

// the parts that style their own controls import these from here as before
export { fieldStyles, inputStyles } from './field-styles.js'

export type FieldLabelProps = LabelProps & {
  /** Marks the field as required, visually (screen readers hear it from the control). */
  isRequired?: boolean
}

/**
 * A field's visible label, tied to its control by the field around it. `isRequired` adds a mark for
 * the eye; the control itself tells a screen reader.
 */
export function FieldLabel({ isRequired, className, children, ...props }: FieldLabelProps) {
  return (
    <RACLabel
      data-slot="field-label"
      {...props}
      className={cn('w-fit cursor-default text-small font-medium text-ink', className)}
    >
      {children}
      {isRequired ? (
        <span aria-hidden="true" className="text-danger">
          {' '}
          *
        </span>
      ) : null}
    </RACLabel>
  )
}

/** Help under a field, linked to it by aria-describedby. */
export function FieldDescription({ className, ...props }: TextProps) {
  return (
    <Text
      data-slot="field-description"
      slot="description"
      {...props}
      className={cn('text-small text-muted', className)}
    />
  )
}

/** The field's error, shown only while it is invalid and linked to it for screen readers. */
export function FieldError({ className, ...props }: FieldErrorProps) {
  return (
    <RACFieldError
      data-slot="field-error"
      {...props}
      className={composeClass(className, 'text-small text-danger')}
    />
  )
}

/** What every field component takes on top of React Aria's props. */
export type FieldParts = {
  /** The words above the control; they name it for screen readers. */
  label?: ReactNode
  /** Help under the control. */
  description?: ReactNode
  /** The error text; a function receives React Aria's validation result. */
  errorMessage?: FieldErrorProps['children']
}
