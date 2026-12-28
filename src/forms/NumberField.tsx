'use client'
import { useContext, useRef, type RefObject } from 'react'
import {
  Button as RACButton,
  Group,
  Input,
  NumberField as RACNumberField,
  NumberFieldStateContext,
  type NumberFieldProps as RACNumberFieldProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'
import { MinusIcon, PlusIcon } from '../lib/icons.js'
import { useTypedBeforeScript } from '../lib/typed.js'
import {
  FieldDescription,
  FieldError,
  FieldLabel,
  fieldStyles,
  inputStyles,
  type FieldParts,
} from './Field.js'

export type NumberFieldProps = Omit<RACNumberFieldProps, 'children'> &
  FieldParts & {
    /** Shown while the input is empty; it never takes the label's place. */
    placeholder?: string
    /** Classes for the <input>. */
    inputClassName?: string
  }

export const stepStyles = cn(
  'grid w-11 shrink-0 cursor-pointer place-items-center text-ink',
  'hovered:bg-surface-2 is-disabled:cursor-not-allowed is-disabled:opacity-50',
  focusRing,
  'focus-ring:-outline-offset-2',
)

/**
 * A number input between − and + buttons. `formatOptions` formats it (currency, percent, units);
 * `minValue`, `maxValue` and `step` bound it. Arrow keys step; the scroll wheel does not change it.
 * The buttons' names come from React Aria, in the page's language.
 */
export function NumberField({
  label,
  description,
  errorMessage,
  placeholder,
  inputClassName,
  className,
  ...props
}: NumberFieldProps) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <RACNumberField
      data-slot="number-field"
      isWheelDisabled
      {...props}
      // min-w-0: in a grid or a flex row the input's own width (20 characters) would hold the
      // field at 345px, past a 320px phone's edge; it still starts at its natural width
      className={composeClass(className, cn(fieldStyles, 'min-w-0'))}
    >
      {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
      <Group
        className={cn(
          inputStyles,
          // on a touch screen the steps and the number are 44px inside the border, the field 46px
          'flex items-stretch overflow-hidden p-0 pointer-coarse:h-[46px]',
          'data-focus-within:outline-solid data-focus-within:outline-2 data-focus-within:outline-offset-2 data-focus-within:outline-focus',
        )}
      >
        <RACButton
          slot="decrement"
          data-slot="number-step"
          className={cn(stepStyles, 'border-r border-line')}
        >
          <MinusIcon className="size-4" />
        </RACButton>
        <Input
          ref={input}
          data-slot="input"
          placeholder={placeholder}
          className={cn(
            'min-w-0 flex-1 bg-transparent px-3 text-center text-body text-ink tabular-nums outline-none',
            inputClassName,
          )}
        />
        <RACButton
          slot="increment"
          data-slot="number-step"
          className={cn(stepStyles, 'border-l border-line')}
        >
          <PlusIcon className="size-4" />
        </RACButton>
      </Group>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
      <TypedNumber input={input} />
    </RACNumberField>
  )
}

/**
  Hands the field what was typed before the page's script ran (see `useTypedBeforeScript`): kept as
  it is while the visitor is still in the field, else settled as leaving it would (parsed, clamped,
  posted). Until the script runs, the field posts the number it started with, from React Aria's
  hidden input.
*/
function TypedNumber({ input }: { input: RefObject<HTMLInputElement | null> }) {
  const state = useContext(NumberFieldStateContext)
  useTypedBeforeScript(input, state?.inputValue ?? '', (typed, focused) => {
    if (focused) state?.setInputValue(typed)
    else state?.commit(typed)
  })
  return null
}
