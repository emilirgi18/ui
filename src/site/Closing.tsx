import type { ReactNode } from 'react'
import { ButtonLink } from '../foundations/Button.js'
import { Col, Grid, type Cols } from '../foundations/Grid.js'
import { Heading, Label, Text } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

export type FooterLink = { label: ReactNode; href: string; external?: boolean; icon?: ReactNode }
export type FooterColumn = { title: ReactNode; links: readonly FooterLink[] }

export type ClosingProps = {
  /** The section's id (the footer's anchor). The heading's id is `${id}-title`. */
  id?: string
  /** The close: a heading of eight words at most. */
  title: ReactNode
  line?: ReactNode
  /** The one big button. */
  action?: { label: ReactNode; href: string; external?: boolean }
  /** The name, mark and one line on the left of the directory. */
  brand: { name: ReactNode; mark?: ReactNode; href?: string }
  lede?: ReactNode
  /** Link columns beside the brand: two or three. */
  columns?: readonly FooterColumn[]
  /** The legal row: "© 2026 Name" on the left, anything else on the right. */
  copyright?: ReactNode
  legal?: ReactNode
  className?: string
}

const footLink =
  'inline-flex min-h-11 items-center gap-3 rounded-[4px] text-body text-muted hover:text-ink focus-visible:text-ink'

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
  className,
}: ClosingProps) {
  const span = (columns.length <= 2 ? 3 : 2) as Cols
  return (
    <footer data-slot="closing" id={id} aria-labelledby={`${id}-title`} className={cn('closing', className)}>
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
            <ButtonLink href={action.href} external={action.external} arrow size="lg" className="mt-4">
              {action.label}
            </ButtonLink>
          ) : null}
        </div>

        <div className="flex flex-col gap-10">
          <Grid className="gap-y-10">
            <Col span={{ base: 12, lg: 6 }} className="flex flex-col items-start gap-4">
              <a
                href={brand.href ?? '#top'}
                data-slot="footer-link"
                className="flex min-h-11 items-center gap-3 rounded-[4px] font-display text-[20px] leading-none tracking-display text-ink"
              >
                {brand.mark}
                {brand.name}
              </a>
              {lede ? <p className="font-display text-h3 tracking-display text-ink">{lede}</p> : null}
            </Col>
            {columns.map((col, i) => (
              <Col key={i} span={{ base: 6, lg: span }} className="flex flex-col gap-3">
                <Heading level={3} size="card" className="text-label text-muted">
                  {col.title}
                </Heading>
                <ul className="flex flex-col">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <a
                        href={l.href}
                        data-slot="footer-link"
                        className={footLink}
                        {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      >
                        {l.icon}
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </Col>
            ))}
          </Grid>
          {copyright || legal ? (
            <Grid className="gap-y-2 border-t border-line pt-6">
              <Col span={{ base: 12, sm: 6 }}>{copyright ? <Label>{copyright}</Label> : null}</Col>
              {legal ? (
                <Col span={{ base: 12, sm: 6 }} start={{ sm: 7 }}>
                  <Label>{legal}</Label>
                </Col>
              ) : null}
            </Grid>
          ) : null}
        </div>
      </div>
    </footer>
  )
}
