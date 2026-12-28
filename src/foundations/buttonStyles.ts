import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'

/**
 * The button look as classes, shared by Button, ButtonLink and anything else that should look like
 * a button: `buttonVariants({ variant: 'secondary' })`. No React Aria import here, so a Server
 * Component (or a framework `<Link>`) can use it; `buttonProps` adds the motion layer's slot.
 */
export const buttonVariants = cva(
  [
    'relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control border font-medium leading-none',
    'cursor-pointer select-none no-underline',
    'is-disabled:cursor-not-allowed is-disabled:opacity-50',
    focusRing,
  ],
  {
    variants: {
      variant: {
        /** The one filled button: the main action of a screen. */
        primary:
          'border-transparent bg-action text-action-ink hovered:bg-[color-mix(in_srgb,var(--color-action)_86%,var(--color-ink))]',
        /** Every other action: an outline. */
        secondary: 'border-line-strong bg-transparent text-ink hovered:bg-surface-2',
        /** Quiet: toolbars, table rows, a dialog's cancel. */
        ghost: 'border-transparent bg-transparent text-ink hovered:bg-surface-2',
        /** A destructive action, after a confirmation. */
        danger:
          'border-transparent bg-danger text-danger-ink hovered:bg-[color-mix(in_srgb,var(--color-danger)_86%,var(--color-ink))]',
      },
      size: {
        sm: 'h-9 px-3 text-small pointer-coarse:h-11',
        md: 'h-11 px-5 text-body',
        lg: 'h-12 px-6 text-lead',
      },
      stretch: { true: 'w-full sm:w-auto', false: '' },
    },
    defaultVariants: { variant: 'primary', size: 'md', stretch: false },
  },
)

type ButtonLook = VariantProps<typeof buttonVariants>

/**
 * The button look: what Button, ButtonLink and `buttonProps` take. Written out over cva's inferred
 * type, so the published types keep each prop's comment.
 */
export interface ButtonVariantProps extends ButtonLook {
  /** primary (the default) for a screen's main action, secondary, ghost or danger. */
  variant?: ButtonLook['variant']
  /** sm 36px (44px on a touch screen), md 44px (the default) or lg 48px. */
  size?: ButtonLook['size']
  /** Full width under 640px, where buttons stack. */
  stretch?: ButtonLook['stretch']
}

/**
 * The button look as props to spread on any element: `<Link {...buttonProps({ variant: 'secondary' })} />`.
 * Includes `data-slot="button"`, so the motion layer steps and presses it too.
 */
export function buttonProps(options: ButtonVariantProps & { className?: string } = {}) {
  const { className, ...variants } = options
  return { 'data-slot': 'button', className: cn(buttonVariants(variants), className) } as const
}

/** The icon button look as classes: `iconButtonVariants({ variant: 'ghost', size: 'sm' })`. */
export const iconButtonVariants = cva(
  [
    'inline-flex shrink-0 items-center justify-center rounded-control border cursor-pointer',
    'is-disabled:cursor-not-allowed is-disabled:opacity-50',
    focusRing,
  ],
  {
    variants: {
      variant: {
        ghost: 'border-transparent bg-transparent text-ink hovered:bg-surface-2',
        secondary: 'border-line-strong bg-transparent text-ink hovered:bg-surface-2',
        primary:
          'border-transparent bg-action text-action-ink hovered:bg-[color-mix(in_srgb,var(--color-action)_86%,var(--color-ink))]',
      },
      size: { sm: 'size-9 pointer-coarse:size-11 [&_svg]:size-4', md: 'size-11 [&_svg]:size-5' },
    },
    defaultVariants: { variant: 'ghost', size: 'md' },
  },
)
