import type { ComponentProps, ReactNode } from 'react'
import { Heading, Text } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'

export type SettingsSectionProps = Omit<ComponentProps<'section'>, 'title' | 'id'> & {
  /** Names the section (its heading gets `${id}-title`) and lets a link jump to it. */
  id: string
  /** The section's heading. */
  title: ReactNode
  /** A line under the heading on what the settings do. */
  description?: ReactNode
  /** The title's outline level. */
  headingLevel?: 2 | 3 | 4
}

/**
 * One group of a settings page: its title and a line on it, then its fields. From 1024px the title
 * takes the left third and the fields the rest. Sections in a row are divided by a line.
 * Server-safe.
 */
export function SettingsSection({
  id,
  title,
  description,
  headingLevel = 2,
  className,
  children,
  ...props
}: SettingsSectionProps) {
  const titleId = `${id}-title`
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      data-slot="settings-section"
      className={cn(
        'grid gap-6 border-line py-8 first:pt-0 last:pb-0 not-first:border-t lg:grid-cols-3 lg:gap-10',
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-1">
        <Heading level={headingLevel} size="card" id={titleId}>
          {title}
        </Heading>
        {description ? (
          <Text size="small" tone="muted">
            {description}
          </Text>
        ) : null}
      </div>
      <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">{children}</div>
    </section>
  )
}
