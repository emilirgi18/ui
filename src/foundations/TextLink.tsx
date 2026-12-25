'use client'
import type { ReactNode } from 'react'
import { Link as RACLink, type LinkProps as RACLinkProps } from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass, focusRing } from '../lib/compose.js'
import { ArrowIcon } from './ArrowIcon.js'

export type TextLinkProps = RACLinkProps & {
  /** Opens in a new tab, safely, and says so to screen readers. */
  external?: boolean
  /** What screen readers hear after an external link's name, after a comma. */
  newTabLabel?: string
  /** A standalone link with the arrow; without it, a link inside a sentence. */
  arrow?: boolean
  /** Ink (default) or the action colour. Both keep the underline, so a link never relies on colour alone. */
  tone?: 'ink' | 'action'
  children?: ReactNode
}

/**
 * The one link look: a quiet underline at rest; on hover a full one draws over it from the left.
 * Labels say where the link goes, never "here" or "learn more".
 */
export function TextLink({
  external,
  newTabLabel = 'opens in a new tab',
  arrow,
  tone = 'ink',
  className,
  children,
  ...props
}: TextLinkProps) {
  return (
    <RACLink
      data-slot="text-link"
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...props}
      className={composeClass(
        className,
        cn(
          'cursor-pointer rounded-[2px]',
          tone === 'action' ? 'text-action' : 'text-ink',
          // a standalone link with the arrow is 44px tall to a finger; a link in a sentence stays the line's height
          arrow ? 'inline-flex items-center gap-2 font-medium touch-target' : 'link-underline',
          focusRing,
        ),
      )}
    >
      {arrow ? <span className="link-underline">{children}</span> : children}
      {external ? <span className="sr-only">{`, ${newTabLabel}`}</span> : null}
      {arrow ? <ArrowIcon /> : null}
    </RACLink>
  )
}
