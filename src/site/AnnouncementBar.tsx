import type { ReactNode } from 'react'
import { IconButton } from '../foundations/Button.js'
import { TextLink } from '../foundations/TextLink.js'
import { cn } from '../lib/cn.js'
import { CloseIcon } from '../lib/icons.js'

export type AnnouncementBarProps = {
  /**
    One short line. About 45 characters, the link's label included, fit a 390px phone; a longer
    text is cut at the end of the line, and the link always stays whole after it.
  */
  children: ReactNode
  /** Where to read more. */
  link?: { label: ReactNode; href: string; external?: boolean }
  /** Adds a close button. The app removes the bar and remembers the choice; the package stores nothing. */
  onDismiss?: () => void
  /** The close button's name for screen readers. Default 'Hide this message'. */
  dismissLabel?: string
  /** The bar's landmark name, read before its text. */
  label?: string
  /** `brand`: on the brand colour (`.ground-brand`). `plain`: the surface with a hairline. */
  tone?: 'brand' | 'plain'
  /** Classes for the `<aside>`, merged with its own. */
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
  label = 'Announcement',
  tone = 'brand',
  className,
}: AnnouncementBarProps) {
  return (
    <aside
      data-slot="announcement-bar"
      aria-label={label}
      data-ground={tone}
      className={cn(
        'fixed inset-x-0 top-0 z-50 h-10 pointer-coarse:h-11',
        tone === 'brand' ? 'ground-brand' : 'border-b border-line bg-surface text-ink',
        className,
      )}
    >
      <div className="wrap flex h-full items-center justify-center gap-3 text-small">
        {/* only the text is cut: the link keeps its whole label after it */}
        {/* the gap is the room before the link: a space at the end of the cut text takes no width */}
        <p className={cn('flex min-w-0 items-baseline gap-1', onDismiss && 'pl-8')}>
          <span className="min-w-0 truncate">
            {children}
            {link ? ' ' : null}
          </span>
          {link ? (
            <TextLink
              href={link.href}
              external={link.external}
              // 44px to a finger: the bar is 44px tall on a touch screen, so the area fits inside it
              className="shrink-0 font-medium whitespace-nowrap touch-target"
            >
              {link.label}
            </TextLink>
          ) : null}
        </p>
        {onDismiss ? (
          <IconButton label={dismissLabel} size="sm" onPress={onDismiss} className="-mr-2 ml-auto shrink-0">
            <CloseIcon className="size-4" />
          </IconButton>
        ) : null}
      </div>
    </aside>
  )
}
