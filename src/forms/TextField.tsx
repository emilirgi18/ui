'use client'
import {
  Input,
  TextArea as RACTextArea,
  TextField as RACTextField,
  type TextFieldProps as RACTextFieldProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass } from '../lib/compose.js'
import {
  FieldDescription,
  FieldError,
  FieldLabel,
  fieldStyles,
  inputStyles,
  type FieldParts,
} from './Field.js'

export type TextFieldProps = Omit<RACTextFieldProps, 'children'> &
  FieldParts & {
    placeholder?: string
    /** Classes for the <input>. */
    inputClassName?: string
  }

/** A labelled text input with optional help and error text, all linked for screen readers. */
export function TextField({
  label,
  description,
  errorMessage,
  placeholder,
  inputClassName,
  className,
  ...props
}: TextFieldProps) {
  return (
    <RACTextField data-slot="text-field" {...props} className={composeClass(className, fieldStyles)}>
      {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
      <Input data-slot="input" placeholder={placeholder} className={cn(inputStyles, inputClassName)} />
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </RACTextField>
  )
}

export type TextAreaProps = TextFieldProps & {
  /** Visible lines before it scrolls. */
  rows?: number
}

/** A labelled multi-line input that the reader can make taller. */
export function TextArea({
  label,
  description,
  errorMessage,
  placeholder,
  rows = 4,
  inputClassName,
  className,
  ...props
}: TextAreaProps) {
  return (
    <RACTextField data-slot="text-field" {...props} className={composeClass(className, fieldStyles)}>
      {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
      <RACTextArea
        data-slot="input"
        rows={rows}
        placeholder={placeholder}
        className={cn(inputStyles, 'h-auto resize-y py-2.5 leading-[26px]', inputClassName)}
      />
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </RACTextField>
  )
}
