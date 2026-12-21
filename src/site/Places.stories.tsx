import type { Meta, StoryObj } from '@storybook/react-vite'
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
