import type { ElementType, ReactNode } from 'react'
import { Badge, type BadgeProps } from '../data/Badge.js'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { longDate } from './dates.js'

export type ChangeKind = 'added' | 'changed' | 'fixed' | 'removed' | 'security'

export type ChangelogChange = { kind: ChangeKind; text: ReactNode }

export type ChangelogEntry = {
  /** "1.4.0"; the entry's id is `v1.4.0`, else its date. */
  version?: string
  /** An ISO date ('2027-03-12'), shown in `locale`, worked out in UTC. */
  date: string
  /** A name for the release: "Calendars". */
  title?: ReactNode
  changes?: ChangelogChange[]
  /** Words or a picture under the heading, before the changes: the app's own Prose. */
  body?: ReactNode
}

export type ChangelogLabels = Partial<Record<ChangeKind, string>>

export type ChangelogProps = {
  /** Newest first, as the app gives them. */
  entries: ChangelogEntry[]
  /** The entries' outline level: 2 right under the page's h1; each kind is one level below. */
  titleLevel?: 2 | 3 | 4
  /** For the dates. */
  locale?: string
  /** The change kinds' names (added, changed, fixed, removed, security), for another language. */
  labels?: ChangelogLabels
  /** Classes for its root, merged with its own. */
  className?: string
}

/** The fixed order of the groups, whatever order the app lists the changes in. */
const KINDS: readonly ChangeKind[] = ['added', 'changed', 'fixed', 'removed', 'security']

const WORDS: Record<ChangeKind, string> = {
  added: 'Added',
  changed: 'Changed',
  fixed: 'Fixed',
  removed: 'Removed',
  security: 'Security',
}

const TONE: Record<ChangeKind, NonNullable<BadgeProps['tone']>> = {
  added: 'success',
  changed: 'info',
  fixed: 'action',
  removed: 'danger',
  security: 'warning',
}

/** An id from a version or a date, unique on the page: a second "2027-03-12" becomes "2027-03-12-2". */
function entryIds(entries: ChangelogEntry[]): string[] {
  const seen = new Map<string, number>()
  return entries.map((entry) => {
    const base = (entry.version ? `v${entry.version}` : entry.date).trim().replace(/[^\w.-]+/g, '-')
    const n = (seen.get(base) ?? 0) + 1
    seen.set(base, n)
    return n === 1 ? base : `${base}-${n}`
  })
}

/**
 * A product's release notes: one entry per release, newest first, each with its version, date and
 * changes grouped under Added, Changed, Fixed, Removed and Security. Each entry has an id, so a link
 * can point at it (`/changelog#v1.4.0`). Server-safe, no script.
 */
export function Changelog({ entries, titleLevel = 2, locale = 'en-GB', labels, className }: ChangelogProps) {
  const ids = entryIds(entries)
  const KindTag = `h${titleLevel + 1}` as ElementType
  return (
    <div data-slot="changelog" className={cn('flex flex-col', className)}>
      {entries.map((entry, i) => {
        const groups = KINDS.map((kind) => ({
          kind,
          changes: (entry.changes ?? []).filter((change) => change.kind === kind),
        })).filter((group) => group.changes.length)
        return (
          <article
            key={ids[i]}
            id={ids[i]}
            data-slot="changelog-entry"
            className="grid scroll-mt-2 gap-4 border-t border-line py-10 first:border-t-0 first:pt-0 lg:grid-cols-12 lg:gap-x-(--gutter)"
          >
            <header className="flex flex-col gap-1 lg:col-span-4">
              <Heading level={titleLevel} size="h3" className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                {entry.version ? <span className="tabular-nums">{entry.version}</span> : null}
                {entry.version && entry.title ? ' ' : null}
                {entry.title ? (
                  <span className={cn(entry.version && 'text-muted')}>{entry.title}</span>
                ) : null}
                {!entry.version && !entry.title ? (
                  <time dateTime={entry.date} className="tabular-nums">
                    {longDate(entry.date, locale)}
                  </time>
                ) : null}
              </Heading>
              {entry.version || entry.title ? (
                <time dateTime={entry.date} className="text-small text-muted tabular-nums">
                  {longDate(entry.date, locale)}
                </time>
              ) : null}
            </header>
            <div className="flex min-w-0 flex-col gap-6 lg:col-span-8">
              {entry.body ? <div className="text-body text-ink [&>*+*]:mt-4">{entry.body}</div> : null}
              {groups.map((group) => (
                <section key={group.kind} data-kind={group.kind} className="flex flex-col gap-3">
                  <KindTag className="text-body">
                    <Badge tone={TONE[group.kind]}>{labels?.[group.kind] ?? WORDS[group.kind]}</Badge>
                  </KindTag>
                  <ul className="flex list-disc flex-col gap-2 pl-5 text-body text-ink marker:text-muted">
                    {group.changes.map((change, j) => (
                      <li key={j}>{change.text}</li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </article>
        )
      })}
    </div>
  )
}
