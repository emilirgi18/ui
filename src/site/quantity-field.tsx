'use client'
import { Button as RACButton, Group, Input, NumberField as RACNumberField } from 'react-aria-components'
import { FieldLabel, fieldStyles, inputStyles } from '../forms/Field.js'
import { stepStyles } from '../forms/NumberField.js'
import { cn } from '../lib/cn.js'
import { useHydrated } from '../lib/hydrated.js'
import { MinusIcon, PlusIcon } from '../lib/icons.js'

export type QuantityFieldProps = {
  /** Posted under this name from the visible input. */
  name?: string
  label: string
  /** Keeps the label for screen readers only: a cart line's "Quantity for {name}". */
  hideLabel?: boolean
  value: number
  onChange: (value: number) => void
  maxValue: number
  className?: string
}

/** A typed quantity as a whole number from 1, or null for anything else. */
export function wholeNumber(text: string | undefined): number | null {
  const trimmed = text?.trim()
  const n = Number(trimmed)
  return trimmed && Number.isInteger(n) && n >= 1 ? n : null
}

/**
 * A whole number from 1 between − and +, for ProductHeader and Cart. The name sits on the visible
 * input (no grouping, no decimals), so what is typed posts even before the page's script runs; React
 * Aria's own `name` would post from a hidden input that typing does not change until then. Internal.
 */
export function QuantityField({
  name = 'quantity',
  label,
  hideLabel,
  value,
  onChange,
  maxValue,
  className,
}: QuantityFieldProps) {
  const hydrated = useHydrated()
  return (
    <RACNumberField
      data-slot="quantity-field"
      isWheelDisabled
      minValue={1}
      maxValue={maxValue}
      step={1}
      formatOptions={{ useGrouping: false, maximumFractionDigits: 0 }}
      value={Math.min(value, maxValue)}
      // an emptied field goes back to 1 when it loses focus
      onChange={(next) => onChange(Number.isNaN(next) ? 1 : next)}
      className={cn(fieldStyles, 'w-36 max-w-full min-w-0', className)}
    >
      <FieldLabel className={hideLabel ? 'sr-only' : undefined}>{label}</FieldLabel>
      <Group
        className={cn(
          inputStyles,
          // on a touch screen the steps and the number are 44px inside the border, the field 46px
          'flex items-stretch overflow-hidden p-0 pointer-coarse:h-[46px]',
          // React Aria's data-focus-within comes with the page's script; until then, the native state
          hydrated
            ? 'data-focus-within:outline-solid data-focus-within:outline-2 data-focus-within:outline-offset-2 data-focus-within:outline-focus'
            : 'focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus',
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
          name={name}
          data-slot="input"
          className="min-w-0 flex-1 bg-transparent px-1 text-center text-body text-ink tabular-nums outline-none"
        />
        <RACButton
          slot="increment"
          data-slot="number-step"
          className={cn(stepStyles, 'border-l border-line')}
        >
          <PlusIcon className="size-4" />
        </RACButton>
      </Group>
    </RACNumberField>
  )
}
