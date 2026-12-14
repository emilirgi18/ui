import type { ReactNode } from 'react'
import { IconButton } from '../foundations/Button.js'
import { TextLink } from '../foundations/TextLink.js'
import { cn } from '../lib/cn.js'
import { CloseIcon } from '../lib/icons.js'

export type AnnouncementBarProps = {
  /** One short line, under 60 characters: it is cut to one line. */
  children: ReactNode
  /** Where to read more. */
  link?: { label: ReactNode; href: string; external?: boolean }
  /** Adds a close button. The app removes the bar and remembers the choice; the package stores nothing. */
  onDismiss?: () => void
  dismissLabel?: string
  /** `brand`: on the brand colour (`.ground-brand`). `plain`: the surface with a hairline. */
  tone?: 'brand' | 'plain'
  className?: string
}

/**
 * One line above the site's header (needs site.css), 40px tall (44 on touch screens) and fixed with it: the header, the hero
 * and anchor jumps move down by its height while it is on the page. Put it after SiteHeader in the markup,
 * so the skip link stays the first Tab stop.
 */
export function AnnouncementBar({
  children,
  link,
  onDismiss,
  dismissLabel = 'Hide this message',
  tone = 'brand',
  className,
}: AnnouncementBarProps) {
  return (
    <div
      data-slot="announcement-bar"
      data-ground={tone}
      className={cn(
        'fixed inset-x-0 top-0 z-50 h-10 pointer-coarse:h-11',
        tone === 'brand' ? 'ground-brand' : 'border-b border-line bg-surface text-ink',
        className,
      )}
    >
      <div className="wrap flex h-full items-center justify-center gap-3 text-small">
        <p className={cn('min-w-0 truncate', onDismiss && 'pl-8')}>
          {children}
          {link ? (
            <>
              {' '}
              <TextLink href={link.href} external={link.external} className="font-medium">
                {link.label}
              </TextLink>
            </>
          ) : null}
        </p>
        {onDismiss ? (
          <IconButton label={dismissLabel} size="sm" onPress={onDismiss} className="-mr-2 ml-auto shrink-0">
            <CloseIcon className="size-4" />
          </IconButton>
        ) : null}
      </div>
    </div>
  )
}
