'use client'
import type { ReactNode } from 'react'
import {
  Button as RACButton,
  Link as RACLink,
  composeRenderProps,
  type ButtonProps as RACButtonProps,
  type LinkProps as RACLinkProps,
} from 'react-aria-components'
import { composeClass } from '../lib/compose.js'
import { ArrowIcon } from './ArrowIcon.js'
import { buttonVariants, iconButtonVariants, type ButtonVariantProps } from './buttonStyles.js'

type Look = ButtonVariantProps & {
  /** Adds the arrow, which slides on hover. */
  arrow?: boolean
}

export type ButtonProps = RACButtonProps & Look

/**
 * A button: React Aria's Button (press, keyboard and focus handled), in the package's look.
 * `isPending` keeps the width, shows a spinner and blocks presses.
 */
export function Button({ variant, size, stretch, arrow, className, children, ...props }: ButtonProps) {
  return (
    <RACButton
      data-slot="button"
      {...props}
      className={composeClass(className, buttonVariants({ variant, size, stretch }))}
    >
      {composeRenderProps(children, (children, { isPending }) => {
        const content = (
          <>
            {children}
            {arrow ? <ArrowIcon /> : null}
          </>
        )
        if (!isPending) return content
        // the label stays in place (same width) and in the accessibility tree, only unseen
        return (
          <>
            <span className="inline-flex items-center gap-[inherit] opacity-0">{content}</span>
            <PendingRing />
          </>
        )
      })}
    </RACButton>
  )
}

function PendingRing() {
  return (
    <span data-slot="spinner" aria-hidden="true" className="absolute inset-0 grid place-items-center">
      <svg viewBox="0 0 24 24" className="size-[1.1em]" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
        <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </span>
  )
}

export type ButtonLinkProps = RACLinkProps &
  Look & {
    /** Opens in a new tab, safely, and says so to screen readers. */
    external?: boolean
    /** What screen readers hear after an external link's name, after a comma. */
    newTabLabel?: string
    children?: ReactNode
  }

/** A link that looks like a button. Its label is a verb and what the visitor gets ("See the pricing"). */
export function ButtonLink({
  variant,
  size,
  stretch,
  arrow,
  external,
  newTabLabel = 'opens in a new tab',
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <RACLink
      data-slot="button"
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...props}
      className={composeClass(className, buttonVariants({ variant, size, stretch }))}
    >
      {children}
      {external ? <span className="sr-only">{`, ${newTabLabel}`}</span> : null}
      {arrow ? <ArrowIcon /> : null}
    </RACLink>
  )
}

export type IconButtonProps = Omit<RACButtonProps, 'aria-label'> & {
  /** What the button does, for screen readers and the tooltip-less: required, since there is no visible text. */
  label: string
  /** ghost (the default) shows only when hovered; secondary has an outline; primary is filled. */
  variant?: 'ghost' | 'secondary' | 'primary'
  /** sm 36px (44px on a touch screen) or md 44px (the default). */
  size?: 'sm' | 'md'
}

/** A square button holding one icon. */
export function IconButton({ label, variant, size, className, ...props }: IconButtonProps) {
  return (
    <RACButton
      data-slot="icon-button"
      aria-label={label}
      {...props}
      className={composeClass(className, iconButtonVariants({ variant, size }))}
    />
  )
}
