import type { ReactNode } from 'react'
import { ButtonLink } from '../foundations/Button.js'
import { Heading, Text } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { SiteFooter, type SiteFooterProps } from './SiteFooter.js'

export type { FooterColumn, FooterLink } from './SiteFooter.js'

export type ClosingProps = {
  /** The section's id (the footer's anchor). The heading's id is `${id}-title`. */
  id?: string
  /** The close: a heading of eight words at most. */
  title: ReactNode
  line?: ReactNode
  /** The one big button. */
  action?: { label: ReactNode; href: string; external?: boolean }
  /** The name, mark and one line on the left of the directory. */
  brand: SiteFooterProps['brand']
  lede?: ReactNode
  /** Link columns beside the brand: two or three. */
  columns?: SiteFooterProps['columns']
  /** The legal row: "© 2026 Name" on the left, anything else on the right. */
  copyright?: ReactNode
  legal?: ReactNode
  /** The directory's look (SiteFooter's `variant`); `dark` puts the whole last screen on the dark roles. */
  footerVariant?: SiteFooterProps['variant']
  /** The address, the way there and the hours, for `footerVariant="visit"`. */
  visit?: SiteFooterProps['visit']
  className?: string
}

/**
 * The page's last screen (needs site.css): the close with its button, then the directory (brand and
 * link columns) and the legal row, every block on the twelve columns.
 */
export function Closing({
  id = 'contact',
  title,
  line,
  action,
  brand,
  lede,
  columns = [],
  copyright,
  legal,
  footerVariant = 'columns',
  visit,
  className,
}: ClosingProps) {
  return (
    <footer
      data-slot="closing"
      data-variant={footerVariant}
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn('closing', footerVariant === 'dark' && 'dark text-ink', className)}
    >
      <div className="wrap justify-between gap-12 sm:gap-16">
        <div className="flex flex-col items-start gap-6">
          <div className="flex flex-col gap-3">
            <Heading level={2} id={`${id}-title`}>
              {title}
            </Heading>
            {line ? (
              <Text size="lead" measure>
                {line}
              </Text>
            ) : null}
          </div>
          {action ? (
            <ButtonLink
              href={action.href}
              external={action.external}
              arrow
              size="lg"
              data-slot="closing-action"
              className="mt-4"
            >
              {action.label}
            </ButtonLink>
          ) : null}
        </div>

        <SiteFooter
          embedded
          brand={brand}
          lede={lede}
          columns={columns}
          copyright={copyright}
          legal={legal}
          variant={footerVariant}
          visit={visit}
        />
      </div>
    </footer>
  )
}
