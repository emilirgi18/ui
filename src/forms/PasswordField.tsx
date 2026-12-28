'use client'
import { useLayoutEffect, useRef, useState } from 'react'
import {
  Input,
  TextField as RACTextField,
  ToggleButton,
  type TextFieldProps as RACTextFieldProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'
import { useHydrated } from '../lib/hydrated.js'
import { CheckIcon, CircleIcon, EyeIcon, EyeOffIcon } from '../lib/icons.js'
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
import { ruleMet, rulesMinLength, type PasswordRule } from './password-rules.js'

export type PasswordFieldLabels = {
  /** The show button's name; it says whether it is pressed, so the name stays the same. */
  show: string
  /** Under the field while Caps Lock is on. */
  capsLock: string
  /** Read after a rule that is met. */
  met: string
  /** Read after a rule that is not met yet. */
  notMet: string
}

const LABELS: PasswordFieldLabels = {
  show: 'Show password',
  capsLock: 'Caps Lock is on',
  met: 'met',
  notMet: 'not met',
}

export type PasswordFieldProps = Omit<RACTextFieldProps, 'children' | 'type'> &
  FieldParts & {
    /** `current-password` to sign in (default), `new-password` to choose one. */
    autoComplete?: 'current-password' | 'new-password'
    /** The app's rules, each a line that ticks as the visitor types. The app's server checks them too. */
    rules?: readonly PasswordRule[]
    /**
      Its words, for another language: the show button, the Caps Lock line and what is read after each rule.
    */
    labels?: Partial<PasswordFieldLabels>
    /** Shown while the input is empty; it never takes the label's place. */
    placeholder?: string
    /** Classes for the <input>. */
    inputClassName?: string
  }

/**
  A password input (ADR-022 §5). Its `rules` tick as the visitor types and are the field's
  description, read when it is focused; a `minLength` rule also sets the input's `minLength`, so the
  browser checks it before the script runs. Once the script runs: a Show button inside the field
  (`aria-pressed`; pressing it with a pointer leaves focus and the caret in the input) and "Caps Lock
  is on" under it while it is on. Never spell-checked; never filled back in by a form.
*/
export function PasswordField({
  label,
  description,
  errorMessage,
  rules = [],
  labels,
  autoComplete = 'current-password',
  name = 'password',
  placeholder,
  inputClassName,
  className,
  value,
  defaultValue,
  onChange,
  onKeyDown,
  onKeyUp,
  onBlur,
  minLength,
  ...props
}: PasswordFieldProps) {
  const text = { ...LABELS, ...labels }
  const { field, input } = useTypedText(value, defaultValue, onChange)
  const hydrated = useHydrated()
  const [shown, setShown] = useState(false)
  const [caps, setCaps] = useState(false)
  // the caret, kept across the switch between password and text
  const caret = useRef<[number, number] | null>(null)

  useLayoutEffect(() => {
    const el = input.current
    const kept = caret.current
    caret.current = null
    if (el && kept && el === el.ownerDocument.activeElement) el.setSelectionRange(kept[0], kept[1])
  }, [shown, input])

  const toggle = (next: boolean) => {
    const el = input.current
    if (el) caret.current = [el.selectionStart ?? el.value.length, el.selectionEnd ?? el.value.length]
    setShown(next)
  }

  const describe = description != null || rules.length > 0
  return (
    <RACTextField
      data-slot="password-field"
      name={name}
      autoComplete={autoComplete}
      minLength={minLength ?? rulesMinLength(rules)}
      {...props}
      {...field}
      type={shown ? 'text' : 'password'}
      onKeyDown={(e) => {
        setCaps(e.getModifierState('CapsLock'))
        onKeyDown?.(e)
      }}
      onKeyUp={(e) => {
        setCaps(e.getModifierState('CapsLock'))
        onKeyUp?.(e)
      }}
      onBlur={(e) => {
        setCaps(false)
        onBlur?.(e)
      }}
      className={composeClass(className, fieldStyles)}
    >
      {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
      <div className="relative">
        <Input
          ref={input}
          data-slot="input"
          onInput={checkWhileInvalid}
          placeholder={placeholder}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          className={cn(inputStyles, 'pr-12', inputClassName)}
        />
        {hydrated ? (
          <ToggleButton
            data-slot="password-toggle"
            aria-label={text.show}
            isSelected={shown}
            onChange={toggle}
            isDisabled={props.isDisabled}
            preventFocusOnPress
            className={cn(
              'absolute top-1/2 right-1 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-control text-muted',
              'pointer-coarse:right-0 pointer-coarse:size-11',
              'hovered:bg-surface-2 hovered:text-ink is-disabled:cursor-not-allowed',
              focusRing,
            )}
          >
            {shown ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
          </ToggleButton>
        ) : null}
      </div>
      {describe ? (
        <FieldDescription elementType="div" className="flex flex-col gap-1.5">
          {description != null ? <div>{description}</div> : null}
          {rules.length ? (
            <ul data-slot="password-rules" className="flex flex-col gap-1">
              {rules.map((rule, i) => {
                const met = ruleMet(rule, field.value)
                return (
                  <li
                    key={i}
                    data-met={met || undefined}
                    className={cn('flex items-start gap-2', met && 'text-ink')}
                  >
                    {met ? (
                      <CheckIcon className="mt-0.5 size-4 shrink-0 text-success" />
                    ) : (
                      <CircleIcon className="mt-0.5 size-4 shrink-0" />
                    )}
                    <span>
                      {rule.label}
                      <span className="sr-only">{`, ${met ? text.met : text.notMet}`}</span>
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : null}
        </FieldDescription>
      ) : null}
      {hydrated ? (
        // always there once the script runs, so a screen reader hears it appear
        <p
          role="status"
          data-slot="caps-lock"
          className={caps ? 'text-small font-medium text-ink' : 'sr-only'}
        >
          {caps ? text.capsLock : null}
        </p>
      ) : null}
      <FieldError>{errorMessage}</FieldError>
    </RACTextField>
  )
}
