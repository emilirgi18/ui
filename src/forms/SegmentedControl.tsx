'use client'
import type { ReactNode } from 'react'
import {
  SelectionIndicator,
  ToggleButton as RACToggleButton,
  ToggleButtonGroup,
  type Key,
  type ToggleButtonGroupProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'

export type SegmentedOption = { id: Key; label: ReactNode; icon?: ReactNode; isDisabled?: boolean }

export type SegmentedControlProps = Omit<
  ToggleButtonGroupProps,
  | 'children'
  | 'selectionMode'
  | 'selectedKeys'
  | 'defaultSelectedKeys'
  | 'onSelectionChange'
  | 'disallowEmptySelection'
> & {
  /** 2 to 5 options. */
  items: SegmentedOption[]
  /** The chosen option's key, when the app keeps the state. */
  selectedKey?: Key
  /** The option chosen at first, when the control keeps its own state. */
  defaultSelectedKey?: Key
  /** Called with the key of the option chosen. */
  onSelectionChange?: (key: Key) => void
  /** sm (32px, 40px on a touch screen) or md (40px, the default). */
  size?: 'sm' | 'md'
  /** Fill the width of its box, the options sharing it equally (phones). */
  stretch?: boolean
}

/**
 * A row of options where one is always chosen: a view (List or Board), a period (Monthly or
 * Yearly). It changes something in place; to switch between panels, use Tabs. Arrow keys move,
 * Space and Enter choose. Screen readers hear a radio group.
 */
export function SegmentedControl({
  items,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  size = 'md',
  stretch = false,
  className,
  ...props
}: SegmentedControlProps) {
  // one option is always chosen: the first, unless told otherwise
  const firstKey = items.find((item) => !item.isDisabled)?.id ?? ''
  return (
    <ToggleButtonGroup
      data-slot="segmented-control"
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={selectedKey === undefined ? undefined : [selectedKey]}
      defaultSelectedKeys={selectedKey === undefined ? [defaultSelectedKey ?? firstKey] : undefined}
      onSelectionChange={(keys) => {
        const [key] = keys
        if (key !== undefined) onSelectionChange?.(key)
      }}
      {...props}
      className={composeClass(
        className,
        cn(
          // flex-wrap: with large text the segments take a second row rather than run past the edge
          'flex-wrap gap-0.5 rounded-control border border-line-strong bg-surface-2 p-0.5',
          stretch ? 'flex w-full' : 'inline-flex w-fit max-w-full',
        ),
      )}
    >
      {items.map((item) => (
        <RACToggleButton
          key={item.id}
          id={item.id}
          isDisabled={item.isDisabled}
          data-slot="segment"
          className={cn(
            // touch-target: 40px to see on a touch screen, 44px to hit, the extra in the frame's padding
            'touch-target relative inline-flex cursor-pointer items-center justify-center gap-2 rounded-[6px] px-3 font-medium whitespace-nowrap text-muted',
            size === 'sm' ? 'min-h-8 text-small pointer-coarse:min-h-10' : 'min-h-10 text-body',
            stretch && 'flex-1',
            'hovered:text-ink data-selected:text-ink',
            'is-disabled:cursor-not-allowed is-disabled:opacity-50',
            focusRing,
          )}
        >
          <SelectionIndicator
            data-slot="segment-indicator"
            className="absolute inset-0 rounded-[6px] border border-line-strong bg-surface shadow-sm"
          />
          <span className="relative inline-flex items-center gap-2 [&_svg]:size-4">
            {item.icon}
            {item.label}
          </span>
        </RACToggleButton>
      ))}
    </ToggleButtonGroup>
  )
}
