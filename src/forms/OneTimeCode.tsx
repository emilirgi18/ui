'use client'
import { useRef } from 'react'
import {
  Input,
  TextField as RACTextField,
  type TextFieldProps as RACTextFieldProps,
} from 'react-aria-components'
import { composeClass } from '../lib/compose.js'
import { useControlled } from '../lib/controlled.js'
import { useTypedBeforeScript } from '../lib/typed.js'
import { FieldDescription, FieldError, FieldLabel, fieldStyles, type FieldParts } from './Field.js'

const DASHES = /[\s\-‐-―−]/g

/**
 * A code as the app wants it: spaces and dashes dropped (anything but digits for `numeric`),
 * letters upper-cased for `text`, cut to `length`.
 */
export function cleanCode(text: string, length = 6, type: 'numeric' | 'text' = 'numeric'): string {
  const kept = type === 'numeric' ? text.replace(/[^0-9]/g, '') : text.replace(DASHES, '').toUpperCase()
  return [...kept].slice(0, length).join('')
}

/** The lengths account.css draws boxes for. */
const fit = (length: number) => Math.min(12, Math.max(3, Math.round(length) || 6))

export type OneTimeCodeProps = Omit<RACTextFieldProps, 'children' | 'type' | 'inputMode'> &
  FieldParts & {
    /** How many characters: 3 to 12, 6 by default. */
    length?: number
    /** `numeric` (default): digits and the phone's number pad; `text`: letters and digits. */
    type?: 'numeric' | 'text'
    /**
     * Called once the last box fills, with the code, once per code. Posting the form from here
     * surprises people who are still checking it; prefer moving focus to the submit button.
     */
    onComplete?: (code: string) => void
    /** Classes for the <input>. */
    inputClassName?: string
  }

/**
  A one-time code (ADR-022 §4): one input whose characters are drawn in boxes by CSS (account.css),
  so pasting, a phone's code from a message, password managers and screen readers work as for any
  field, before the script too. Once the script runs, what is typed, pasted or filled is cleaned
  (`cleanCode`), so "123 456" and "123-456" become "123456". Posts as `code` unless given a `name`.
*/
export function OneTimeCode({
  label,
  description,
  errorMessage,
  length = 6,
  type = 'numeric',
  onComplete,
  name = 'code',
  inputClassName,
  className,
  value,
  defaultValue,
  onChange,
  ...props
}: OneTimeCodeProps) {
  const n = fit(length)
  const [code, set] = useControlled(value, defaultValue ?? '', onChange)
  const input = useRef<HTMLInputElement>(null)
  // the last code reported, so a full code is reported once
  const done = useRef('')
  const change = (raw: string) => {
    const next = cleanCode(raw, n, type)
    set(next)
    if (next.length < n) done.current = ''
    else if (next !== done.current) {
      done.current = next
      onComplete?.(next)
    }
  }
  // a code typed or filled before the script is cleaned when it arrives
  useTypedBeforeScript(input, code, (typed) => change(typed))

  return (
    <RACTextField
      data-slot="one-time-code"
      name={name}
      autoComplete="one-time-code"
      {...props}
      inputMode={type === 'numeric' ? 'numeric' : 'text'}
      value={code}
      defaultValue={defaultValue}
      onChange={change}
      className={composeClass(className, fieldStyles)}
    >
      {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
      <div data-slot="code-boxes" data-length={n}>
        <div data-slot="code-field">
          <div data-slot="code-cells" aria-hidden="true">
            {Array.from({ length: n }, (_, i) => (
              <span key={i} data-slot="code-cell" data-filled={i < code.length || undefined} />
            ))}
          </div>
          <Input
            ref={input}
            data-slot="input"
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize={type === 'text' ? 'characters' : 'off'}
            className={inputClassName}
          />
        </div>
      </div>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </RACTextField>
  )
}
