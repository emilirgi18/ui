'use client'
import type { ReactNode } from 'react'
import {
  ToggleButton as RACToggleButton,
  type ToggleButtonProps as RACToggleButtonProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass } from '../lib/compose.js'
import { buttonVariants, iconButtonVariants } from './buttonStyles.js'

/** Chosen: the ink-on-ground pair, the strongest contrast the roles have, so the state reads at a glance. */
const SELECTED =
  'data-selected:border-transparent data-selected:bg-ink data-selected:text-bg data-selected:hovered:bg-[color-mix(in_srgb,var(--color-ink)_86%,var(--color-bg))]'

type Look = {
  /** `secondary` has an outline; `ghost` shows only when hovered or chosen (toolbars). */
  variant?: 'secondary' | 'ghost'
  /** sm 36px (44px on a touch screen) or md 44px (the default). */
  size?: 'sm' | 'md'
}

export type ToggleButtonProps = Omit<RACToggleButtonProps, 'children' | 'aria-label'> &
  Look &
  (
    | {
        /** Its words, which also name it. */
        children: ReactNode
        /** An icon before the words. */
        icon?: ReactNode
        /** Not used when there are words: they name the button. */
        label?: string
      }
    /** Icon only: `label` names it for screen readers, as IconButton's does. */
    | { children?: never; icon: ReactNode; label: string }
  )

/**
 * A button that stays pressed until pressed again: bold, a filter, "show archived". React Aria sets
 * `aria-pressed`. In a row of options where one is always chosen, use SegmentedControl.
 */
export function ToggleButton({
  variant = 'secondary',
  size = 'md',
  icon,
  label,
  className,
  children,
  ...props
}: ToggleButtonProps) {
  const iconOnly = children === undefined || children === null
  return (
    <RACToggleButton
      data-slot="toggle-button"
      aria-label={iconOnly ? label : undefined}
      {...props}
      className={composeClass(
        className,
        cn(iconOnly ? iconButtonVariants({ variant, size }) : buttonVariants({ variant, size }), SELECTED),
      )}
    >
      {icon}
      {iconOnly ? null : children}
    </RACToggleButton>
  )
}
