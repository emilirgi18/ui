import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../lib/cn.js'

/**
 * The badge look as classes, for an element that is not a Badge (a link):
 * `badgeVariants({ tone: 'success' })`. Soft badges darken (light mode) or lighten (dark mode) their
 * tone toward the ink, so the text keeps 4.5:1 on its own tinted ground in both modes.
 */
export const badgeVariants = cva(
  'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-medium leading-none',
  {
    variants: {
      tone: {
        neutral: '',
        action: '',
        info: '',
        success: '',
        warning: '',
        danger: '',
      },
      variant: { soft: 'border-transparent', solid: 'border-transparent', outline: 'bg-transparent' },
      size: { sm: 'h-5 px-2 text-label', md: 'h-6 px-2.5 text-small' },
    },
    compoundVariants: [
      { variant: 'soft', tone: 'neutral', class: 'bg-surface-2 text-ink' },
      {
        variant: 'soft',
        tone: 'action',
        class: 'bg-action/12 text-[color-mix(in_srgb,var(--color-action)_75%,var(--color-ink))]',
      },
      {
        variant: 'soft',
        tone: 'info',
        class: 'bg-info/12 text-[color-mix(in_srgb,var(--color-info)_75%,var(--color-ink))]',
      },
      {
        variant: 'soft',
        tone: 'success',
        class: 'bg-success/12 text-[color-mix(in_srgb,var(--color-success)_75%,var(--color-ink))]',
      },
      {
        variant: 'soft',
        tone: 'warning',
        class: 'bg-warning/12 text-[color-mix(in_srgb,var(--color-warning)_75%,var(--color-ink))]',
      },
      {
        variant: 'soft',
        tone: 'danger',
        class: 'bg-danger/12 text-[color-mix(in_srgb,var(--color-danger)_75%,var(--color-ink))]',
      },
      { variant: 'solid', tone: 'neutral', class: 'bg-ink text-bg' },
      { variant: 'solid', tone: 'action', class: 'bg-action text-action-ink' },
      { variant: 'solid', tone: 'info', class: 'bg-info text-info-ink' },
      { variant: 'solid', tone: 'success', class: 'bg-success text-success-ink' },
      { variant: 'solid', tone: 'warning', class: 'bg-warning text-warning-ink' },
      { variant: 'solid', tone: 'danger', class: 'bg-danger text-danger-ink' },
      { variant: 'outline', tone: 'neutral', class: 'border-line-strong text-ink' },
      { variant: 'outline', tone: 'action', class: 'border-action/60 text-action' },
      { variant: 'outline', tone: 'info', class: 'border-info/60 text-info' },
      { variant: 'outline', tone: 'success', class: 'border-success/60 text-success' },
      { variant: 'outline', tone: 'warning', class: 'border-warning/60 text-warning' },
      { variant: 'outline', tone: 'danger', class: 'border-danger/60 text-danger' },
    ],
    defaultVariants: { tone: 'neutral', variant: 'soft', size: 'md' },
  },
)

type BadgeLook = VariantProps<typeof badgeVariants>

/** The badge look, written out over cva's inferred type, so the published types keep each prop's comment. */
interface BadgeVariantProps extends BadgeLook {
  /** neutral (the default), action, info, success, warning or danger. */
  tone?: BadgeLook['tone']
  /** soft (the default, a tinted ground), solid (filled) or outline. */
  variant?: BadgeLook['variant']
  /** sm 20px or md 24px (the default) tall. */
  size?: BadgeLook['size']
}

export type BadgeProps = ComponentProps<'span'> &
  BadgeVariantProps & {
    /** A small dot in the tone's colour before the text (a status). */
    dot?: boolean
  }

/** A short label: a status, a count, a category. Its words carry the meaning, never the colour alone. */
export function Badge({ tone, variant, size, dot, className, children, ...props }: BadgeProps) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ tone, variant, size }), className)} {...props}>
      {dot ? <span aria-hidden="true" className="size-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  )
}
