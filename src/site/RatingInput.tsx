'use client'
import { useState } from 'react'
import { Radio, RadioGroup, type RadioGroupProps } from 'react-aria-components'
import { FieldDescription, FieldError, FieldLabel, type FieldParts } from '../forms/Field.js'
import { cn } from '../lib/cn.js'
import { composeClass } from '../lib/compose.js'

export type RatingInputLabels = {
  /** Each star's name, and the chosen value written beside the stars. `{count}` is filled in. */
  stars?: { one: string; other: string }
}

export type RatingInputProps = Omit<
  RadioGroupProps,
  'children' | 'value' | 'defaultValue' | 'onChange' | 'orientation'
> &
  FieldParts & {
    /** Posted under this name: `rating` by default. */
    name?: string
    value?: number | null
    defaultValue?: number
    onChange?: (value: number) => void
    labels?: RatingInputLabels
  }

const STARS = { one: '{count} star', other: '{count} stars' }
const STAR = 'M12 2l2.65 6.36 6.86.55-5.23 4.48 1.6 6.7L12 16.5l-5.88 3.59 1.6-6.7-5.23-4.48 6.86-.55Z'

/**
 * Five stars that are a radio group, for a review form: "1 star" to "5 stars", the arrow keys move and
 * choose, the value posts as `rating` and works before the page's script runs. Pointing at a star fills
 * the stars up to it; the chosen value is also written beside them. Each star is a 44px target on touch.
 */
export function RatingInput({
  label = 'Your rating',
  description,
  errorMessage,
  name = 'rating',
  value,
  defaultValue,
  onChange,
  labels,
  className,
  ...props
}: RatingInputProps) {
  const [own, setOwn] = useState<number | null>(defaultValue ?? null)
  const chosen = value !== undefined ? value : own
  const [pointed, setPointed] = useState<number | null>(null)
  const forms = labels?.stars ?? STARS
  const word = (n: number) =>
    (new Intl.PluralRules().select(n) === 'one' ? forms.one : forms.other).replace('{count}', String(n))
  const lit = pointed ?? chosen ?? 0
  return (
    <RadioGroup
      data-slot="rating-input"
      name={name}
      orientation="horizontal"
      {...props}
      value={chosen === null ? null : String(chosen)}
      onChange={(next) => {
        const n = Number(next)
        if (value === undefined) setOwn(n)
        onChange?.(n)
      }}
      className={composeClass(className, 'group flex flex-col gap-2')}
    >
      {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <div className="flex flex-wrap" onPointerLeave={() => setPointed(null)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Radio
              key={n}
              value={String(n)}
              onHoverStart={() => setPointed(n)}
              className={cn(
                'grid size-10 cursor-pointer place-items-center rounded-[6px] pointer-coarse:size-11',
                'outline-none data-focus-visible:outline-2 data-focus-visible:outline-offset-0 data-focus-visible:outline-focus data-focus-visible:outline-solid',
                'data-disabled:cursor-not-allowed data-disabled:opacity-50',
              )}
            >
              <span className="sr-only">{word(n)}</span>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-7">
                <path
                  d={STAR}
                  data-lit={n <= lit || undefined}
                  className={cn(
                    'fill-transparent stroke-[1.5] [stroke-linejoin:round]',
                    n <= lit ? 'fill-ink stroke-ink' : 'stroke-line-strong group-data-invalid:stroke-danger',
                  )}
                />
              </svg>
            </Radio>
          ))}
        </div>
        {chosen ? (
          <span aria-hidden="true" data-slot="rating-input-value" className="text-small text-muted">
            {word(chosen)}
          </span>
        ) : null}
      </div>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
    </RadioGroup>
  )
}
