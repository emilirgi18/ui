import type { ElementType, ReactNode } from 'react'
import { ToneIcon, type Tone } from '../feedback/tone.js'
import { Heading } from '../foundations/Typography.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { safeHref } from '../lib/safe-href.js'
import { dateTimeText } from './dates.js'

export type SystemStatus = 'up' | 'slow' | 'down' | 'maintenance'
export type IncidentStatus = 'investigating' | 'identified' | 'monitoring' | 'resolved'

export type StatusSystem = {
  id: string
  name: ReactNode
  status: SystemStatus
  /** A line under the name: "Card payments only". */
  note?: ReactNode
  /** The app's own uptime text: "99.98% over 90 days". */
  uptime?: ReactNode
  /** The id of a group in `groups`. */
  group?: string
}

export type StatusGroup = { id: string; title: ReactNode }

export type IncidentUpdate = {
  /** An ISO date and time, shown in `timeZone`. */
  time: string
  status: IncidentStatus
  text: ReactNode
}

export type StatusIncident = {
  id: string
  title: ReactNode
  status: IncidentStatus
  /** Newest first. */
  updates: IncidentUpdate[]
  /** The names of the systems it touches. */
  systems?: ReactNode[]
}

export type StatusBoardLabels = {
  summary?: Partial<Record<SystemStatus, string>>
  status?: Partial<Record<SystemStatus, string>>
  incident?: Partial<Record<IncidentStatus, string>>
  /** `{time}` is the time of `updated`. */
  updated?: string
  systems?: string
  current?: string
  past?: string
  /** Before the systems an incident touches. */
  affects?: string
  /** The link to `pastHref`. */
  history?: string
}

export type StatusBoardProps = {
  /** The systems, each with its status now; `groups` sorts them under headings. */
  systems: StatusSystem[]
  /** Headings over the systems, in this order; systems without a group come first. */
  groups?: StatusGroup[]
  /** When the app last checked, as an ISO date and time. */
  updated?: string
  /** The app's own sentence in place of the summary worked out from the worst status. */
  summary?: ReactNode
  /** Open ones show under "Current incidents", resolved ones under "Past incidents". */
  incidents?: StatusIncident[]
  /** The page with older incidents. */
  pastHref?: string
  /** The sections' outline level: 2 right under the page's h1. */
  titleLevel?: 2 | 3
  /** Sets how dates are written. Default 'en-GB'. */
  locale?: string
  /** The zone the dates are shown in: UTC by default; pass the visitor's. */
  timeZone?: string
  /** Its words, for another language: the summary, the statuses, the incidents and their history. */
  labels?: StatusBoardLabels
  /** Classes for its root, merged with its own. */
  className?: string
}

const SUMMARY: Record<SystemStatus, string> = {
  up: 'All systems working',
  slow: 'Some systems are slow',
  down: 'Some systems are down',
  maintenance: 'Maintenance under way',
}
const STATUS: Record<SystemStatus, string> = {
  up: 'Working',
  slow: 'Slow',
  down: 'Down',
  maintenance: 'Maintenance',
}
const INCIDENT: Record<IncidentStatus, string> = {
  investigating: 'Investigating',
  identified: 'Identified',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
}
const TONE: Record<SystemStatus, Tone> = {
  up: 'success',
  slow: 'warning',
  down: 'danger',
  maintenance: 'info',
}
const INCIDENT_TONE: Record<IncidentStatus, Tone> = {
  investigating: 'danger',
  identified: 'warning',
  monitoring: 'info',
  resolved: 'success',
}
/** The summary follows the worst status: down, then slow, then maintenance. */
const RANK: Record<SystemStatus, number> = { up: 0, maintenance: 1, slow: 2, down: 3 }

const BOX: Record<SystemStatus, string> = {
  up: 'border-success/35 bg-success/8',
  slow: 'border-warning/40 bg-warning/8',
  down: 'border-danger/35 bg-danger/8',
  maintenance: 'border-info/35 bg-info/8',
}

/** The worst status of the systems; `up` when there are none. */
export function worstStatus(systems: readonly { status: SystemStatus }[]): SystemStatus {
  return systems.reduce<SystemStatus>((worst, s) => (RANK[s.status] > RANK[worst] ? s.status : worst), 'up')
}

function Word({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-small font-medium text-ink">
      <ToneIcon tone={tone} />
      {children}
    </span>
  )
}

/**
 * A service's status page: a summary from the worst status, the systems (grouped or not) each with
 * an icon and a word, and the incidents with their updates. The app passes what its checks found;
 * nothing here polls or reloads, and nothing is announced. Status is never colour alone. Server-safe.
 */
