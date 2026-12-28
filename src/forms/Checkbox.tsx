'use client'
import {
  CheckboxButton,
  CheckboxField,
  CheckboxFieldContext,
  CheckboxGroup as RACCheckboxGroup,
  composeRenderProps,
  useSlottedContext,
  type CheckboxGroupProps as RACCheckboxGroupProps,
  type CheckboxProps as RACCheckboxProps,
} from 'react-aria-components'
import { composeClass } from '../lib/compose.js'
import { useHydrated } from '../lib/hydrated.js'
import { useKeptToggle } from '../lib/kept-choice.js'
import { FieldDescription, FieldError, FieldLabel, type FieldParts } from './Field.js'
import { CheckIcon, MinusIcon } from '../lib/icons.js'
import { splitChoiceProps } from './choice-props.js'

/**
 * A choice row: the control and its label, the whole row pressable. `group/choice` is the row alone
 * (a CheckboxGroup or RadioGroup around it is a `group` too), for the looks before the script.
 */
export const choiceRowStyles =
  'group group/choice flex w-fit cursor-pointer items-center gap-3 text-body text-ink pointer-coarse:min-h-11 data-disabled:cursor-not-allowed data-disabled:opacity-50'

/** The box itself, inside an element with `group` and React Aria's data attributes. */
export const checkboxBoxStyles = [
  'grid size-5 shrink-0 place-items-center rounded-[5px] border border-line-strong bg-surface text-action-ink',
  'group-data-hovered:border-ink/60',
  'group-data-selected:border-action group-data-selected:bg-action',
  'group-data-indeterminate:border-action group-data-indeterminate:bg-action',
  'group-data-invalid:border-danger',
  'group-data-focus-visible:outline-2 group-data-focus-visible:outline-offset-2 group-data-focus-visible:outline-focus',
].join(' ')

/*
  Before the page's script runs, React Aria's `data-selected` and `data-focus-visible` stay where
  the server put them, so the box, switch and radio follow the native input in their row instead:
  ticked, unticked or picked, they show it at once.
*/
const checkboxBoxBeforeScript = [
  'grid size-5 shrink-0 place-items-center rounded-[5px] border border-line-strong bg-surface text-action-ink',
  'group-has-checked/choice:border-action group-has-checked/choice:bg-action',
  'group-data-indeterminate:border-action group-data-indeterminate:bg-action',
  'group-data-invalid:border-danger',
  'group-has-focus-visible/choice:outline-2 group-has-focus-visible/choice:outline-offset-2 group-has-focus-visible/choice:outline-focus',
].join(' ')

export type CheckboxProps = RACCheckboxProps

/**
 * A checkbox and its label. `isIndeterminate` shows a dash (some of a group chosen). A tick made
 * before the page's script runs stays.
 */
export function Checkbox({ className, children, ...props }: CheckboxProps) {
  const [field, button] = splitChoiceProps(props)
  const given = useSlottedContext(CheckboxFieldContext, props.slot)?.isSelected !== undefined
  const kept = useKeptToggle(props, given)
  const hydrated = useHydrated()
  return (
    <CheckboxField data-slot="checkbox-field" {...field} {...kept} className="contents">
      <CheckboxButton data-slot="checkbox" {...button} className={composeClass(className, choiceRowStyles)}>
        {composeRenderProps(children, (children, { isSelected, isIndeterminate }) => (
          <>
            <span data-slot="checkbox-box" className={hydrated ? checkboxBoxStyles : checkboxBoxBeforeScript}>
              {isIndeterminate ? (
                <MinusIcon className="size-3.5" />
              ) : hydrated ? (
                isSelected ? (
                  <CheckIcon className="size-3.5" />
                ) : null
              ) : (
                <CheckIcon className="invisible size-3.5 group-has-checked/choice:visible" />
              )}
            </span>
            {children}
          </>
        ))}
      </CheckboxButton>
    </CheckboxField>
  )
}

export type CheckboxGroupProps = Omit<RACCheckboxGroupProps, 'children'> &
  FieldParts & {
    /** The group's Checkboxes. */
    children: React.ReactNode
  }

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
