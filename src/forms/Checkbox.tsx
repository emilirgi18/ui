'use client'
import {
  CheckboxButton,
  CheckboxField,
  CheckboxGroup as RACCheckboxGroup,
  composeRenderProps,
  type CheckboxGroupProps as RACCheckboxGroupProps,
  type CheckboxProps as RACCheckboxProps,
} from 'react-aria-components'
import { composeClass } from '../lib/compose.js'
import { FieldDescription, FieldError, FieldLabel, type FieldParts } from './Field.js'
import { CheckIcon, MinusIcon } from '../lib/icons.js'
import { splitChoiceProps } from './choice-props.js'

/** A choice row: the control and its label, the whole row pressable. */
export const choiceRowStyles =
  'group flex w-fit cursor-pointer items-center gap-3 text-body text-ink pointer-coarse:min-h-11 data-disabled:cursor-not-allowed data-disabled:opacity-50'

/** The box itself, inside an element with `group` and React Aria's data attributes. */
export const checkboxBoxStyles = [
  'grid size-5 shrink-0 place-items-center rounded-[5px] border border-line-strong bg-surface text-action-ink',
  'group-data-hovered:border-ink/60',
  'group-data-selected:border-action group-data-selected:bg-action',
  'group-data-indeterminate:border-action group-data-indeterminate:bg-action',
  'group-data-invalid:border-danger',
  'group-data-focus-visible:outline-2 group-data-focus-visible:outline-offset-2 group-data-focus-visible:outline-focus',
].join(' ')

export type CheckboxProps = RACCheckboxProps

/** A checkbox and its label. `isIndeterminate` shows a dash (some of a group chosen). */
export function Checkbox({ className, children, ...props }: CheckboxProps) {
  const [field, button] = splitChoiceProps(props)
  return (
    <CheckboxField data-slot="checkbox-field" {...field} className="contents">
      <CheckboxButton data-slot="checkbox" {...button} className={composeClass(className, choiceRowStyles)}>
        {composeRenderProps(children, (children, { isSelected, isIndeterminate }) => (
          <>
            <span data-slot="checkbox-box" className={checkboxBoxStyles}>
              {isIndeterminate ? (
                <MinusIcon className="size-3.5" />
              ) : isSelected ? (
                <CheckIcon className="size-3.5" />
              ) : null}
            </span>
            {children}
          </>
        ))}
      </CheckboxButton>
    </CheckboxField>
  )
}

export type CheckboxGroupProps = Omit<RACCheckboxGroupProps, 'children'> &
  FieldParts & { children: React.ReactNode }

/** Checkboxes under one label; `value` is the list of chosen values. */
export function CheckboxGroup({
  label,
  description,
  errorMessage,
  className,
  children,
  ...props
}: CheckboxGroupProps) {
  return (
    <RACCheckboxGroup
      data-slot="checkbox-group"
      {...props}
      className={composeClass(className, 'group flex flex-col gap-2')}
    >
      {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
      <div className="flex flex-col gap-2">{children}</div>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </RACCheckboxGroup>
  )
}
