import type { Meta, StoryObj } from '@storybook/react-vite'
import { Locations, type LocationPlace } from './Locations.js'
import type { Week } from './opening-hours.js'
import { PriceList, type PriceListMark, type PriceListSection } from './PriceList.js'
import { Section } from './Section.js'
import { SectionHead } from './SectionHead.js'

const meta = {
  title: 'Site/Places',
  component: PriceList,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof PriceList>
export default meta
type Story = StoryObj<typeof meta>

const marks: PriceListMark[] = [
  { id: 'vg', short: 'VG', label: 'Vegan' },
  { id: 'gf', short: 'GF', label: 'Gluten-free' },
  { id: 'n', short: 'N', label: 'Contains nuts' },
]

const menu: PriceListSection[] = [
  {
    id: 'breakfast',
    title: 'Breakfast',
    note: 'Until 11:30',
    items: [
      {
        name: 'Porridge with lingonberries',
        description: 'Oats cooked in oat milk, lingonberries from Võrumaa, toasted seeds.',
        price: '€6.50',
        marks: ['vg', 'gf'],
      },
      {
        name: 'Rye toast with smoked trout',
        description: 'Our own rye, horseradish cream, dill, pickled cucumber.',
        price: '€9.00',
      },
      { name: 'Curd pancakes', description: 'Sour cream and rhubarb jam.', price: '€8.00' },
      { name: 'Granola and yoghurt', price: '€6.00', marks: ['n'] },
    ],
  },
  {
    id: 'lunch',
    title: 'Lunch',
    note: '12:00 to 15:00, soup changes daily',
    items: [
      {
        name: 'Soup of the day',
        description: 'With rye bread and butter.',
        price: '€7.50',
        note: 'Ask what is on',
      },
      {
        name: 'Beetroot, barley and goat cheese',
        description: 'Roast beetroot, pearl barley, walnuts, a sharp dressing.',
        price: '€12.00',
        marks: ['n'],
      },
      { name: 'Baltic herring, potatoes, dill', price: '€13.50', marks: ['gf'] },
    ],
  },
  {
    id: 'drinks',
    title: 'Drinks',
    items: [
      { name: 'Filter coffee', price: '€3.00', note: 'Refills free', marks: ['vg', 'gf'] },
      { name: 'Cappuccino', price: '€3.80', note: 'Oat milk at no extra cost' },
      { name: 'Birch sap, in spring', price: '€3.50', marks: ['vg', 'gf'] },
    ],
  },
]

/** PriceList for a café: each mark shows its letters and is read by its name; the key spells them out. */
export const CafeMenu: Story = {
  args: { sections: menu, marks },
  render: (args) => (
    <Section screens={2}>
      <SectionHead
        id="menu"
        title="The menu at Kohvik Talu, Pärnu"
        intro="Bread and cakes baked here every morning."
      />
      <PriceList {...args} />
    </Section>
  ),
}

const salon: PriceListSection[] = [
  {
    id: 'cuts',
    title: 'Cuts',
    items: [
      { name: 'Short cut', price: '€38.00', note: '45 min' },
      {
        name: 'Long cut',
        price: 'from €48.00',
        note: '60 min',
        description: 'Price set by length when you arrive.',
      },
      { name: 'Fringe trim', price: '€10.00', note: '15 min' },
      { name: 'Children under 12', price: '€22.00', note: '30 min' },
    ],
  },
  {
    id: 'colour',
    title: 'Colour',
    note: 'A strand test is free',
    items: [
      { name: 'Roots', price: '€55.00', note: '90 min' },
      { name: 'All-over colour', price: 'from €75.00', note: '2 h' },
      { name: 'Highlights', price: 'from €95.00', note: '2 h 30 min' },
    ],
  },
]

/** PriceList for a salon: no marks, so no key; durations as notes. */
export const SalonPrices: Story = {
  args: { sections: salon },
  render: (args) => (
    <Section>
      <SectionHead id="prices" title="Prices at Juuksur Lumi, Viljandi" />
      <PriceList {...args} />
    </Section>
  ),
}

const cafe: Week = {
  mon: [['08:00', '18:00']],
  tue: [['08:00', '18:00']],
  wed: [['08:00', '18:00']],
  thu: [['08:00', '18:00']],
  fri: [['08:00', '20:00']],
  sat: [['09:00', '20:00']],
  sun: [['10:00', '16:00']],
}
const late: Week = {
  mon: 'closed',
  tue: [['16:00', '23:00']],
  wed: [['16:00', '23:00']],
  thu: [['16:00', '23:00']],
  fri: [['16:00', '01:00']],
  sat: [['14:00', '01:00']],
  sun: [['14:00', '21:00']],
}
const scene = (id: string) => ({ src: `demo/scene-${id}.svg`, alt: '', width: 1600, height: 1200 })
const places: LocationPlace[] = [
  {
    id: 'parnu',
    name: 'Kohvik Talu Pärnu',
    street: 'Rüütli',
    district: 'Old Town, Pärnu',
    photo: scene('meadow'),
    href: '#parnu',
    mapUrl: '#map-parnu',
    week: cafe,
    timeZone: 'Europe/Tallinn',
  },
  {
    id: 'tartu',
    name: 'Kohvik Talu Tartu',
    street: 'Rüütli',
    district: 'Supilinn, Tartu',
    photo: scene('dawn'),
    href: '#tartu',
    mapUrl: '#map-tartu',
    week: cafe,
    timeZone: 'Europe/Tallinn',
  },
  {
    id: 'cellar',
    name: 'The Cellar Bar',
    street: 'Vana-Posti',
    district: 'Old Town, Tallinn',
    photo: scene('night'),
    mapUrl: '#map-cellar',
    week: late,
    timeZone: 'Europe/Tallinn',
  },
]

/**
 * Locations: today's hours and "Open now" in each place's own zone once the page runs (never in the
 * server's HTML), and directions to the app's own map link. No map is loaded.
 */
export const Branches: Story = {
  args: { sections: [] },
  render: () => (
    <Section>
      <SectionHead id="where" title="Three places to find us" />
      <Locations places={places} />
    </Section>
  ),
}
