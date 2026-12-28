import type { ReactNode } from 'react'
import { ArrowIcon } from '../foundations/ArrowIcon.js'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { Heading } from '../foundations/Typography.js'
import { LinkCard, type LinkCardProps } from '../data/LinkCard.js'
import { cn } from '../lib/cn.js'

export type MediaCardProps = Omit<LinkCardProps, 'children' | 'padding' | 'className'> & {
  /** The card's heading, and the link's name. */
  title: ReactNode
  /** One line under the title. */
  line?: ReactNode
  /** The photo above the title: its src, alt text, size and any other Photo prop. */
  photo: Omit<PhotoProps, 'frameClassName'>
  /** The title's outline level: 3 under a section's h2, 4 under a group's h3, 2 under the page's h1. */
  titleLevel?: 2 | 3 | 4 | 5
  /** From 1024px the photograph grows to fill the card's height (a row of cards that runs to the foot). */
  fill?: boolean
  /** Classes for the card, merged with its own. */
  className?: string
}

/**
 * A linked card: a photograph in its frame, then the title and one line. The whole card is one link;
 * on hover it lifts 2px and the photograph zooms inside its frame (motion.css). Give it an
 * `aria-label` when the title alone does not say where it goes ("Watch the film on YouTube").
 */
export function MediaCard({ title, line, photo, titleLevel = 3, fill, className, ...props }: MediaCardProps) {
  return (
    <LinkCard padding="none" {...props} className={cn('flex flex-col overflow-hidden', className)}>
      <Photo
        {...photo}
        frameClassName={cn('aspect-video max-sm:aspect-[2/1]', fill && 'lg:aspect-auto lg:min-h-0 lg:flex-1')}
      />
      <span className="flex items-start justify-between gap-4 px-4 py-3 sm:p-6">
        <span className="flex flex-col gap-1">
          <Heading level={titleLevel} size="card">
            {title}
          </Heading>
          {line ? <span className="text-body text-muted">{line}</span> : null}
        </span>
        <ArrowIcon className="mt-2 text-ink" />
      </span>
    </LinkCard>
  )
}
