import type { ReactNode } from 'react'
import { ButtonLink } from '../foundations/Button.js'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { Heading, Text } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { SiteFooter, type SiteFooterProps } from './SiteFooter.js'

export type { FooterColumn, FooterLink } from './SiteFooter.js'

type ClosingBase = {
  /** The section's id (the footer's anchor). The heading's id is `${id}-title`. */
  id?: string
  /** The close: a heading of eight words at most. */
  title: ReactNode
  /** One line under the heading, in the lead size. */
  line?: ReactNode
  /** The one big button. */
  action?: { label: ReactNode; href: string; external?: boolean }
  /**
   * A form (a SignupForm) or anything else beside the close's words from 1024px, under them below;
   * with a `photo`, inside the words' box under the button.
   */
  aside?: ReactNode
  /** The name, mark and one line on the left of the directory. */
  brand: SiteFooterProps['brand']
  /** One line beside the brand, set large. */
  lede?: ReactNode
  /** Link columns beside the brand: two or three. */
  columns?: SiteFooterProps['columns']
  /** For `footerVariant="minimal"`: the links in its one row. */
  links?: SiteFooterProps['links']
  /** The legal row: "© 2026 Name" on the left, anything else on the right. */
  copyright?: ReactNode
  /** The rest of the legal row, on the right: the privacy and terms links. */
  legal?: ReactNode
  /**
   * The directory's look (SiteFooter's `variant`); `dark` puts the whole last screen on the dark
   * roles, `minimal` makes the directory one row.
   */
  footerVariant?: SiteFooterProps['variant']
  /** The address, the way there and the hours, for `footerVariant="visit"`. */
  visit?: SiteFooterProps['visit']
  /** Classes for the `<footer>`, merged with its own. */
  className?: string
}

/** The close over a photograph, and the brand ground, do not combine: the brand ground has no photo. */
type ClosingGround =
  | {
      /** `plain`: the page's ground. `brand`: the whole last screen on the brand colour (`.ground-brand`). */
      ground?: 'plain'
      /**
       * A photograph across the upper part of the screen, the close's words in a solid box on it (as
       * PhotoHero); a band above the words under 1024px. Loaded lazily.
       */
      photo?: Omit<PhotoProps, 'frameClassName'>
    }
  | { ground: 'brand'; photo?: never }

export type ClosingProps = ClosingBase & ClosingGround

/**
 * The page's last screen (needs site.css): the close with its button, then the directory (brand and
 * link columns) and the legal row, every block on the twelve columns. Server-safe.
 */
export function Closing({
  id = 'contact',
  title,
  line,
  action,
  aside,
  brand,
  lede,
  columns = [],
  links,
  copyright,
  legal,
  footerVariant = 'columns',
  visit,
  ground = 'plain',
  photo,
  className,
}: ClosingProps) {
  const brandGround = ground === 'brand'
  // a JavaScript caller can still pass both: the brand ground wins
  const picture = brandGround ? undefined : photo
  const words = (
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
  )
  const asideBox = aside ? <div data-slot="closing-aside">{aside}</div> : null
  return (
    <footer
      data-slot="closing"
      data-variant={footerVariant}
      data-ground={ground}
      data-photo={picture ? '' : undefined}
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(
        'closing',
        brandGround ? 'ground-brand' : footerVariant === 'dark' && 'dark text-ink',
        picture && 'overflow-x-clip',
        className,
      )}
    >
      <div className="wrap justify-between gap-12 sm:gap-16">
        {picture ? (
          <div
            data-slot="closing-close"
            className="relative flex flex-col lg:flex-1 lg:justify-center lg:py-8"
          >
            <Photo
              sizes="100vw"
              {...picture}
              frameClassName={cn(
                'w-screen max-w-none',
                'max-lg:mx-[calc(50%-50vw)] max-lg:-mt-(--padt) max-lg:mb-10 max-lg:h-[36svh] max-sm:h-[42svh]',
                'lg:absolute lg:top-[calc(-1*var(--padt))] lg:bottom-0 lg:left-[calc(50%-50vw)]',
              )}
            />
            <div
              data-slot="closing-box"
              className="relative flex flex-col gap-8 lg:w-[calc(50%-var(--gutter)/2)] lg:rounded-box lg:bg-bg lg:p-12"
            >
              {words}
              {asideBox}
            </div>
          </div>
        ) : (
          <div
            data-slot="closing-close"
            // over a one-row directory the close sits in the middle of the screen, not at its top
            className={cn(footerVariant === 'minimal' && 'flex flex-1 flex-col justify-center')}
          >
            {aside ? (
              <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-x-(--gutter)">
                <div className="lg:col-span-6">{words}</div>
                <div className="lg:col-span-5 lg:col-start-8">{asideBox}</div>
              </div>
            ) : (
              words
            )}
          </div>
        )}

        <SiteFooter
          embedded
          brand={brand}
          lede={lede}
          columns={columns}
          links={links}
          copyright={copyright}
          legal={legal}
          variant={footerVariant}
          visit={visit}
        />
      </div>
    </footer>
  )
}
