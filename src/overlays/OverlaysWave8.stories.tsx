import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Avatar } from '../data/Avatar.js'
import { Button } from '../foundations/Button.js'
import { TextLink } from '../foundations/TextLink.js'
import { Checkbox } from '../forms/Checkbox.js'
import { HoverCard, HoverCardTrigger } from './HoverCard.js'
import { Sheet, SheetTrigger } from './Sheet.js'

const meta = { title: 'Overlays/HoverCard and Sheet', component: Sheet } satisfies Meta<typeof Sheet>
export default meta
type Story = StoryObj<typeof meta>

export const HoverCards: Story = {
  name: 'HoverCard',
  args: { title: '', children: null },
  render: () => (
    <p className="max-w-prose text-body text-ink">
      The Tartu order was packed by{' '}
      <HoverCardTrigger>
        <TextLink href="#people/liis">Liis Tamm</TextLink>
        <HoverCard aria-label="Liis Tamm">
          <div className="flex items-center gap-3">
            <Avatar name="Liis Tamm" />
            <div>
              <p className="font-medium">Liis Tamm</p>
              <p className="text-small text-muted">Packing, Tartu</p>
            </div>
          </div>
          <p className="mt-3 text-small text-muted">Packs the studio’s orders on weekdays.</p>
          <div className="mt-3">
            <TextLink href="#people/liis/orders">Her orders</TextLink>
          </div>
        </HoverCard>
      </HoverCardTrigger>{' '}
      and posted by{' '}
      <HoverCardTrigger>
        <TextLink href="#people/mart">Mart Kask</TextLink>
        <HoverCard>
          <p className="font-medium">Mart Kask</p>
          <p className="text-small text-muted">Post and parcels, Pärnu</p>
        </HoverCard>
      </HoverCardTrigger>
      .
    </p>
  ),
}

function Filters() {
  const [towns, setTowns] = useState(['Tartu'])
  const toggle = (town: string) =>
    setTowns((list) => (list.includes(town) ? list.filter((t) => t !== town) : [...list, town]))
  return (
    <SheetTrigger>
      <Button variant="secondary">Filters</Button>
      <Sheet
        title="Filter orders"
        snapPoints={['50%', '100%']}
        footer={({ close }) => <Button onPress={close}>Show orders</Button>}
      >
        <div className="grid gap-3">
          {['Tartu', 'Tallinn', 'Pärnu', 'Narva', 'Viljandi', 'Rakvere'].map((town) => (
            <Checkbox key={town} isSelected={towns.includes(town)} onChange={() => toggle(town)}>
              {town}
            </Checkbox>
          ))}
        </div>
      </Sheet>
    </SheetTrigger>
  )
}

export const Sheets: Story = {
  name: 'Sheet',
  args: { title: '', children: null },
  render: () => (
    <div className="flex flex-wrap gap-3">
      <Filters />
      <SheetTrigger>
        <Button variant="secondary">Order details</Button>
        <Sheet title="Order o1023" position="end">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-body">
            <dt className="text-muted">Customer</dt>
            <dd>Liis Tamm</dd>
            <dt className="text-muted">Town</dt>
            <dd>Tartu</dd>
            <dt className="text-muted">Total</dt>
            <dd>€61.00</dd>
          </dl>
        </Sheet>
      </SheetTrigger>
      <SheetTrigger>
        <Button variant="secondary">Notice</Button>
        <Sheet title="Kiln firing tonight" position="top">
          <p>The studio is closed to visitors from 18:00.</p>
        </Sheet>
      </SheetTrigger>
    </div>
  ),
}
