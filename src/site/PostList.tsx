import type { ReactNode } from 'react'
import { Col, Grid } from '../foundations/Grid.js'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { longDate } from './dates.js'
import { RuledList, RuledRow } from './RuledList.js'

export type Post = {
  id: string
  /** The link's whole name: the card is named by its title alone. */
  title: ReactNode
  href: string
  /** An ISO date ('2026-11-30'), shown in `locale`, worked out in UTC. */
  date: string
  /** Text in place of the formatted date; the `<time>` keeps `date`. */
  dateLabel?: ReactNode
  /** A sentence or two; the grid cuts it to two lines. */
  excerpt?: ReactNode
  /** A word above the title, as text (not a link). */
  tag?: ReactNode
  /** The grid's picture (3:2); the rows show none. */
  photo?: Omit<PhotoProps, 'frameClassName'>
}

export type PostListProps = {
  /** The posts, in the order shown: each a title, a date, a link and an optional photo and tag. */
  posts: Post[]
  /** `grid`: cards three across from 1024px, two from 640px. `rows`: ruled rows, the date on the left. */
  layout?: 'grid' | 'rows'
  /** In the grid, the first post takes the full width, its photo beside its words from 1024px. */
  featured?: boolean
  /** The titles' outline level: 2 right under the page's h1 (an index page), 3 under a section's h2, 4 under a group's h3. */
  titleLevel?: 2 | 3 | 4
  /** For the dates. */
  locale?: string
  /** Classes for the list, merged with its own. */
  className?: string
}

// the title's link covers its card or row, so the whole of it is one target named by the title
const stretched = "outline-none after:absolute after:inset-0 after:content-['']"
// the ring goes round the card, not the title
const cardRing =
  'has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-focus has-focus-visible:outline-solid'

function PostDate({ post, locale }: { post: Post; locale: string }) {
  return (
    <time dateTime={post.date} className="text-small text-muted tabular-nums">
      {post.dateLabel ?? longDate(post.date, locale)}
    </time>
  )
}

/**
 * A blog's index: cards with a photograph, or ruled rows by date. Each title is a link covering its
 * card; on hover the photo zooms inside its frame (motion.css). The site sorts the posts and gives
 * older and newer pages its own links under the list. Server-safe.
 */
export function PostList({
  posts,
  layout = 'grid',
  featured,
  titleLevel = 3,
  locale = 'en-GB',
  className,
}: PostListProps) {
  if (layout === 'rows') {
    return (
      <RuledList data-slot="post-list" data-layout="rows" className={className}>
        {posts.map((post) => (
          <RuledRow
            key={post.id}
            data-slot="post"
            className={cn(
              'relative grid gap-1 sm:grid-cols-[7rem_1fr] sm:gap-4',
              'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus has-focus-visible:outline-solid',
            )}
          >
            <span className="sm:pt-0.5">
              <PostDate post={post} locale={locale} />
            </span>
            <span className="flex flex-col gap-1">
              <Heading level={titleLevel} size="card">
                <a href={post.href} className={stretched}>
                  <span className="link-underline">{post.title}</span>
                </a>
              </Heading>
              {post.excerpt ? <span className="text-body text-pretty text-muted">{post.excerpt}</span> : null}
            </span>
          </RuledRow>
        ))}
      </RuledList>
    )
  }

  return (
    <Grid
      as="ul"
      data-slot="post-list"
      data-layout="grid"
      className={cn('gap-y-12 max-sm:gap-y-10', className)}
    >
      {posts.map((post, index) => {
        const lead = featured && index === 0
        return (
          <Col
            as="li"
            key={post.id}
            data-slot="post"
            data-featured={lead || undefined}
            span={lead ? 12 : { base: 12, sm: 6, lg: 4 }}
            className={cn(
              'relative flex flex-col gap-4 rounded-box',
              lead && 'lg:grid lg:grid-cols-12 lg:items-center lg:gap-x-(--gutter)',
              cardRing,
            )}
          >
            {post.photo ? (
              <Photo
                sizes={
                  lead
                    ? '(min-width: 1024px) 58vw, 100vw'
                    : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'
                }
                {...post.photo}
                frameClassName={cn('aspect-[3/2] rounded-box', lead && 'lg:col-span-7')}
              />
            ) : null}
            <span className={cn('flex flex-col gap-2', lead && 'lg:col-span-5')}>
              {post.tag ? <span className="text-small font-medium text-muted">{post.tag}</span> : null}
              <Heading
                level={titleLevel}
                size={lead ? 'h3' : 'card'}
                className={cn('text-balance', lead && 'lg:text-h2')}
              >
                <a href={post.href} className={stretched}>
                  {post.title}
                </a>
              </Heading>
              {post.excerpt ? (
                <span
                  className={cn('text-body text-pretty text-muted', lead ? 'line-clamp-3' : 'line-clamp-2')}
                >
                  {post.excerpt}
                </span>
              ) : null}
              <PostDate post={post} locale={locale} />
            </span>
          </Col>
        )
      })}
    </Grid>
  )
}
