import { Fragment, type ReactNode } from 'react'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { TextLink } from '../foundations/TextLink.js'
import { cn } from '../lib/cn.js'
import { longDate } from './dates.js'

export type ArticleAuthor = {
  name: ReactNode
  /** The author's page. */
  href?: string
  /** A square photo, shown round at 40px; its name stands beside it, so `alt` is usually ''. */
  photo?: Omit<PhotoProps, 'frameClassName'>
}

export type ArticleHeaderProps = {
  /** The h1: the post's title. */
  title: ReactNode
  /** One or two sentences under the title. */
  lead?: ReactNode
  /** The post's tag above the title, a link to its other posts with `href`. */
  tag?: { label: ReactNode; href?: string }
  author?: ArticleAuthor
  /** An ISO date ('2026-11-30'), shown in `locale`, worked out in UTC. */
  date?: string
  /** Text in place of the formatted date; the `<time>` keeps `date`. */
  dateLabel?: ReactNode
  /** "6 min read". */
  readingTime?: ReactNode
  locale?: string
  /**
   * The cover, at the wrap's width under the words (pass `priority`). It starts on the first screen and
   * is cut by its bottom edge. Without one, the header is as tall as its words.
   */
  photo?: Omit<PhotoProps, 'frameClassName'>
  /** The h1's id (the section's aria-labelledby). */
  id?: string
  className?: string
}

/** Columns 1 to 8 of the wrap: the width and left edge of the Prose under it. */
const EIGHT = 'lg:w-[calc((100%-11*var(--gutter))*8/12+7*var(--gutter))]'

/**
 * The first screen of a blog post (needs site.css): the tag, the title, a lead and the byline on eight
 * columns, then the cover across the wrap, cut by the screen's bottom edge. Server-safe.
 */
export function ArticleHeader({
  title,
  lead,
  tag,
  author,
  date,
  dateLabel,
  readingTime,
  locale = 'en-GB',
  photo,
  id = 'article-title',
  className,
}: ArticleHeaderProps) {
  const byline: ReactNode[] = []
  if (author) {
    byline.push(
      <span key="author" className="font-medium text-ink">
        {author.href ? <TextLink href={author.href}>{author.name}</TextLink> : author.name}
      </span>,
    )
  }
  if (date) {
    byline.push(
      <time key="date" dateTime={date} className="tabular-nums">
        {dateLabel ?? longDate(date, locale)}
      </time>,
    )
  }
  if (readingTime) byline.push(<span key="time">{readingTime}</span>)

  return (
    <section
      data-slot="article-header"
      data-hero="article"
      data-cover={photo ? undefined : 'none'}
      aria-labelledby={id}
      className={cn(
        photo
          ? 'section hero overflow-clip'
          : 'pt-[calc(var(--nav)+var(--announce,0px)+var(--hgap))] pb-(--hpadb)',
        className,
      )}
    >
      <div className="wrap">
        <div className="flex h-full flex-col">
          <div data-slot="hero-text" className={cn('flex flex-col items-start', EIGHT)}>
            {tag ? (
              <p className="mb-4 text-small font-medium text-muted">
                {tag.href ? <TextLink href={tag.href}>{tag.label}</TextLink> : tag.label}
              </p>
            ) : null}
            <h1 id={id} className="text-h1 tracking-display-xl text-balance text-ink">
              {title}
            </h1>
            {lead ? <p className="mt-6 max-w-[60ch] text-lead text-pretty text-ink">{lead}</p> : null}
            {author?.photo || byline.length ? (
              <div data-slot="byline" className="mt-8 flex items-center gap-3">
                {author?.photo ? (
                  <Photo sizes="40px" {...author.photo} frameClassName="size-10 shrink-0 rounded-full" />
                ) : null}
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-muted">
                  {byline.map((part, index) => (
                    <Fragment key={index}>
                      {index > 0 ? <span aria-hidden="true">·</span> : null}
                      {part}
                    </Fragment>
                  ))}
                </p>
              </div>
            ) : null}
          </div>
          {photo ? (
            // at least its own height, growing to fill the first screen; when there is less room, shrunk
            // to it and cut from the bottom (the photo's top stays), so the screen's edge cuts it
            <div
              data-slot="hero-visual"
              className="mt-10 -mb-[calc(var(--hpadb)+var(--bar))] flex min-h-0 flex-auto flex-col overflow-hidden rounded-t-box max-sm:mb-0 max-sm:rounded-box"
            >
              <Photo sizes="100vw" position="50% 0%" {...photo} frameClassName="min-h-0 flex-auto" />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
