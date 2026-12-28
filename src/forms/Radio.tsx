'use client'
import type { ReactNode } from 'react'
import {
  RadioButton,
  RadioField,
  RadioGroup as RACRadioGroup,
  composeRenderProps,
  type RadioGroupProps as RACRadioGroupProps,
  type RadioProps as RACRadioProps,
} from 'react-aria-components'
import { composeClass } from '../lib/compose.js'
import { useHydrated } from '../lib/hydrated.js'
import { useKeptRadio } from '../lib/kept-choice.js'
import { tabStopBeforeScript } from '../lib/radio-tab.js'
import { choiceRowStyles } from './Checkbox.js'
import { FieldDescription, FieldError, FieldLabel, type FieldParts } from './Field.js'
import { splitChoiceProps } from './choice-props.js'

export type RadioGroupProps = Omit<RACRadioGroupProps, 'children'> &
  FieldParts & {
    /** The group's Radios. */
    children: ReactNode
  }

/** One choice from a few, all visible. Arrow keys move the choice; Tab leaves the group. */
export function RadioGroup({
  label,
  description,
  errorMessage,
  className,
  children,
  ...props
}: RadioGroupProps) {
  return (
    <RACRadioGroup
      data-slot="radio-group"
      {...props}
      className={composeClass(className, 'group flex flex-col gap-2')}
    >
      {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
      <div className="flex flex-col gap-2 group-data-[orientation=horizontal]:flex-row group-data-[orientation=horizontal]:flex-wrap group-data-[orientation=horizontal]:gap-x-6">
        {children}
      </div>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </RACRadioGroup>
  )
}

export type RadioProps = RACRadioProps

/** One choice in a RadioGroup. A radio picked before the page's script runs stays picked. */
export function Radio({ className, children, ...props }: RadioProps) {
  const [field, button] = splitChoiceProps(props)
  const ref = useKeptRadio(props.value)
  const hydrated = useHydrated()
  return (
    <RadioField data-slot="radio-field" {...field} value={props.value} ref={ref} className="contents">
      <RadioButton
        data-slot="radio"
        render={tabStopBeforeScript(hydrated)}
        {...button}
        className={composeClass(className, choiceRowStyles)}
      >
        {composeRenderProps(children, (children) => (
          <>
            <span
              data-slot="radio-dot"
              className={[
                'size-5 shrink-0 rounded-full border border-line-strong bg-surface',
                hydrated
                  ? 'group-data-hovered:border-ink/60 group-data-selected:border-[6px] group-data-selected:border-action'
                  : 'group-has-checked/choice:border-[6px] group-has-checked/choice:border-action',
                'group-data-invalid:border-danger',
                hydrated
                  ? 'group-data-focus-visible:outline-2 group-data-focus-visible:outline-offset-2 group-data-focus-visible:outline-focus'
                  : 'group-has-focus-visible/choice:outline-2 group-has-focus-visible/choice:outline-offset-2 group-has-focus-visible/choice:outline-focus',
              ].join(' ')}
            />
            {children}
          </>
        ))}
      </RadioButton>
    </RadioField>
  )
}
