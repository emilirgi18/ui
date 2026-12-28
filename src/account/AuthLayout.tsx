import type { ReactNode } from 'react'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { safeHref } from '../lib/safe-href.js'

export type AuthLayoutProps = {
  /** The app's name and mark, above the title; a link when given `href`. */
  brand?: { name: ReactNode; mark?: ReactNode; href?: string }
  /** The page's heading (an h1): "Sign in", "Create your account". */
  title: ReactNode
  /** A line under the title. */
  intro?: ReactNode
  /** The form. */
  children: ReactNode
  /** One line under the form: "No account yet? Create one", the terms and privacy links. */
  footer?: ReactNode
  /** `centre` (default): a card in the middle of a plain ground. `split`: the form on one side, `aside` on the other from 1024px. */
  variant?: 'centre' | 'split'
  /** `split` only: a photograph, a quote or a product picture beside the form; hidden below 1024px. */
  aside?: ReactNode
  /** `main` (default) when it is the page; `div` inside the app's own `<main>`. */
  as?: 'main' | 'div'
  /** Classes for its root, merged with its own. */
  className?: string
}

/**
 * The frame for every sign-in screen (ADR-022): the brand, the title, the form and a footer line.
 * On a phone the form fills the width, with the brand above the title. Server-safe.
 */
export function AuthLayout({
  brand,
  title,
  intro,
  children,
  footer,
  variant = 'centre',
  aside,
  as: Root = 'main',
  className,
}: AuthLayoutProps) {
  const head = (
    <>
      {brand ? (
        brand.href ? (
          <a
            href={safeHref(brand.href)}
            className={cn(
              'mb-8 inline-flex min-h-11 items-center gap-3 rounded-[4px] font-display text-[20px] leading-[1.1] tracking-display text-ink',
              focusRing,
            )}
          >
            {brand.mark}
            {brand.name}
          </a>
        ) : (
          <div className="mb-8 inline-flex min-h-11 items-center gap-3 font-display text-[20px] leading-[1.1] tracking-display text-ink">
            {brand.mark}
            {brand.name}
          </div>
        )
      ) : null}
    </>
  )
  const words = (
    <>
      <h1 className="font-display text-h3 font-semibold tracking-display text-balance text-ink">{title}</h1>
      {intro ? <div className="mt-2 text-body text-muted">{intro}</div> : null}
      <div data-slot="auth-body" className="mt-8">
        {children}
      </div>
    </>
  )
  const foot = footer ? (
    <div data-slot="auth-footer" className="mt-8 text-small text-muted">
      {footer}
    </div>
  ) : null

  if (variant === 'split') {
    return (
      <Root
        data-slot="auth-layout"
        data-variant="split"
        className={cn('grid min-h-dvh bg-surface lg:grid-cols-2', className)}
      >
        <div className="flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-16">
          <div className="mx-auto w-full max-w-md">
            {head}
            {words}
            {foot}
          </div>
        </div>
        {aside ? (
          <div data-slot="auth-aside" className="relative hidden overflow-hidden bg-surface-2 lg:block">
            {aside}
          </div>
        ) : null}
      </Root>
    )
  }
  return (
    <Root
      data-slot="auth-layout"
      data-variant="centre"
      className={cn(
        'flex min-h-dvh flex-col items-center justify-center bg-surface px-4 py-10 sm:bg-surface-2 sm:px-6',
        className,
      )}
    >
      <div className="w-full max-w-md">
        <div className="sm:text-center">{head}</div>
        <div className="sm:rounded-panel sm:border sm:border-line sm:bg-surface sm:p-8">{words}</div>
        {foot ? <div className="sm:text-center">{foot}</div> : null}
      </div>
    </Root>
  )
}
