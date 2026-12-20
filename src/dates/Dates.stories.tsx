import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Calendar, RangeCalendar, type DateRange } from './Calendar.js'
import { DateField } from './DateField.js'
import { DatePicker, DateRangePicker } from './DatePicker.js'
import { TimeField } from './TimeField.js'
import { TimeSlots } from './TimeSlots.js'

/*
  Every story fixes today (10 March 2027) and its month, so what they show never depends on the
  day they are opened.
*/
const today = '2027-03-10'
const isSunday = (d: string) => new Date(`${d}T00:00:00Z`).getUTCDay() === 0

const meta = {
  title: 'Dates/Fields and calendars',
  component: Calendar,
} satisfies Meta<typeof Calendar>
export default meta
type Story = StoryObj<typeof meta>

export const Fields: Story = {
  name: 'DateField and TimeField',
  render: () => (
    <div className="grid max-w-md gap-6">
      <DateField label="Date of birth" name="born" description="As on your ID card" />
      <DateField label="Starts" defaultValue="2027-03-12" />
      <DateField label="Starts (en-US)" locale="en-US" defaultValue="2027-03-12" />
      <DateField label="Doors open" granularity="minute" defaultValue="2027-04-17T10:00" />
      <DateField
        label="Delivery"
        defaultValue="2027-03-01"
        minValue="2027-03-04"
        validationBehavior="aria"
        errorMessage="Choose 4 March or later"
      />
      <DateField label="Signed on" defaultValue="2026-11-30" isDisabled />
      <TimeField label="Opens at" defaultValue="09:30" />
      <TimeField label="Opens at (en-US)" locale="en-US" defaultValue="14:00" />
      <TimeField label="Lap time" granularity="second" defaultValue="00:01:30" />
    </div>
  ),
}

export const Pickers: Story = {
  name: 'DatePicker and DateRangePicker',
  render: () => (
    <div className="grid max-w-md gap-6">
      <DatePicker label="Delivery date" today={today} minValue="2027-03-11" unavailable={isSunday} />
      <DatePicker label="Date of birth" minValue="1900-01-01" maxValue={today} today={today} pickers />
      <DatePicker label="Doors open" granularity="minute" defaultValue="2027-04-17T10:00" />
      <DateRangePicker
        label="Your stay"
        today={today}
        defaultValue={{ start: '2027-06-10', end: '2027-06-13' }}
        visibleMonths={2}
      />
    </div>
  ),
}

export const BirthDate: Story = {
  name: 'DatePicker, date of birth (month and year menus)',
  render: () => (
    <div className="max-w-md">
      <DatePicker
        label="Date of birth"
        description="Pick the year from the menu, or type it"
        minValue="1900-01-01"
        maxValue={today}
        today={today}
        defaultValue="1990-04-02"
        pickers
        defaultOpen
      />
    </div>
  ),
}

export const PickerOpen: Story = {
  name: 'DatePicker, calendar open',
  render: () => (
    <div className="max-w-md">
      <DatePicker
        label="Delivery date"
        today={today}
        defaultValue="2027-03-12"
        unavailable={isSunday}
        defaultOpen
      />
    </div>
  ),
}

function ControlledCalendar() {
  const [day, setDay] = useState('2027-03-12')
  return (
    <div className="flex flex-col gap-2">
      <Calendar aria-label="Pick a day" value={day} onChange={setDay} today={today} unavailable={isSunday} />
      <p className="text-small text-muted">Chosen: {day}</p>
    </div>
  )
}

export const Calendars: Story = {
  name: 'Calendar',
  render: () => (
    <div className="flex flex-wrap items-start gap-10">
      <ControlledCalendar />
      <Calendar
        aria-label="Days off"
        selectionMode="multiple"
        defaultValue={['2027-03-02', '2027-03-09', '2027-03-16']}
        today={today}
      />
      <Calendar
        aria-label="Date of birth"
        defaultValue="1990-04-02"
        minValue="1900-01-01"
        maxValue={today}
        pickers
      />
      <Calendar aria-label="Pick a day (en-US)" locale="en-US" defaultMonth="2027-03" today={today} />
      <div dir="rtl" lang="he">
        <Calendar aria-label="בחירת יום" locale="he-IL" defaultMonth="2027-03" today={today} />
      </div>
    </div>
  ),
}

export const TwoMonths: Story = {
  name: 'Calendar, two months',
  render: () => <Calendar aria-label="Pick a day" defaultMonth="2027-03" today={today} visibleMonths={2} />,
}

function Stay() {
  const [range, setRange] = useState<DateRange>({ start: '2027-06-10', end: '2027-06-13' })
  return (
    <div className="flex flex-col gap-2">
      <RangeCalendar
        aria-label="Your stay"
        value={range}
        onChange={setRange}
        today={today}
        unavailable={['2027-06-18', '2027-06-19']}
      />
      <p className="text-small text-muted">
        {range.start} to {range.end}
      </p>
    </div>
  )
}

export const Ranges: Story = {
  name: 'RangeCalendar',
  render: () => (
    <div className="flex flex-wrap items-start gap-10">
      <Stay />
      <RangeCalendar
        aria-label="Your stay, two months"
        defaultValue={{ start: '2027-06-28', end: '2027-07-03' }}
        today={today}
        visibleMonths={2}
      />
    </div>
  ),
}

const day = [
  '09:00',
  '09:30',
  { time: '10:00', taken: true },
  { time: '10:30', note: '1 left' },
  '12:00',
  { time: '13:00', taken: true },
  '14:30',
  '17:00',
  '18:30',
]

export const Slots: Story = {
  name: 'TimeSlots',
  render: () => (
    <div className="grid max-w-xl gap-10">
      <TimeSlots
        label="Times on Friday 12 March"
        name="time"
        slots={day}
        defaultValue="09:30"
        timeZoneLabel="Times are Tallinn time"
      />
      <TimeSlots label="Times on Saturday 13 March (en-US)" slots={day} locale="en-US" groups={false} />
      <TimeSlots label="Times on Sunday 14 March" slots={[]} />
      <TimeSlots
        label="Times on Monday 15 March"
        slots={day.slice(0, 4)}
        isInvalid
        errorMessage="Choose a time"
      />
    </div>
  ),
}
