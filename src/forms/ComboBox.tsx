'use client'
import type { ReactNode } from 'react'
import {
  Button as RACButton,
  ComboBox as RACComboBox,
  Input,
  ListBox,
  Popover as RACPopover,
  useFilter,
  type ComboBoxProps as RACComboBoxProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'
import { ChevronDownIcon } from '../lib/icons.js'
import { surfaceStyles } from '../overlays/styles.js'
import {
  FieldDescription,
  FieldError,
  FieldLabel,
  fieldStyles,
  inputStyles,
  type FieldParts,
} from './Field.js'
import { SelectItem, SelectSection } from './Select.js'

export type ComboBoxProps<T extends object> = Omit<RACComboBoxProps<T>, 'children'> &
  FieldParts & {
    /** The options: `items` plus a render function, or static `ComboBoxItem`s. */
    items?: Iterable<T>
    /** `ComboBoxItem`s, or a function that draws one for each of `items`. */
    children: ReactNode | ((item: T) => ReactNode)
    /** Shown while the input is empty; it never takes the label's place. */
    placeholder?: string
    /** What the list says when nothing matches what was typed. */
    emptyLabel?: ReactNode
    /** Classes for the <input>. */
    inputClassName?: string
  }

/**
 * A text field with a list of suggestions: type to filter (ignoring case and accents), arrow keys to
 * move, Enter to pick, Escape to close. `allowsCustomValue` keeps text that matches no option. One
 * value; for several, wait for TagInput.
 */
export function ComboBox<T extends object>({
  label,
  description,
  errorMessage,
  items,
  children,
  placeholder,
  emptyLabel = 'No matches',
  inputClassName,
  defaultFilter,
  className,
  ...props
}: ComboBoxProps<T>) {
  const { contains } = useFilter({ sensitivity: 'base' })
  return (
    <RACComboBox
      data-slot="combo-box"
      defaultFilter={defaultFilter ?? contains}
      allowsEmptyCollection
      {...props}
      className={composeClass(className, fieldStyles)}
    >
      {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
      <div className="relative">
        <Input
          data-slot="input"
          placeholder={placeholder}
          className={cn(inputStyles, 'pr-11', inputClassName)}
        />
        <RACButton
          data-slot="combo-box-button"
          className={cn(
            'absolute top-1/2 right-1 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-control text-muted',
            // 44px on a touch screen: the field's right padding is already that wide, so nothing moves
            'pointer-coarse:right-0 pointer-coarse:size-11',
            'hovered:bg-surface-2 hovered:text-ink',
            focusRing,
          )}
        >
          <ChevronDownIcon className="size-4" />
        </RACButton>
      </div>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
      <RACPopover data-slot="popover" offset={6} className={cn(surfaceStyles, 'min-w-(--trigger-width)')}>
        <ListBox
          items={items}
          renderEmptyState={() => <p className="px-2.5 py-2 text-body text-muted">{emptyLabel}</p>}
          className="max-h-72 overflow-auto p-1 outline-none"
        >
          {children}
        </ListBox>
      </RACPopover>
    </RACComboBox>
  )
}

/** An option in a ComboBox: the same row as SelectItem. Set `textValue` when it holds more than text. */
export const ComboBoxItem = SelectItem
/** A titled group of options in a ComboBox. */
export const ComboBoxSection = SelectSection
