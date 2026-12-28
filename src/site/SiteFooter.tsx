import type { ReactNode } from 'react'
import { ButtonLink } from '../foundations/Button.js'
import { Col, Grid, type Cols } from '../foundations/Grid.js'
import { Heading, Label } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

export type FooterLink = { label: ReactNode; href: string; external?: boolean; icon?: ReactNode }
export type FooterColumn = { title: ReactNode; links: readonly FooterLink[] }

export type FooterVisit = {
  /** The street and district, set large. */
  address: ReactNode
  /** The way there: a map link. */
  directions?: { label: ReactNode; href: string }
  /** Opening hours: a `DescriptionList`, a table, a line. */
  hours?: ReactNode
}

export type SiteFooterProps = {
  /** The name, mark and one line on the left of the directory. */
  brand: { name: ReactNode; mark?: ReactNode; href?: string }
  /** One line beside the brand, set large. */
  lede?: ReactNode
  /** Link columns beside the brand: two or three. */
  columns?: readonly FooterColumn[]
  /** The legal row: "© 2026 Name" on the left, anything else on the right. */
  copyright?: ReactNode
  /** The rest of the legal row, on the right: the privacy and terms links. */
  legal?: ReactNode
  /**
   * `columns` the brand and link columns; `dark` the same on the dark roles (a step apart on a dark
   * page); `visit` the address set large with the way there and the hours, above the columns;
   * `minimal` one row of the brand, a few `links`, the copyright and the legal line (stacked on phones).
   */
  variant?: 'columns' | 'dark' | 'visit' | 'minimal'
  /** For `visit`: the address set large, the way there and the hours. */
  visit?: FooterVisit
  /** For `minimal`: three to six links in the row, instead of columns. */
  links?: readonly FooterLink[]
  /**
   * Inside `Closing`: no frame of its own (Closing gives the ground, the column and the padding), and
   * the column titles are h3 under Closing's h2. Standing alone they are h2.
   */
  embedded?: boolean
  /** Classes for the `<footer>`, merged with its own. */
  className?: string
}

const footLink =
  'inline-flex min-h-11 items-center gap-3 rounded-[4px] text-body text-muted hover:text-ink focus-visible:text-ink'

/**
 * The page's directory (needs site.css): the brand and link columns on the twelve columns, and the
 * legal row. Server-safe. `Closing` puts it under the page's close.
 */
export function SiteFooter({
  brand,
  lede,
  columns = [],
  copyright,
  legal,
  variant = 'columns',
  visit,
  links = [],
  embedded = false,
  className,
}: SiteFooterProps) {
  const span = (columns.length <= 2 ? 3 : 2) as Cols
  const brandLink = (
    <a
      href={brand.href ?? '#top'}
      data-slot="footer-link"
      className="flex min-h-11 items-center gap-3 rounded-[4px] font-display text-[20px] leading-none tracking-display text-ink"
    >
      {brand.mark}
      {brand.name}
    </a>
  )
  const body =
    variant === 'minimal' ? (
      <div
        data-slot="footer-row"
        className="flex flex-col items-start gap-6 border-t border-line pt-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10"
      >
        {brandLink}
        {links.length ? (
          <nav aria-label="Footer" className="lg:mr-auto">
            <ul className="flex flex-wrap gap-x-6">
              {links.map((l) => (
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
          </nav>
        ) : null}
        {copyright || legal ? (
          <div className="flex flex-col gap-1 sm:flex-row sm:gap-6">
            {copyright ? <Label>{copyright}</Label> : null}
            {legal ? <Label>{legal}</Label> : null}
          </div>
        ) : null}
      </div>
    ) : (
      <div data-slot="footer-body" className="flex flex-col gap-10">
        {variant === 'visit' && visit ? (
          <Grid data-slot="footer-visit" className="gap-y-8 border-b border-line pb-10">
            <Col span={{ base: 12, lg: 7 }} className="flex flex-col items-start gap-6">
              <p className="font-display text-h2 tracking-display text-ink">{visit.address}</p>
              {visit.directions ? (
                <ButtonLink href={visit.directions.href} variant="secondary" arrow external>
                  {visit.directions.label}
                </ButtonLink>
              ) : null}
            </Col>
            {visit.hours ? (
              <Col span={{ base: 12, lg: 4 }} start={{ lg: 9 }}>
                {visit.hours}
              </Col>
            ) : null}
          </Grid>
        ) : null}
        <Grid className="gap-y-10">
          <Col span={{ base: 12, lg: 6 }} className="flex flex-col items-start gap-4">
            {brandLink}
            {lede ? <p className="font-display text-h3 tracking-display text-ink">{lede}</p> : null}
          </Col>
          {columns.map((col, i) => (
            <Col key={i} span={{ base: 6, lg: span }} className="flex flex-col gap-3">
              <Heading level={embedded ? 3 : 2} size="card" className="text-label text-muted">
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
    )
  if (embedded) return body
  return (
    <footer
      data-slot="site-footer"
      data-variant={variant}
      className={cn(
        'py-16 text-ink sm:py-20',
        variant === 'dark' && 'dark',
        variant === 'minimal' && 'py-8 sm:py-10',
        className,
      )}
    >
      <div className="wrap">{body}</div>
    </footer>
  )
}
