import type { ReactNode } from 'react'
import { Heading, Text } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

export type SectionHeadProps = {
  /** The heading's id: the section's aria-labelledby points at it. */
  id: string
  title: ReactNode
  /** A quieter second sentence of the heading, in the muted colour. */
  quiet?: ReactNode
  /** One line to two sentences under the heading. */
  intro?: ReactNode
  /** A link or small action on the right of the head row, on its baseline. */
  aside?: ReactNode
  /** The outline level: 2 for a section, 3 for a group inside one. */
  level?: 2 | 3
  className?: string
}

/** The head of a section: the heading first on the left edge, a line under it, then one fixed gap. */
export function SectionHead({ id, title, quiet, intro, aside, level = 2, className }: SectionHeadProps) {
  return (
    <div
      data-slot="section-head"
      className={cn(
        'mb-(--head-gap,48px) flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-6',
        className,
      )}
    >
      <div className="flex max-w-[56rem] flex-col gap-4">
        <Heading level={level} size={level === 2 ? 'h2' : 'h3'} id={id} quiet={quiet}>
          {title}
        </Heading>
        {intro ? (
          <Text size="lead" measure>
            {intro}
          </Text>
        ) : null}
      </div>
      {aside ? <div className="shrink-0 lg:pb-1">{aside}</div> : null}
    </div>
  )
}
