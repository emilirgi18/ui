'use client'
import {
  Input,
  TextArea as RACTextArea,
  TextField as RACTextField,
  type TextFieldProps as RACTextFieldProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass } from '../lib/compose.js'
import { useTypedText } from '../lib/typed.js'
import { checkWhileInvalid } from '../lib/live-check.js'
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
    /** Shown while the input is empty; it never takes the label's place. */
    placeholder?: string
    /** Classes for the <input>. */
    inputClassName?: string
  }

/**
  A labelled text input with optional help and error text, all linked for screen readers. Text typed
  before the page's script runs stays when it arrives.
*/
export function TextField({
  label,
  description,
  errorMessage,
  placeholder,
  inputClassName,
  className,
  value,
  defaultValue,
  onChange,
  ...props
}: TextFieldProps) {
  const { field, input } = useTypedText(value, defaultValue, onChange)
  return (
    <RACTextField
      data-slot="text-field"
      {...props}
      {...field}
      className={composeClass(className, fieldStyles)}
    >
      {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
      <Input
        ref={input}
        data-slot="input"
        onInput={checkWhileInvalid}
        placeholder={placeholder}
        className={cn(inputStyles, inputClassName)}
      />
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </RACTextField>
  )
}

export type TextAreaProps = TextFieldProps & {
  /** Visible lines before it scrolls. */
  rows?: number
}

/** A labelled multi-line input that the reader can make taller. Keeps text typed before the script. */
export function TextArea({
  label,
  description,
  errorMessage,
  placeholder,
  rows = 4,
  inputClassName,
  className,
  value,
  defaultValue,
  onChange,
  ...props
}: TextAreaProps) {
  const { field, input } = useTypedText<HTMLTextAreaElement>(value, defaultValue, onChange)
  return (
    <RACTextField
      data-slot="text-field"
      {...props}
      {...field}
      className={composeClass(className, fieldStyles)}
    >
      {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
      <RACTextArea
        ref={input}
        data-slot="input"
        onInput={checkWhileInvalid}
        rows={rows}
        placeholder={placeholder}
        className={cn(inputStyles, 'h-auto resize-y py-2.5 leading-[26px]', inputClassName)}
      />
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </RACTextField>
  )
}
