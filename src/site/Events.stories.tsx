import type { Meta, StoryObj } from '@storybook/react-vite'
import { Mark } from '../foundations/Mark.js'
import { EventList, type EventItem } from './EventList.js'
import { OpenRoles, type OpenRolesTeam } from './OpenRoles.js'
import { SiteHeader } from './SiteHeader.js'

const meta = {
  title: 'Site/Events and jobs',
  component: EventList,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof EventList>
export default meta
type Story = StoryObj<typeof meta>

const events: EventItem[] = [
  {
    id: 'board-day',
    title: 'Make a board in a day',
    href: '#board-day',
    start: '2027-03-12T10:00',
    end: '2027-03-12T16:00',
    place: 'Telliskivi, Tallinn',
    status: 'Four places left',
    action: { label: 'Book a place', href: '#book-board-day' },
  },
  {
    id: 'market',
    title: 'Spring market stall',
    href: '#market',
    start: '2027-03-19',
    end: '2027-03-21',
    place: 'Raekoja plats, Tartu',
  },
  {
    id: 'oil-evening',
    title: 'Oiling and care: an evening at the workshop',
    href: '#oil-evening',
    // a moment, written in UTC: shown in the venue's zone
    start: '2027-03-25T16:00:00Z',
    end: '2027-03-25T18:00:00Z',
    place: 'Workshop, Tartu',
    status: 'Sold out',
  },
  {
    id: 'course',
    title: 'Five-day joinery course',
    href: '#course',
    start: '2027-03-29',
    end: '2027-04-02',
    place: 'Workshop, Tartu',
    status: 'Two places left',
    action: { label: 'Book the course', href: '#book-course' },
  },
]

const teams: OpenRolesTeam[] = [
  {
    id: 'workshop',
    name: 'Workshop',
    roles: [
      { id: 'woodworker', title: 'Woodworker', href: '#woodworker', place: 'Tartu', type: 'Full time' },
      { id: 'finisher', title: 'Finisher', href: '#finisher', place: 'Tartu', type: 'Part time' },
      { id: 'apprentice', title: 'Apprentice', href: '#apprentice', place: 'Tartu', type: 'Twelve months' },
    ],
  },
  {
    id: 'shop',
    name: 'Shop',
    roles: [{ id: 'shop-lead', title: 'Shop lead', href: '#shop-lead', place: 'Tallinn', type: 'Full time' }],
  },
  { id: 'office', name: 'Office', roles: [] },
]

const header = (
  <SiteHeader
    brand={{ name: 'Kask & Co', mark: <Mark>K</Mark>, href: '#top' }}
    items={[
      { label: 'Boards', href: '#boards' },
      { label: 'Classes', href: '#classes', current: true },
      { label: 'Jobs', href: '#jobs' },
    ]}
    action={{ label: 'Order a board', href: '#order' }}
  />
)

const pageTop = 'pt-[calc(var(--nav)+var(--announce,0px)+var(--hgap))] pb-24'

/** Classes and markets in Tallinn's time: a day with hours, days inside a month, days across months. */
export const Events: Story = {
  args: { events, timeZone: 'Europe/Tallinn' },
  render: (args) => (
    <>
      {header}
      <main id="main" className={pageTop}>
        <div className="wrap">
          <h1 className="text-h1 tracking-display-xl text-ink">Classes and markets</h1>
          <p className="mt-4 max-w-[52ch] text-lead text-pretty text-muted">
            Make a board with us, learn to care for one, or find our stall. Every class is in Tartu or
            Tallinn.
          </p>
          <EventList {...args} titleLevel={2} className="mt-12" />
        </div>
      </main>
    </>
  ),
}

/** No events: the list's empty line. */
export const NoEvents: Story = {
  args: {
    events: [],
    timeZone: 'Europe/Tallinn',
    empty: 'No classes this season. The next ones open in May.',
  },
  render: (args) => (
    <div className="wrap py-12">
      <EventList {...args} />
    </div>
  ),
}

/** A careers page: open roles by team, a team without roles left out. */
export const Jobs: Story = {
  args: { events, timeZone: 'Europe/Tallinn' },
  render: () => (
    <>
      {header}
      <main id="main" className={pageTop}>
        <div className="wrap">
          <h1 className="text-h1 tracking-display-xl text-ink">Work with us</h1>
          <p className="mt-4 max-w-[52ch] text-lead text-pretty text-muted">
            Eleven people make our boards in Tartu and sell them in Tallinn. We pay for every course you take.
          </p>
          <OpenRoles teams={teams} titleLevel={2} className="mt-12" />
        </div>
      </main>
    </>
  ),
}

/** No open roles at all: one line. */
export const NoRoles: Story = {
  args: { events, timeZone: 'Europe/Tallinn' },
  render: () => (
    <div className="wrap py-12">
      <OpenRoles teams={[{ id: 'office', name: 'Office', roles: [] }]} />
    </div>
  ),
}
