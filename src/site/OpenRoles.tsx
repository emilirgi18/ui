import type { ReactNode } from 'react'
import { ArrowIcon } from '../foundations/ArrowIcon.js'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { RuledList, RuledRow } from './RuledList.js'

export type OpenRole = {
  id: string
  /** The link's whole name. */
  title: ReactNode
  /** The role's page, with how to apply. */
  href: string
  /** "Tartu", "Remote". */
  place?: ReactNode
  /** "Full time", "Part time". */
  type?: ReactNode
}

export type OpenRolesTeam = {
  id: string
  name: ReactNode
  roles: OpenRole[]
}

export type OpenRolesProps = {
  /** A team without roles is left out. */
  teams: OpenRolesTeam[]
  /** The team names' outline level: 2 right under the page's h1 (a careers page), 3 under a section's h2. */
  titleLevel?: 2 | 3 | 4
  /** The count under each team's name; `{count}` is the number, picked by `Intl.PluralRules` in `locale`. */
  countLabel?: { one: string; other: string }
  /** Sets which plural form the count takes. Default 'en-GB'. */
  locale?: string
  /** Shown when no team has a role. */
  empty?: ReactNode
  /** Classes for its root, or for the line shown when there are no roles. */
  className?: string
}

/**
 * A careers page's open jobs, by team: the team's name and how many roles it has, then a ruled row per
 * role, its title a link covering the row, the place and kind of work, and an arrow. From 1024px the
 * team's name sits on three columns, its roles on the other nine. Server-safe.
 */
export function OpenRoles({
  teams,
  titleLevel = 3,
  countLabel = { one: '{count} open role', other: '{count} open roles' },
  locale = 'en-GB',
  empty = 'No open roles right now.',
  className,
}: OpenRolesProps) {
  const hiring = teams.filter((team) => team.roles.length > 0)
  if (!hiring.length) {
    return (
      <p data-slot="open-roles" data-empty="" className={cn('text-body text-muted', className)}>
        {empty}
      </p>
    )
  }
  const plural = new Intl.PluralRules(locale)
  const number = new Intl.NumberFormat(locale)
  const count = (n: number) =>
    (plural.select(n) === 'one' ? countLabel.one : countLabel.other).replace('{count}', number.format(n))
  return (
    <div data-slot="open-roles" className={cn('flex flex-col gap-12', className)}>
      {hiring.map((team) => (
        <div key={team.id} data-slot="team" className="grid gap-4 lg:grid-cols-12 lg:gap-x-(--gutter)">
          <div className="flex flex-col gap-1 lg:col-span-3">
            <Heading level={titleLevel} size="card">
              {team.name}
            </Heading>
            <p className="text-small text-muted">{count(team.roles.length)}</p>
          </div>
          <RuledList className="border-t border-line lg:col-span-9">
            {team.roles.map((role) => (
              <RuledRow
                key={role.id}
                data-slot="role"
                className={cn(
                  'relative flex items-center justify-between gap-4',
                  'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus has-focus-visible:outline-solid',
                )}
              >
                <span className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                  <a
                    href={role.href}
                    className="text-body font-medium text-ink outline-none after:absolute after:inset-0 after:content-['']"
                  >
                    <span className="link-underline">{role.title}</span>
                  </a>
                  {role.place || role.type ? (
                    <span className="text-small text-muted">
                      {[role.place, role.type].filter(Boolean).map((part, index) => (
                        <span key={index}>
                          {index > 0 ? <span aria-hidden="true"> · </span> : null}
                          {part}
                        </span>
                      ))}
                    </span>
                  ) : null}
                </span>
                <ArrowIcon className="text-ink" />
              </RuledRow>
            ))}
          </RuledList>
        </div>
      ))}
    </div>
  )
}
