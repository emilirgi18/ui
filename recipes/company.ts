/*
  The facts every recipe shares: one invented software company, Fernlow, so the pages read as one
  site. Copy this file with a recipe, or pass your own data to the page's props.

  Everything below "Sample proof" is invented for the demo: quotes, figures, press mentions and
  customer studios. Replace it with your own before you ship a page, never publish it as it is.
*/

export const company = {
  name: 'Fernlow',
  /** What it does, in the words the pages use. */
  line: 'Invoices and bookings for small studios',
  founded: 2019,
  team: 14,
  /** Districts only: no street numbers or postcodes on a public page. */
  offices: [
    { id: 'lindmere', town: 'Lindmere', district: 'Old Quay', note: 'Where we started' },
    { id: 'varsby', town: 'Varsby', district: 'Mill Row', note: 'Support and finance' },
  ],
  email: {
    hello: 'hello@fernlow.example',
    press: 'press@fernlow.example',
    jobs: 'jobs@fernlow.example',
    security: 'security@fernlow.example',
    access: 'access@fernlow.example',
  },
  status: 'https://status.fernlow.example',
  copyright: '© 2026 Fernlow',
} as const

/**
 * Where the site's pages live: '' when they sit at your domain's root, as here, or a folder
 * (`'/company'`) when they sit under one. Every address the recipes write is built from it.
 */
export const base = ''

/** A page's address on this site, from its path (`'/press'`). */
export const sitePath = (path: string) => `${base}${path}`

/** The site's pages, as the header, footer, breadcrumbs and sitemap link them. */
export const pages = {
  home: { label: 'Home', href: base || '/' },
  pricing: { label: 'Pricing', href: sitePath('/pricing') },
  calculator: { label: 'Pricing calculator', href: sitePath('/pricing/calculator') },
  integrations: { label: 'Integrations', href: sitePath('/integrations') },
  trust: { label: 'Trust and data', href: sitePath('/trust') },
  classes: { label: 'Fernlow Classes', href: sitePath('/classes') },
  services: { label: 'Setup help', href: sitePath('/services') },
  about: { label: 'About', href: sitePath('/about') },
  press: { label: 'Press', href: sitePath('/press') },
  jobs: { label: 'Jobs', href: sitePath('/jobs') },
  customers: { label: 'Customers', href: sitePath('/customers') },
  journal: { label: 'Journal', href: sitePath('/journal') },
  search: { label: 'Search', href: sitePath('/search') },
  accessibility: { label: 'Accessibility', href: sitePath('/accessibility') },
  sitemap: { label: 'Sitemap', href: sitePath('/sitemap') },
  start: { label: 'Start a free month', href: sitePath('/start') },
} as const

export type PageKey = keyof typeof pages

/**
 * Plans and the price rule. A plan covers up to `people` and `bookings` a month; more bookings cost
 * `extra.per100` for each 100 started. A year costs ten months.
 */
export const plans = [
  { id: 'solo', name: 'Solo', monthly: 9, people: 1, bookings: 100, for: 'One person, one room' },
  { id: 'studio', name: 'Studio', monthly: 24, people: 5, bookings: 600, for: 'A small team' },
  { id: 'workshop', name: 'Workshop', monthly: 48, people: 15, bookings: 2000, for: 'Several rooms' },
] as const

export const extra = { per100: 2 } as const

export type Plan = (typeof plans)[number]

export type Quote = { plan: Plan; extraBookings: number; extraCost: number; total: number }

/** The cheapest plan for a team and a month's bookings, with what comes on top. */
export function quote(people: number, bookings: number, period: 'monthly' | 'yearly'): Quote {
  const months = period === 'yearly' ? 10 : 1
  const fits = plans.filter((plan) => plan.people >= people)
  const options = (fits.length ? fits : plans.slice(-1)).map((plan) => {
    const extraBookings = Math.max(0, bookings - plan.bookings)
    const extraCost = Math.ceil(extraBookings / 100) * extra.per100 * months
    return { plan, extraBookings, extraCost, total: plan.monthly * months + extraCost }
  })
  return options.reduce((best, option) => (option.total < best.total ? option : best))
}

/** One way to write money across the site: whole euros, grouped. */
export const euros = (value: number) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(
    value,
  )

export const count = (value: number) => new Intl.NumberFormat('en-GB').format(value)

/** The people on the about page and the bylines. */
export const people = [
  { id: 'ines', name: 'Ines Varga', role: 'Founder, product', bio: 'Ran a ceramics studio for six years.' },
  { id: 'tomas', name: 'Tomas Lind', role: 'Engineering', bio: 'Builds the booking pages.' },
  { id: 'mira', name: 'Mira Okafor', role: 'Support', bio: 'Answers every first email herself.' },
  { id: 'jonah', name: 'Jonah Pell', role: 'Design', bio: 'Draws the invoices people print.' },
] as const

/* ---------------------------------------------------------------------------------------------
   Sample proof: invented for the demo. Replace with your own; never ship it as it is.
   --------------------------------------------------------------------------------------------- */

export const sample = {
  figures: [
    { id: 'studios', value: '1,800', label: 'studios send their invoices with Fernlow' },
    { id: 'paid', value: '9 days', label: 'from invoice to paid, on average' },
    { id: 'reminders', value: '62%', label: 'of late invoices paid after the first reminder' },
  ],
  quotes: [
    {
      id: 'clayhouse',
      text: 'I used to spend Sunday evenings on invoices. Now the class books, the invoice goes, and I find out it was paid.',
      name: 'Agnes Holm',
      role: 'Potter, Clayhouse Lindmere',
    },
    {
      id: 'north-room',
      text: 'Students pick a slot from the link in my bio. Nobody texts me at eleven at night to ask what is free.',
      name: 'Ravi Sund',
      role: 'Yoga teacher, North Room',
    },
    {
      id: 'varsby-tutors',
      text: 'Parents get one invoice a month for every lesson, with the dates on it. The questions stopped.',
      name: 'Lena Brook',
      role: 'Director, Varsby Tutors',
    },
    {
      id: 'kiln-and-co',
      text: 'The reminder goes out on day seven and day fourteen. I have not written a chasing email since spring.',
      name: 'Oskar Feld',
      role: 'Owner, Kiln and Co',
    },
    {
      id: 'loom-room',
      text: 'We moved four years of clients over in an afternoon, with their notes.',
      name: 'Maren Tall',
      role: 'Weaver, The Loom Room',
    },
    {
      id: 'harbour-pilates',
      text: 'A class of twelve, a waiting list, and the thirteenth person gets the place when someone cancels.',
      name: 'Jo Arden',
      role: 'Instructor, Harbour Pilates',
    },
    {
      id: 'print-shed',
      text: 'My accountant gets one file at the end of the quarter. She stopped asking for the shoebox.',
      name: 'Pim Vos',
      role: 'Printmaker, The Print Shed',
    },
    {
      id: 'quay-music',
      text: 'Lessons, rooms and teachers on one calendar. I can see who is where without asking.',
      name: 'Sara Linde',
      role: 'Manager, Quay Music School',
    },
    {
      id: 'glass-yard',
      text: 'Deposits come in when people book, so no-shows cost them, not me.',
      name: 'Eli Marsh',
      role: 'Glassblower, Glass Yard',
    },
  ],
  press: [
    { name: 'Lindmere Courier' },
    { name: 'Small Trade Weekly' },
    { name: 'The Studio Ledger' },
    { name: 'Varsby Business Post' },
  ],
} as const
