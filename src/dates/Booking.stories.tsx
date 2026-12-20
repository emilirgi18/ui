import type { Meta, StoryObj } from '@storybook/react-vite'
import { Mark } from '../foundations/Mark.js'
import { NumberField } from '../forms/NumberField.js'
import { EventHeader } from '../site/EventHeader.js'
import { EventList, type EventItem } from '../site/EventList.js'
import { Schedule, type ScheduleSession, type ScheduleTrack } from '../site/Schedule.js'
import { Section } from '../site/Section.js'
import { SectionHead } from '../site/SectionHead.js'
import { SiteHeader } from '../site/SiteHeader.js'
import { Booking, type BookingDay } from './Booking.js'
import { EventCalendar } from './EventCalendar.js'

const meta = {
  title: 'Site/Booking and events',
  component: Booking,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof Booking>
export default meta
type Story = StoryObj<typeof meta>

// every story's today, so the stories look the same on any day
const today = '2027-03-10'
const stay = () => {}
const scene = (id: string) => ({ src: `demo/scene-${id}.svg`, alt: '', width: 1600, height: 1200 })

const header = (
  <SiteHeader
    brand={{ name: 'Savi Studio', mark: <Mark>S</Mark>, href: '#top' }}
    items={[
      { label: 'Classes', href: '#classes', current: true },
      { label: 'Shop', href: '#shop' },
      { label: 'Visit', href: '#visit' },
    ]}
    action={{ label: 'Book a class', href: '#book' }}
  />
)

const availability: BookingDay[] = [
  { date: '2027-03-11', slots: ['10:00', '11:30', { time: '14:00', taken: true }, '17:30', '19:00'] },
  {
    date: '2027-03-12',
    slots: [
      { time: '10:00', taken: true },
      { time: '11:30', taken: true },
    ],
  },
  { date: '2027-03-13', slots: ['10:00', '11:30'] },
  { date: '2027-03-16', slots: ['17:30', '19:00'] },
  { date: '2027-03-18', slots: ['10:00', { time: '11:30', taken: true }, '14:00'] },
  { date: '2027-03-20', slots: ['10:00', '11:30', '14:00'] },
  { date: '2027-03-23', slots: ['17:30', '19:00'] },
  { date: '2027-03-25', slots: ['10:00', '14:00'] },
]

const base = {
  availability,
  timeZone: 'Europe/Tallinn',
  today,
  action: stay,
}

/** A class to book: the calendar of free days, the day's times, the visitor's details and Book. */
export const BookAClass: Story = {
  args: base,
  render: (args) => (
    <Section>
      <SectionHead
        id="book"
        title="Book a wheel class"
        intro="Two hours at the wheel with clay, glazes and firing included. Pick a day and a time."
      />
      <Booking {...args} honeypot="website" note="We confirm by email within a day.">
        <NumberField label="People" name="people" defaultValue={2} minValue={1} maxValue={6} />
      </Booking>
    </Section>
  ),
}

/** As the site shows it again after a failed send: the answer, errors under their fields, the day and values kept. */
export const AfterAFailedSend: Story = {
  args: {
    ...base,
    message: 'That time was just taken. Please choose another.',
    tone: 'danger',
    errors: { time: 'Taken a moment ago', email: 'Check the address: it needs an @ and a domain' },
    defaultValues: { date: '2027-03-13', name: 'Kadri Lepp', email: 'kadri@' },
  },
  parameters: { layout: 'padded', sideBySide: true },
}

const events: EventItem[] = [
  {
    id: 'wheel',
    title: 'Wheel class for beginners',
    href: '#wheel',
    start: '2027-03-12T10:00',
    end: '2027-03-12T12:00',
    place: 'Kalamaja, Tallinn',
    status: 'Two places left',
    price: '€45',
  },
  {
    id: 'glaze',
    title: 'Glaze night',
    href: '#glaze',
    start: '2027-03-12T18:00',
    end: '2027-03-12T21:00',
    place: 'Kalamaja, Tallinn',
    price: '€30',
  },
  { id: 'open', title: 'Open studio', start: '2027-03-14T11:00', end: '2027-03-14T16:00', price: 'Free' },
  {
    id: 'fair',
    title: 'Spring ceramics fair',
    href: '#fair',
    start: '2027-03-20',
    end: '2027-03-22',
    place: 'Telliskivi, Tallinn',
  },
  { id: 'kiln', title: 'Kiln talk', start: '2027-04-03T17:00', end: '2027-04-03T18:30' },
]

/** A month of events: a dot on each day with events; the picked day's events under the grid. */
export const EventMonth: Story = {
  args: base,
  render: () => (
    <Section>
      <SectionHead id="calendar" title="What’s on at the studio" />
      <EventCalendar events={events} timeZone="Europe/Tallinn" today={today} empty="Nothing this month" />
    </Section>
  ),
}

const tracks: ScheduleTrack[] = [
  { id: 'hall', name: 'Main hall' },
  { id: 'studio', name: 'Studio' },
  { id: 'yard', name: 'Courtyard' },
]

const sessions: ScheduleSession[] = [
  {
    id: 'doors',
    title: 'Doors and coffee',
    start: '2027-04-17T09:00',
    end: '2027-04-17T09:30',
    track: 'all',
  },
  {
    id: 'wood',
    title: 'Wood firing in a city',
    start: '2027-04-17T09:30',
    end: '2027-04-17T10:30',
    track: 'hall',
    speakers: 'Kadri Lepp',
    href: '#wood',
  },
  {
    id: 'throw',
    title: 'Throwing large: a live demo',
    start: '2027-04-17T09:30',
    end: '2027-04-17T11:00',
    track: 'studio',
    speakers: 'Juhan Mets',
  },
  {
    id: 'raku',
    title: 'Raku in the yard',
    start: '2027-04-17T10:00',
    end: '2027-04-17T12:00',
    track: 'yard',
    speakers: 'Anu Saar and Priit Kivi',
  },
  {
    id: 'glazes',
    title: 'Glazes from local ash',
    start: '2027-04-17T10:45',
    end: '2027-04-17T11:45',
    track: 'hall',
    speakers: 'Mari Tamm',
  },
  {
    id: 'lunch',
    title: 'Lunch',
    start: '2027-04-17T12:00',
    end: '2027-04-17T13:00',
    track: 'all',
    room: 'Courtyard',
  },
  {
    id: 'shop',
    title: 'Pricing your work',
    start: '2027-04-17T13:00',
    end: '2027-04-17T14:00',
    track: 'hall',
    speakers: 'Liis Kask',
  },
  {
    id: 'kids',
    title: 'Clay for children',
    start: '2027-04-17T13:00',
    end: '2027-04-17T14:30',
    track: 'studio',
  },
  {
    id: 'walk',
    title: 'Studio walk in Kalamaja',
    start: '2027-04-18T10:00',
    end: '2027-04-18T12:00',
    track: 'yard',
    room: 'Meet at the gate',
  },
  { id: 'swap', title: 'Tool swap', start: '2027-04-18T12:00', end: '2027-04-18T13:00', track: 'hall' },
]

/** A two-day programme: tracks side by side from 1024px, one list below that. */
export const Programme: Story = {
  args: base,
  render: () => (
    <Section>
      <SectionHead
        id="programme"
        title="Programme"
        intro="Two days of talks, demos and firing in Kalamaja."
      />
      <Schedule sessions={sessions} tracks={tracks} timeZone="Europe/Tallinn" />
    </Section>
  ),
}

/** The same programme without tracks: one list by start time at every width. */
export const ProgrammeAsList: Story = {
  args: base,
  render: () => (
    <Section>
      <SectionHead id="programme-list" title="Programme" />
      <Schedule sessions={sessions} timeZone="Europe/Tallinn" />
    </Section>
  ),
}

/** One event's first screen: the date on the venue's clock, the place, the ticket and Add to calendar. */
export const EventPage: Story = {
  args: base,
  render: () => (
    <>
      {header}
      <main id="main">
        <EventHeader
          title="Spring ceramics fair"
          lead="Forty makers, a wood-fired kiln in the yard and a children's table, in the old tram depot."
          start="2027-03-20T10:00"
          end="2027-03-20T17:00"
          timeZone="Europe/Tallinn"
          place="Telliskivi, Tallinn"
          status="Free entry"
          action={{ label: 'Get a free ticket', href: '#tickets' }}
          calendar={{ url: 'https://savi.example/fair' }}
          photo={{ ...scene('dawn'), alt: 'Stalls of pots under a glass roof', priority: true }}
        />
      </main>
    </>
  ),
}

/** The event header without a cover: as tall as its words. */
export const EventPageNoCover: Story = {
  args: base,
  render: () => (
    <>
      {header}
      <main id="main">
        <EventHeader
          title="Glaze night"
          start="2027-03-12T18:00"
          end="2027-03-12T21:00"
          timeZone="Europe/Tallinn"
          place="Kalamaja, Tallinn"
          status="Eight places left"
          action={{ label: 'Book a place', href: '#book' }}
        />
      </main>
    </>
  ),
}

const classes: EventItem[] = [
  {
    id: 'course',
    title: 'Six weeks at the wheel',
    href: '#course',
    start: '2027-03-02T18:00',
    when: 'Tuesdays from 2 March, 6 weeks, 18:00–20:30',
    place: 'Kalamaja, Tallinn',
    status: 'Three places left',
    price: '€260',
    action: { label: 'Book a place', href: '#book-course' },
  },
  {
    id: 'hand',
    title: 'Hand building on Saturdays',
    href: '#hand',
    start: '2027-03-06T10:00',
    when: 'Saturdays from 6 March, 4 weeks, 10:00–13:00',
    place: 'Kalamaja, Tallinn',
    price: '€180',
    action: { label: 'Book a place', href: '#book-hand' },
  },
]

/** A class list: EventList with your own words for when, and a price beside the status. */
export const ClassList: Story = {
  args: base,
  render: () => (
    <Section>
      <SectionHead id="classes" title="Courses this spring" />
      <EventList events={classes} timeZone="Europe/Tallinn" />
    </Section>
  ),
}
