import type { Meta, StoryObj } from '@storybook/react-vite'
import { Changelog, type ChangelogEntry } from './Changelog.js'
import { StatusBoard, type StatusIncident, type StatusSystem } from './StatusBoard.js'

const meta = {
  title: 'Site/Updates',
  component: Changelog,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof Changelog>
export default meta
type Story = StoryObj<typeof meta>

const entries: ChangelogEntry[] = [
  {
    version: '2.3.0',
    date: '2027-03-12',
    title: 'Counting with a phone',
    body: <p>Count a shelf by scanning its label: every item on it is counted at once.</p>,
    changes: [
      { kind: 'added', text: 'Scan a shelf label to count everything on it.' },
      { kind: 'added', text: 'A count can be paused and finished on another phone.' },
      { kind: 'changed', text: 'Counts update every five minutes instead of every hour.' },
      { kind: 'fixed', text: 'Items with a slash in their name can be exported again.' },
    ],
  },
  {
    version: '2.2.1',
    date: '2027-02-20',
    changes: [
      { kind: 'security', text: 'Sessions end after 30 days without use.' },
      { kind: 'fixed', text: 'Times in late March no longer move by an hour.' },
    ],
  },
  {
    version: '2.2.0',
    date: '2027-02-03',
    title: 'Locations',
    changes: [
      { kind: 'added', text: 'Keep stock in more than one place and move it between them.' },
      { kind: 'removed', text: 'The old “Warehouse” page; its counts are now the first location.' },
    ],
  },
  { date: '2027-01-15', changes: [{ kind: 'changed', text: 'New prices for the Shop plan from February.' }] },
]

/** Release notes, newest first: each entry has an id to link to (`#v2.3.0`) and its changes by kind. */
export const ReleaseNotes: Story = {
  args: { entries },
  render: (args) => (
    <main id="main" className="wrap py-16">
      <h1 className="text-h1 tracking-display-xl text-ink">What’s new in Ladu</h1>
      <Changelog {...args} className="mt-12" />
    </main>
  ),
}

const systems: StatusSystem[] = [
  { id: 'web', name: 'Website', status: 'up', uptime: '99.99% over 90 days' },
  { id: 'app', name: 'Web app', status: 'up', uptime: '99.97% over 90 days', group: 'app' },
  { id: 'scan', name: 'Scanning', status: 'up', uptime: '99.95% over 90 days', group: 'app' },
  { id: 'sync', name: 'Sync between phones', status: 'up', group: 'app' },
  { id: 'export', name: 'Exports', status: 'up', group: 'data' },
  { id: 'api', name: 'API', status: 'up', group: 'data' },
]
const groups = [
  { id: 'app', title: 'The app' },
  { id: 'data', title: 'Data and API' },
]
const resolved: StatusIncident = {
  id: 'feb-export',
  title: 'Exports stuck in the queue',
  status: 'resolved',
  systems: ['Exports'],
  updates: [
    { time: '2027-02-28T10:40:00Z', status: 'resolved', text: 'All waiting exports are done.' },
    {
      time: '2027-02-28T09:55:00Z',
      status: 'identified',
      text: 'One large export blocked the rest. We moved it aside.',
    },
  ],
}
/** All systems working, grouped, with the app’s uptime text and one past incident. */
export const StatusWorking: Story = {
  args: { entries },
  render: () => (
    <main id="main" className="wrap py-16">
      <h1 className="text-h1 tracking-display-xl text-ink">Ladu status</h1>
      <StatusBoard
        className="mt-10"
        systems={systems}
        groups={groups}
        updated="2027-03-12T14:10:00Z"
        timeZone="Europe/Tallinn"
        incidents={[resolved]}
        pastHref="#history"
      />
    </main>
  ),
}

/** An open incident: the summary follows the worst status, the incident comes first, updates newest first. */
export const StatusIncidentOpen: Story = {
  args: { entries },
  render: () => (
    <main id="main" className="wrap py-16">
      <h1 className="text-h1 tracking-display-xl text-ink">Ladu status</h1>
      <StatusBoard
        className="mt-10"
        systems={systems.map((s) =>
          s.id === 'scan'
            ? { ...s, status: 'slow', note: 'Scans take up to a minute to show' }
            : s.id === 'sync'
              ? { ...s, status: 'down' }
              : s.id === 'api'
                ? { ...s, status: 'maintenance', note: 'Until 16:00' }
                : s,
        )}
        groups={groups}
        updated="2027-03-12T14:10:00Z"
        timeZone="Europe/Tallinn"
        incidents={[
          {
            id: 'sync',
            title: 'Phones not syncing counts',
            status: 'identified',
            systems: ['Scanning', 'Sync between phones'],
            updates: [
              {
                time: '2027-03-12T14:05:00Z',
                status: 'identified',
                text: 'A database update slowed the sync. We are rolling it back; counts on phones are kept and will sync after.',
              },
              {
                time: '2027-03-12T13:20:00Z',
                status: 'investigating',
                text: 'Counts made on phones are not reaching the web app.',
              },
            ],
          },
          resolved,
        ]}
        pastHref="#history"
      />
    </main>
  ),
}

/** The app’s own words in place of the summary, in another language, with maintenance only. */
export const StatusMaintenance: Story = {
  args: { entries },
  render: () => (
    <main id="main" className="wrap py-16">
      <h1 className="text-h1 tracking-display-xl text-ink">Ladu olek</h1>
      <StatusBoard
        className="mt-10"
        locale="et"
        timeZone="Europe/Tallinn"
        systems={[
          { id: 'web', name: 'Koduleht', status: 'up' },
          { id: 'api', name: 'API', status: 'maintenance', note: 'Kuni kella 16-ni' },
        ]}
        updated="2027-03-12T14:10:00Z"
        labels={{
          summary: { maintenance: 'Hooldustööd käivad' },
          status: { up: 'Töötab', maintenance: 'Hooldus' },
          systems: 'Süsteemid',
          updated: 'Uuendatud {time}',
        }}
      />
    </main>
  ),
}
