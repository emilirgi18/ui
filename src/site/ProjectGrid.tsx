import type { ReactNode } from 'react'
import { Col, Grid } from '../foundations/Grid.js'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

export type Project = {
  id: string
  /** The link's whole name: the card is named by its title alone. */
  title: ReactNode
  href: string
  /** Who it was for, above the title. */
  client?: ReactNode
  /** The kinds of work, shown as text: "Branding · Web". */
  tags?: string[]
  /** 4:3 (16:9 when featured). */
  photo: Omit<PhotoProps, 'frameClassName'>
}

export type ProjectGridProps = {
  /** The projects, in order: each a title, a photo, a link, the client and tags. */
  projects: Project[]
  /** The first project spans both columns with a 16:9 photo. */
  featured?: boolean
  /** Shown in place of the grid when there are no projects (a tag with none). Nothing shows without it. */
  empty?: ReactNode
  /** The titles' outline level: 2 right under the page's h1 (an index page), 3 under a section's h2, 4 under a group's h3. */
  titleLevel?: 2 | 3 | 4
  /** Classes for the grid, merged with its own. */
  className?: string
}

/**
 * A portfolio's work: cards two across from 768px, each its photograph, the client, the title and the
 * kinds of work. Each title is a link covering its card; on hover the photo zooms inside its frame
 * (motion.css). Pair it with TagFilter for filtered pages. Server-safe.
 */
export function ProjectGrid({ projects, featured, empty, titleLevel = 3, className }: ProjectGridProps) {
  if (!projects.length) {
    return empty ? (
      <div
        data-slot="project-grid"
        data-empty=""
        className={cn(
          'rounded-box border border-line px-6 py-12 text-center text-body text-muted',
          className,
        )}
      >
        {empty}
      </div>
    ) : null
  }
  return (
    <Grid as="ul" data-slot="project-grid" className={cn('gap-y-12 max-sm:gap-y-10', className)}>
      {projects.map((project, index) => {
        const lead = featured && index === 0
        return (
          <Col
            as="li"
            key={project.id}
            data-slot="project"
            data-featured={lead || undefined}
            span={lead ? 12 : { base: 12, md: 6 }}
            className={cn(
              'relative flex flex-col gap-4 rounded-box',
              'has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-focus has-focus-visible:outline-solid',
            )}
          >
            <Photo
              sizes={lead ? '100vw' : '(min-width: 768px) 50vw, 100vw'}
              {...project.photo}
              frameClassName={cn('rounded-box', lead ? 'aspect-video' : 'aspect-[4/3]')}
            />
            <span className="flex flex-col gap-1">
              {project.client ? (
                <span className="text-small font-medium text-muted">{project.client}</span>
              ) : null}
              <Heading level={titleLevel} size={lead ? 'h3' : 'card'} className="text-balance">
                <a
                  href={project.href}
                  className="outline-none after:absolute after:inset-0 after:content-['']"
                >
                  {project.title}
                </a>
              </Heading>
              {project.tags?.length ? (
                <span className="text-small text-muted">{project.tags.join(' · ')}</span>
              ) : null}
            </span>
          </Col>
        )
      })}
    </Grid>
  )
}
