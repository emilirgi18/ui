import type { ComponentProps, ReactNode } from 'react'
import { Heading, Text } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { Card, type CardPadding, type CardVariant } from './Card.js'

export type SettingsCardProps = Omit<ComponentProps<'div'>, 'title'> & {
  /** The setting's name, the card's heading. */
  title: ReactNode
  /** A line under the title on what it does. */
  description?: ReactNode
  /** A switch, a button or a select on the right. It needs its own label. */
  control?: ReactNode
  /** `danger` draws the line and the title in the danger colour: deleting, leaving, resetting. */
  tone?: 'default' | 'danger'
  /** The title's level in the page's outline, 3 by default. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** `outline` (the default, a line), `filled` (a tinted ground) or `raised` (a shadow). */
  variant?: CardVariant
  /** The space inside: none, sm 16px, md 24px (the default) or lg 32px. */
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
      variant={variant}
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
