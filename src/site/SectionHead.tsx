import type { ReactNode } from 'react'
import { Heading, Text } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

export type SectionHeadProps = {
  /** The heading's id: the section's aria-labelledby points at it. */
  id: string
  /** The section's heading. */
  title: ReactNode
  /** A quieter second sentence of the heading, in the muted colour. */
  quiet?: ReactNode
  /** One line to two sentences under the heading. */
  intro?: ReactNode
  /** A link or small action on the right of the head row, on its baseline. */
  aside?: ReactNode
  /** The outline level: 2 for a section, 3 for a group inside one. */
  level?: 2 | 3
  /**
   * `start`: on the left edge, `aside` on the right. `centre`: the heading and intro centred on eight
   * columns, `aside` under the intro. Centre a head over a centred block (a pull quote, a closing);
   * keep it on the left edge over cards and rows.
   */
  align?: 'start' | 'centre'
  /** Classes for its root, merged with its own. */
  className?: string
}

/** The head of a section: the heading first on the left edge, a line under it, then one fixed gap. */
export function SectionHead({
  id,
  title,
  quiet,
  intro,
  aside,
  level = 2,
  align = 'start',
  className,
}: SectionHeadProps) {
  const centre = align === 'centre'
  return (
    <div
      data-slot="section-head"
      data-align={align}
      className={cn(
        'mb-(--head-gap,48px) flex flex-col gap-4',
        centre ? 'items-center text-center' : 'lg:flex-row lg:items-end lg:justify-between lg:gap-6',
        className,
      )}
    >
      <div
        className={cn(
          'flex flex-col gap-4',
          centre
            ? 'w-full items-center lg:w-[calc((100%-11*var(--gutter))*8/12+7*var(--gutter))]'
            : 'max-w-[56rem]',
        )}
      >
        <Heading level={level} size={level === 2 ? 'h2' : 'h3'} id={id} quiet={quiet}>
          {title}
        </Heading>
        {intro ? (
          <Text size="lead" measure>
            {intro}
          </Text>
        ) : null}
      </div>
      {aside ? <div className={cn('shrink-0', centre ? 'pt-2' : 'lg:pb-1')}>{aside}</div> : null}
    </div>
  )
}
