import type { ReactNode } from 'react'
import { buttonProps } from '../foundations/buttonStyles.js'
import { TextLink } from '../foundations/TextLink.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { safeHref } from '../lib/safe-href.js'

export type CookieBarProps = {
  /** One or two sentences: what the cookies are for. */
  children: ReactNode
  /** The cookie policy. */
  policy?: { label: ReactNode; href: string }
  /** The page with CookieSettings, after the buttons: "Choose cookies". */
  settings?: { label: ReactNode; href: string }
  /**
   * Where the choice goes: a URL, a server function or a browser function. It receives `consent`,
   * `accepted` or `rejected`. Keep the choice, then stop rendering the bar.
   */
  action: string | ((formData: FormData) => void | Promise<void>)
  /** With a URL action. */
  method?: 'post' | 'get'
  /** The accept button's words. Default 'Accept'. */
  acceptLabel?: ReactNode
  /** The reject button's words, as plain to find as accept. Default 'Reject'. */
  rejectLabel?: ReactNode
  /** The region's name. */
  label?: string
  /** Classes for the `<section>`, merged with its own. */
  className?: string
}

/**
 * A cookie notice with Accept and Reject of the same look. It sticks to the bottom of the screen:
 * place it last on the page. The package stores nothing and sets no cookie; the site keeps the
 * choice. While it shows, the page keeps room at the bottom so a focused control scrolls above it,
 * and ActionBar waits. Server-safe.
 */
export function CookieBar({
  children,
  policy,
  settings,
  action,
  method = 'post',
  acceptLabel = 'Accept',
  rejectLabel = 'Reject',
  label = 'Cookies',
  className,
}: CookieBarProps) {
  const button = buttonProps({ variant: 'secondary', className: 'max-sm:flex-1' })
  const form = (
    <form
      action={action}
      method={typeof action === 'string' ? method : undefined}
      // at 320px with large text the two buttons don't fit side by side: Reject goes under Accept
      className="flex shrink-0 flex-wrap gap-3"
    >
      <button type="submit" name="consent" value="accepted" {...button}>
        {acceptLabel}
      </button>
      <button type="submit" name="consent" value="rejected" {...button}>
        {rejectLabel}
      </button>
    </form>
  )
  return (
    <section
      data-slot="cookie-bar"
      aria-label={label}
      className={cn(
        'sticky bottom-0 z-40 border-t border-line bg-surface shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.18)]',
        className,
      )}
    >
      <div className="wrap flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between md:gap-8">
        <p className="max-w-[72ch] text-small text-pretty text-ink">
          {children}
          {policy ? (
            <>
              {' '}
              <TextLink href={policy.href}>{policy.label}</TextLink>
            </>
          ) : null}
        </p>
        {settings ? (
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-5">
            {form}
            {/* 44px tall on a touch screen, beside the buttons; the underline stays under the words */}
            <a
              href={safeHref(settings.href)}
              className={cn(
                'inline-flex min-h-9 cursor-pointer items-center self-start rounded-[2px] text-small text-ink sm:self-auto pointer-coarse:min-h-11',
                focusRing,
              )}
            >
              <span className="link-underline">{settings.label}</span>
            </a>
          </div>
        ) : (
          form
        )}
      </div>
    </section>
  )
}
