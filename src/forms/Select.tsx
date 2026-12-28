'use client'
import {
  Button as RACButton,
  Collection,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Header,
  Popover as RACPopover,
  Select as RACSelect,
  SelectValue,
  composeRenderProps,
  type ListBoxItemProps,
  type ListBoxSectionProps,
  type SelectProps as RACSelectProps,
} from 'react-aria-components'
import type { ReactElement, ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'
import { listItemStyles, surfaceStyles } from '../overlays/styles.js'
import {
  FieldDescription,
  FieldError,
  FieldLabel,
  fieldStyles,
  inputStyles,
  type FieldParts,
} from './Field.js'
import { CheckIcon, ChevronDownIcon } from '../lib/icons.js'

export type SelectProps<T extends object> = Omit<RACSelectProps<T>, 'children'> &
  FieldParts & {
    /** The options: `items` plus a render function, or static `SelectItem`s. */
    items?: Iterable<T>
    /** `SelectItem`s and `SelectSection`s, or a function that draws one for each of `items`. */
    children: ReactNode | ((item: T) => ReactNode)
  }

/** A labelled dropdown that picks one option from a list. Typeahead, arrow keys and Escape work. */
export function Select<T extends object>({
  label,
  description,
  errorMessage,
  items,
  children,
  className,
  ...props
}: SelectProps<T>) {
  return (
    <RACSelect data-slot="select" {...props} className={composeClass(className, fieldStyles)}>
      {label ? <FieldLabel isRequired={props.isRequired}>{label}</FieldLabel> : null}
      <RACButton
        data-slot="select-trigger"
        className={cn(
          inputStyles,
          'flex cursor-pointer items-center justify-between gap-2 text-left',
          focusRing,
          'data-focused:outline-none',
        )}
      >
        <SelectValue className="truncate data-placeholder:text-muted" />
        <ChevronDownIcon className="size-4 shrink-0 text-muted" />
      </RACButton>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldError>{errorMessage}</FieldError>
      <RACPopover data-slot="popover" offset={6} className={cn(surfaceStyles, 'min-w-(--trigger-width)')}>
        <ListBox items={items} className="max-h-72 overflow-auto p-1 outline-none">
          {children}
        </ListBox>
      </RACPopover>
    </RACSelect>
  )
}

/** An option in a Select. Its text is what typeahead matches; set `textValue` when it holds more than text. */
export function SelectItem({ className, children, ...props }: ListBoxItemProps) {
  const textValue = props.textValue ?? (typeof children === 'string' ? children : undefined)
  return (
    <ListBoxItem
      data-slot="list-item"
      textValue={textValue}
      {...props}
      className={composeClass(className, cn(listItemStyles, 'pr-8'))}
    >
      {composeRenderProps(children, (children, { isSelected }) => (
        <>
          <span className={cn('truncate', isSelected && 'font-medium')}>{children}</span>
          {isSelected ? <CheckIcon className="absolute right-2.5 size-4 text-action" /> : null}
        </>
      ))}
    </ListBoxItem>
  )
}

export type SelectSectionProps<T extends object> = Omit<ListBoxSectionProps<T>, 'children'> & {
  /** The group's heading in the list. */
  title: ReactNode
  /** Options as `items` plus a render function, or static `SelectItem`s. */
  children: ReactNode | ((item: T) => ReactElement)
}

/** A titled group of options. */
export function SelectSection<T extends object>({
  title,
  items,
  children,
  className,
  ...props
}: SelectSectionProps<T>) {
  return (
    <ListBoxSection {...props} className={cn('pt-1 first:pt-0', className)}>
      <Header className="px-2.5 pb-1 pt-1.5 text-label font-medium text-muted">{title}</Header>
      <Collection items={items}>{children}</Collection>
    </ListBoxSection>
  )
}
