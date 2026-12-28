'use client'
import { useRef, useState } from 'react'
import {
  ColorSwatch,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  Input,
  TextField as RACTextField,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { useTypedBeforeScript } from '../lib/typed.js'
import { checkWhileInvalid } from '../lib/live-check.js'
import { FieldDescription, FieldError, FieldLabel, type FieldParts } from './Field.js'
import { fieldStyles, inputStyles } from './field-styles.js'
import { normalizeHex } from './hex.js'

export type ColorSwatchOption = string | { color: string; label: string }

export type ColorFieldProps = FieldParts & {
  /** Posts the colour as `#rrggbb` under this name. */
  name?: string
  /** `#rrggbb`, or '' for none. */
  value?: string
  /** The colour at first, when the field keeps its own state: `#rrggbb`, or '' for none. */
  defaultValue?: string
  /** Called with `#rrggbb` (or '') when a colour is typed and left, or a swatch is picked. */
  onChange?: (hex: string) => void
  /** Colours to pick from, under the field: hex strings, or `{ color, label }` to name them. */
  swatches?: ColorSwatchOption[]
  /** Shown while the field is empty; it never takes the label's place. */
  placeholder?: string
  /** A colour must be given: the field is marked required and checked when the form is sent. */
  isRequired?: boolean
  /** Greys the field and its swatches out: nothing can be typed or picked. */
  isDisabled?: boolean
  /** Shows the field as wrong, with `errorMessage`, whatever its value. */
  isInvalid?: boolean
  /** `native` (the default) blocks the form's submit while the field is wrong; `aria` only marks it. */
  validationBehavior?: 'native' | 'aria'
  /**
    Its words, for another language: `invalid`, the error for a code that is not a colour, and `swatches`,
    the presets' group name.
  */
  labels?: { invalid?: string; swatches?: string }
  /** Classes for the field's root, merged with its own. */
  className?: string
}

/**
  A colour as a hex code, with a swatch of it before the text and optional preset swatches under
  it. Takes "1f6feb", "#1F6FEB" or "#1f6" and shows `#1f6feb` once you leave the field; anything
  else is refused in words. Posts `#rrggbb`.
*/
export function ColorField({
  label,
  description,
  errorMessage,
  name,
  value,
  defaultValue = '',
  onChange,
  swatches,
  placeholder = '#000000',
  isRequired,
  isDisabled,
  isInvalid,
  validationBehavior = 'native',
  labels = {},
  className,
}: ColorFieldProps) {
  const { invalid = 'Enter a colour like #1f6feb', swatches: swatchesLabel = 'Preset colours' } = labels
  const [own, setOwn] = useState(() => normalizeHex(defaultValue) ?? '')
  const committed = value ?? own
  const [text, setText] = useState(value ?? defaultValue)
  const [bad, setBad] = useState(false)
  // follow a controlled value that the app changes
  const [seen, setSeen] = useState(value)
  if (value !== seen) {
    setSeen(value)
    if (value !== undefined && normalizeHex(text) !== value) setText(value)
  }

  const native = validationBehavior === 'native'
  const current = normalizeHex(text)
  const commit = (next: string) => {
    setText(next)
    setBad(false)
    if (next === committed) return
    if (value === undefined) setOwn(next)
    onChange?.(next)
  }
  const settle = (typed: string) => {
    const hex = normalizeHex(typed)
    if (typed.trim() === '') commit('')
    else if (hex) commit(hex)
    else setBad(true)
  }
  const leave = () => settle(text)
  // what was typed before the page's script stays; settled as leaving the field would, unless the
  // visitor is still in it
  const input = useRef<HTMLInputElement>(null)
  useTypedBeforeScript(input, text, (typed, focused) => {
    setText(typed)
    if (!focused) settle(typed)
  })

  return (
    <div data-slot="color-field" className={cn(fieldStyles, className)}>
      <RACTextField
        value={text}
        onChange={(t) => {
          setText(t)
          if (bad && (t.trim() === '' || normalizeHex(t))) setBad(false)
        }}
        onBlur={leave}
        onKeyDown={(e) => {
          if (e.key === 'Enter') leave()
        }}
        // native: React Aria shows the refusal on leaving the field or submitting, as every text field
        validate={native ? (t) => (t.trim() === '' || normalizeHex(t) ? null : invalid) : undefined}
        isRequired={isRequired}
        isDisabled={isDisabled}
        isInvalid={isInvalid || (!native && bad) || undefined}
        validationBehavior={validationBehavior}
        className={fieldStyles}
      >
        {label ? <FieldLabel isRequired={isRequired}>{label}</FieldLabel> : null}
        <div className="relative">
          {current ? (
            <ColorSwatch
              color={current}
              data-slot="color-field-swatch"
              className="pointer-events-none absolute top-1/2 left-2 size-7 -translate-y-1/2 rounded-[6px] border border-line"
            />
          ) : (
            <span
              aria-hidden="true"
              data-slot="color-field-swatch"
              className="pointer-events-none absolute top-1/2 left-2 size-7 -translate-y-1/2 rounded-[6px] border border-dashed border-line-strong"
            />
          )}
          <Input
            ref={input}
            data-slot="input"
            onInput={checkWhileInvalid}
            placeholder={placeholder}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            className={cn(inputStyles, 'pl-12 font-mono')}
          />
        </div>
        {description ? <FieldDescription>{description}</FieldDescription> : null}
        <FieldError>{!native && bad ? invalid : errorMessage}</FieldError>
      </RACTextField>
      {swatches && swatches.length > 0 ? (
        <ColorSwatchPicker
          aria-label={swatchesLabel}
          data-slot="color-field-swatches"
          // a colour matching no swatch selects none
          value={current ?? '#0000'}
          onChange={(color) => {
            if (!isDisabled) commit(color.toString('hex').toLowerCase())
          }}
          className="flex flex-wrap gap-2"
        >
          {swatches.map((option) => {
            const color = typeof option === 'string' ? option : option.color
            const name = typeof option === 'string' ? undefined : option.label
            return (
              <ColorSwatchPickerItem
                key={color}
                color={color}
                isDisabled={isDisabled}
                className={cn(
                  'size-8 cursor-pointer rounded-[6px] pointer-coarse:size-11',
                  'data-selected:shadow-[0_0_0_2px_var(--color-bg),0_0_0_4px_var(--color-ink)]',
                  'data-disabled:cursor-not-allowed data-disabled:opacity-50',
                  focusRing,
                )}
              >
                <ColorSwatch colorName={name} className="size-full rounded-[inherit] border border-line" />
              </ColorSwatchPickerItem>
            )
          })}
        </ColorSwatchPicker>
      ) : null}
      {name ? <input type="hidden" name={name} value={current ?? text} disabled={isDisabled} /> : null}
    </div>
  )
}
