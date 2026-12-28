import type { ComponentProps, ReactNode } from 'react'
import { TextLink } from '../foundations/TextLink.js'
import { Heading, Text } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { Avatar } from './Avatar.js'
import { Card, type CardPadding, type CardVariant } from './Card.js'

export type ProfileCardProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The person's name: the card's heading, and the avatar's initials and alt text. */
  name: string
  role?: ReactNode
  /** The picture, `{ src }`; the initials without one. */
  avatar?: { src?: string }
  /** Short lines under the role: a place, an address, a team. */
  meta?: readonly ReactNode[]
  /** Buttons or links at the foot: message, call, profile. */
  actions?: ReactNode
  /** Links the name to the person's page. */
  href?: string
  /** `stacked` (centred, for a grid of people) or `row` (avatar beside the text, for a list). */
  layout?: 'stacked' | 'row'
  /** The name's level in the page's outline, 3 by default. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  /** `outline` (the default, a line), `filled` (a tinted ground) or `raised` (a shadow). */
  variant?: CardVariant
  /** The space inside: none, sm 16px, md 24px (the default) or lg 32px. */
  padding?: CardPadding
}

/** A person: picture, name, role, a few lines and actions. Server-safe. */
export function ProfileCard({
  name,
  role,
  avatar,
  meta,
  actions,
  href,
  layout = 'stacked',
  headingLevel = 3,
  variant = 'outline',
  padding = 'md',
  className,
  ...props
}: ProfileCardProps) {
  const stacked = layout === 'stacked'
  const text = (
    <div className={cn('flex min-w-0 flex-col gap-1', stacked ? 'items-center' : 'flex-1')}>
      {/* a linked name is 44px to a finger: the heading's padding makes room for the link's area */}
      <Heading
        level={headingLevel}
        size="card"
        className={cn('min-w-0 truncate', href && 'pointer-coarse:py-[9px]')}
      >
        {href ? (
          <TextLink href={href} tone="ink" className="touch-target">
            {name}
          </TextLink>
        ) : (
          name
        )}
      </Heading>
      {role ? (
        <Text size="small" tone="muted">
          {role}
        </Text>
      ) : null}
      {meta?.length ? (
        <ul
          className={cn(
            'mt-1 flex flex-col gap-0.5 text-small text-muted',
            !stacked && 'sm:flex-row sm:flex-wrap sm:gap-x-3',
          )}
        >
          {meta.map((line, i) => (
            <li key={i} className="min-w-0 truncate">
              {line}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
  return (
    <Card
      variant={variant}
      padding={padding}
      data-slot="profile-card"
      data-layout={layout}
      className={cn(
        stacked ? 'flex flex-col items-center gap-4 text-center' : 'flex flex-wrap items-center gap-4',
        className,
      )}
      {...props}
    >
      <Avatar name={name} src={avatar?.src} size={stacked ? 'lg' : 'md'} decorative />
      {text}
      {actions ? (
        <div
          className={cn('flex flex-wrap gap-2', stacked ? 'justify-center' : 'max-sm:basis-full sm:shrink-0')}
        >
          {actions}
        </div>
      ) : null}
    </Card>
  )
}
