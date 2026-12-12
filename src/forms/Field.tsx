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

/** The column every field stands in: label, control, help, error. */
export const fieldStyles = 'group flex flex-col gap-1.5'

/** Text inputs and select triggers. */
export const inputStyles = [
  'h-11 w-full min-w-0 rounded-control border border-line-strong bg-surface px-3 text-body text-ink',
  'placeholder:text-muted',
  'hovered:border-ink/60',
  'outline-none data-focused:outline-solid data-focused:outline-2 data-focused:outline-offset-2 data-focused:outline-focus',
  'data-invalid:border-danger group-data-invalid:border-danger',
  'data-disabled:cursor-not-allowed data-disabled:opacity-50',
].join(' ')

export type FieldLabelProps = LabelProps & {
  /** Marks the field as required, visually (screen readers hear it from the control). */
  isRequired?: boolean
}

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
  label?: ReactNode
  /** Help under the control. */
  description?: ReactNode
  /** The error text; a function receives React Aria's validation result. */
  errorMessage?: FieldErrorProps['children']
}
