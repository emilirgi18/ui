'use client'
import {
  Button as RACButton,
  Input,
  SearchField as RACSearchField,
  type SearchFieldProps as RACSearchFieldProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'
import { CloseIcon, SearchIcon } from '../lib/icons.js'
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

export type SearchFieldProps = Omit<RACSearchFieldProps, 'children'> &
  FieldParts & {
    /** Shown while the input is empty; it never takes the label's place. */
    placeholder?: string
    /** The clear button's name; React Aria's own ("Clear search", translated) if left out. */
    clearLabel?: string
    /** Classes for the <input>. */
    inputClassName?: string
  }

/**
 * A search input: a search icon, and a clear button once there is text. Escape clears it, Enter
 * submits (`onSubmit`). Without a visible `label`, give it an `aria-label`.
 */
export function SearchField({
  label,
  description,
  errorMessage,
  placeholder,
  clearLabel,
  inputClassName,
  className,
  value,
  defaultValue,
  onChange,
  ...props
}: SearchFieldProps) {
  // what was typed before the page's script stays when it arrives
  const { field, input } = useTypedText(value, defaultValue, onChange)
  return (
    <RACSearchField
      data-slot="search-field"
      {...props}
      {...field}
      className={composeClass(className, fieldStyles)}
    >
      {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
      <div className="relative">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
        <Input
          ref={input}
          data-slot="input"
          onInput={checkWhileInvalid}
          placeholder={placeholder}
          className={cn(
            inputStyles,
            'pr-11 pl-9 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden',
            inputClassName,
          )}
        />
        <RACButton
          data-slot="search-clear"
          {...(clearLabel ? { 'aria-label': clearLabel } : {})}
          className={cn(
            'absolute top-1/2 right-1 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-control text-muted',
            // 44px on a touch screen: the field's right padding is already that wide, so nothing moves
            'pointer-coarse:right-0 pointer-coarse:size-11',
            'hovered:bg-surface-2 hovered:text-ink group-data-empty:hidden',
            focusRing,
          )}
        >
          <CloseIcon className="size-4" />
        </RACButton>
      </div>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </RACSearchField>
  )
}
