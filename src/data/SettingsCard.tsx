import type { ComponentProps, ReactNode } from 'react'
import { Heading, Text } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { Card, type CardPadding, type CardVariant } from './Card.js'

export type SettingsCardProps = Omit<ComponentProps<'div'>, 'title'> & {
  title: ReactNode
  description?: ReactNode
  /** A switch, a button or a select on the right. It needs its own label. */
  control?: ReactNode
  /**
   * `danger` draws the line and the title in the danger colour: deleting, leaving, resetting. A
   * danger card always sits on the surface ground (danger text on the filled ground is too faint).
   */
  tone?: 'default' | 'danger'
  headingLevel?: 2 | 3 | 4 | 5 | 6
  variant?: CardVariant
  padding?: CardPadding
}

/** One setting: its title and description, with its control on the right. Server-safe. */
export function SettingsCard({
  title,
  description,
  control,
  tone = 'default',
  headingLevel = 3,
  variant = 'outline',
  padding = 'md',
  className,
  children,
  ...props
}: SettingsCardProps) {
  return (
    <Card
      variant={tone === 'danger' && variant === 'filled' ? 'outline' : variant}
      padding={padding}
      data-slot="settings-card"
      data-tone={tone}
      className={cn(
        'flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between',
        tone === 'danger' && 'border-danger',
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <Heading level={headingLevel} size="card" className={tone === 'danger' ? 'text-danger' : undefined}>
          {title}
        </Heading>
        {description ? (
          <Text size="small" tone="muted" measure>
            {description}
          </Text>
        ) : null}
        {children}
      </div>
      {control ? <div className="flex shrink-0 items-center gap-2">{control}</div> : null}
    </Card>
  )
}