export function StatusBoard({
  systems,
  groups = [],
  updated,
  summary,
  incidents = [],
  pastHref,
  titleLevel = 2,
  locale = 'en-GB',
  timeZone = 'UTC',
  labels,
  className,
}: StatusBoardProps) {
  const worst = worstStatus(systems)
  const time = (iso: string) => (
    <time dateTime={iso} className="tabular-nums">
      {dateTimeText(iso, locale, timeZone)}
    </time>
  )
  const known = new Set(groups.map((g) => g.id))
  const sets = [
    { id: '', title: null as ReactNode, items: systems.filter((s) => !s.group || !known.has(s.group)) },
    ...groups.map((g) => ({ id: g.id, title: g.title, items: systems.filter((s) => s.group === g.id) })),
  ].filter((set) => set.items.length)
  const open = incidents.filter((i) => i.status !== 'resolved')
  const past = incidents.filter((i) => i.status === 'resolved')
  const SubTag = `h${titleLevel + 1}` as ElementType

  const incidentList = (list: StatusIncident[]) => (
    <div className="flex flex-col gap-4">
      {list.map((incident) => (
        <article
          key={incident.id}
          data-slot="status-incident"
          data-status={incident.status}
          className="flex flex-col gap-4 rounded-box border border-line p-5"
        >
          <div className="flex flex-col gap-2">
            <Heading level={(titleLevel + 1) as 3 | 4} size="card">
              {incident.title}
            </Heading>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <Word tone={INCIDENT_TONE[incident.status]}>
                {labels?.incident?.[incident.status] ?? INCIDENT[incident.status]}
              </Word>
              {incident.systems?.length ? (
                <p className="text-small text-muted">
                  {labels?.affects ?? 'Affects'}{' '}
                  {incident.systems.map((name, i) => (
                    <span key={i}>
                      {i ? ', ' : null}
                      {name}
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
          </div>
          {incident.updates.length ? (
            <ol className="flex flex-col gap-4 border-l border-line pl-4">
              {incident.updates.map((update, i) => (
                <li key={i} className="flex flex-col gap-1">
                  <p className="flex flex-wrap items-baseline gap-x-2 text-small text-muted">
                    <span className="font-medium text-ink">
                      {labels?.incident?.[update.status] ?? INCIDENT[update.status]}
                    </span>
                    {time(update.time)}
                  </p>
                  <div className="text-body text-ink">{update.text}</div>
                </li>
              ))}
            </ol>
          ) : null}
        </article>
      ))}
    </div>
  )

  return (
    <div data-slot="status-board" data-status={worst} className={cn('flex flex-col gap-12', className)}>
      <div className={cn('flex items-start gap-3 rounded-box border p-5', BOX[worst])}>
        <ToneIcon tone={TONE[worst]} className="mt-1 size-6" />
        <div className="flex min-w-0 flex-col gap-1">
          <p className="text-h3 text-ink">{summary ?? labels?.summary?.[worst] ?? SUMMARY[worst]}</p>
          {updated ? (
            <p className="text-small text-muted">
              {(() => {
                const [before, after] = (labels?.updated ?? 'Updated {time}').split('{time}')
                return (
                  <>
                    {before}
                    {after === undefined ? null : time(updated)}
                    {after}
                  </>
                )
              })()}
            </p>
          ) : null}
        </div>
      </div>

      {open.length ? (
        <section className="flex flex-col gap-5">
          <Heading level={titleLevel} size="h3">
            {labels?.current ?? 'Current incidents'}
          </Heading>
          {incidentList(open)}
        </section>
      ) : null}

      <section className="flex flex-col gap-5">
        <Heading level={titleLevel} size="h3">
          {labels?.systems ?? 'Systems'}
        </Heading>
        {sets.map((set) => (
          <div key={set.id} data-slot="status-group" className="flex flex-col gap-2">
            {set.title ? <SubTag className="text-small font-medium text-muted">{set.title}</SubTag> : null}
            <ul className="flex flex-col divide-y divide-line border-y border-line">
              {set.items.map((system) => (
                <li
                  key={system.id}
                  data-slot="status-system"
                  data-status={system.status}
                  className="flex flex-wrap items-start justify-between gap-x-6 gap-y-1 py-4"
                >
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-body font-medium text-ink">{system.name}</span>
                    {system.note ? <span className="text-small text-muted">{system.note}</span> : null}
                    {system.uptime ? <span className="text-small text-muted">{system.uptime}</span> : null}
                  </div>
                  <Word tone={TONE[system.status]}>
                    {labels?.status?.[system.status] ?? STATUS[system.status]}
                  </Word>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {past.length || pastHref ? (
        <section className="flex flex-col gap-5">
          <Heading level={titleLevel} size="h3">
            {labels?.past ?? 'Past incidents'}
          </Heading>
          {past.length ? incidentList(past) : null}
          {pastHref ? (
            <a
              href={safeHref(pastHref)}
              className={cn(
                'inline-flex min-h-11 items-center self-start text-body font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink',
                focusRing,
              )}
            >
              {labels?.history ?? 'All past incidents'}
            </a>
          ) : null}
        </section>
      ) : null}
    </div>
  )
}
