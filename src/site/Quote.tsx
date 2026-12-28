import type { ReactNode } from 'react'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { safeHref } from '../lib/safe-href.js'

export type QuoteProps = {
  /** What they said, without quotation marks: the block adds them. */
  text: ReactNode
  /** A real person, with their permission. */
  name: ReactNode
  /** "Finance lead, Nordhaus" */
  role?: ReactNode
  /** Their portrait, cropped square. */
  photo?: Omit<PhotoProps, 'frameClassName'>
  /**
   * Their company's logo: an `<img>` with the company's name as its alt, or an SVG with a `<title>`.
   * Beside the name after a hairline; in the portrait's place when there is no `photo`. Shown in its
   * own colours: for the dark theme give a version made for it, or an inline SVG in `currentColor`,
   * which follows the ink.
   */
  logo?: ReactNode
  /** A real figure that backs the quote: { value: '−80%', label: 'time on invoicing' }. */
  figure?: { value: ReactNode; label: ReactNode }
  /** Where they said it: the address links their name. */
  cite?: string
  /**
   * `default`: the quote on eight columns, the figure beside it. `pull`: the quote alone at the
   * largest heading size, centred, the name under it and the figure under the name.
   */
  variant?: 'default' | 'pull'
  /** Classes for the `<figure>`, merged with its own. */
  className?: string
}

/** The quote's address, or nothing: React guards a link's href but not `cite`, so a javascript: source is dropped from both. */
export function quoteSource(cite: string | undefined): string | undefined {
  return cite !== undefined && safeHref(cite) === cite ? cite : undefined
}

/** The quote's words between curly quotation marks, which screen readers skip. */
export function QuoteWords({ text }: { text: ReactNode }) {
  return (
    <>
      <span aria-hidden="true">“</span>
      {text}
      <span aria-hidden="true">”</span>
    </>
  )
}

/** Who said it: portrait or logo, name (linked to the source) and role. Shared by Quote and QuoteRow. */
export function QuoteCaption({
  name,
  role,
  photo,
  logo,
  source,
  centred,
  className,
}: Pick<QuoteProps, 'name' | 'role' | 'photo' | 'logo'> & {
  source?: string
  centred?: boolean
  className?: string
}) {
  const logoBox = logo ? (
    <span
      data-slot="quote-logo"
      className="flex h-8 max-w-32 shrink-0 items-center text-ink *:h-full *:w-auto *:max-w-full *:object-contain"
    >
      {logo}
    </span>
  ) : null
  return (
    // it wraps: on a 320px phone the logo takes the next line rather than running past the edge
    <figcaption
      className={cn('flex flex-wrap items-center gap-x-4 gap-y-3', centred && 'justify-center', className)}
    >
      {photo ? <Photo {...photo} frameClassName="size-14 shrink-0 rounded-box" /> : logoBox}
      <span
        className={cn(
          'flex flex-col',
          centred && 'text-start',
          !photo && logo && 'border-l border-line pl-4',
        )}
      >
        {source ? (
          <a href={source} className={cn('link-underline w-fit font-medium text-ink', focusRing)}>
            {name}
          </a>
        ) : (
          <span className="font-medium text-ink">{name}</span>
        )}
        {role ? <span className="text-small text-muted">{role}</span> : null}
      </span>
      {photo && logoBox ? (
        <span className="flex self-stretch border-l border-line pl-4">{logoBox}</span>
      ) : null}
    </figcaption>
  )
}

/**
 * One customer's words, set large, with their name and role, and a figure beside them when there is a
 * real one. No rotation, star ratings or walls of quotes; two or three side by side are a QuoteRow.
 * Server-safe.
 */
export function Quote({
  text,
  name,
  role,
  photo,
  logo,
  figure,
  cite,
  variant = 'default',
  className,
}: QuoteProps) {
  const source = quoteSource(cite)
  const pull = variant === 'pull'
  const figureBox = figure ? (
    <div
      data-slot="quote-figure"
      className={cn(
        'flex flex-col gap-1 border-t border-line pt-4',
        pull ? 'items-center px-6' : 'lg:col-span-3 lg:col-start-10 lg:row-span-2 lg:self-start',
      )}
    >
      <span className="text-h1 leading-none tracking-display-xl text-ink tabular-nums">{figure.value}</span>
      <span className="text-body text-muted">{figure.label}</span>
    </div>
  ) : null
  return (
    <figure
      data-slot="quote"
      data-variant={variant}
      className={cn(
        pull
          ? 'mx-auto flex max-w-[60rem] flex-col items-center gap-10 text-center'
          : 'grid gap-8 lg:grid-cols-12 lg:gap-x-(--gutter)',
        className,
      )}
    >
      <blockquote cite={source} className={pull ? undefined : 'lg:col-span-8'}>
        <p
          className={cn(
            'text-ink text-balance',
            pull ? 'text-h1 tracking-display-xl' : 'text-h3 tracking-display',
          )}
        >
          <QuoteWords text={text} />
        </p>
      </blockquote>
      {pull ? null : figureBox}
      <QuoteCaption
        name={name}
        role={role}
        photo={photo}
        logo={logo}
        source={source}
        centred={pull}
        className={pull ? undefined : 'lg:col-span-8'}
      />
      {pull ? figureBox : null}
    </figure>
  )
}
