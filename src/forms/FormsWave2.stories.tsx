import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { useAsyncList } from 'react-aria-components'
import { ComboBox, ComboBoxItem, ComboBoxSection } from './ComboBox.js'
import { NumberField } from './NumberField.js'
import { SegmentedControl } from './SegmentedControl.js'
import { RangeSlider, Slider } from './Slider.js'

const meta = {
  title: 'Forms/ComboBox, NumberField, Slider, SegmentedControl',
  component: ComboBox,
} satisfies Meta<typeof ComboBox>
export default meta
type Story = StoryObj<typeof meta>

const towns = [
  { id: 'tln', name: 'Tallinn' },
  { id: 'trt', name: 'Tartu' },
  { id: 'prn', name: 'Pärnu' },
  { id: 'nrv', name: 'Narva' },
  { id: 'vil', name: 'Viljandi' },
  { id: 'krd', name: 'Kärdla' },
]

function AsyncTowns() {
  const list = useAsyncList<{ id: string; name: string }>({
    async load({ filterText, signal }) {
      await new Promise((resolve) => setTimeout(resolve, 400))
      signal.throwIfAborted()
      const text = (filterText ?? '').toLocaleLowerCase()
      return { items: towns.filter((t) => t.name.toLocaleLowerCase().includes(text)) }
    },
  })
  return (
    <ComboBox
      label="Town (loaded as you type)"
      items={list.items}
      inputValue={list.filterText}
      onInputChange={list.setFilterText}
      defaultFilter={() => true}
    >
      {(t) => <ComboBoxItem id={t.id}>{t.name}</ComboBoxItem>}
    </ComboBox>
  )
}

export const ComboBoxes: Story = {
  name: 'ComboBox',
  args: { children: null },
  render: () => (
    <div className="grid max-w-md gap-6">
      <ComboBox label="Town" items={towns} description="Where the order goes" placeholder="Start typing">
        {(t) => <ComboBoxItem id={t.id}>{t.name}</ComboBoxItem>}
      </ComboBox>
      <ComboBox label="Courier">
        <ComboBoxSection title="Same day">
          <ComboBoxItem id="bolt">Bolt</ComboBoxItem>
          <ComboBoxItem id="wolt">Wolt</ComboBoxItem>
        </ComboBoxSection>
        <ComboBoxSection title="Next day">
          <ComboBoxItem id="omniva">Omniva</ComboBoxItem>
          <ComboBoxItem id="dpd">DPD</ComboBoxItem>
        </ComboBoxSection>
      </ComboBox>
      <ComboBox label="Tag" allowsCustomValue items={towns} description="Pick one, or type a new one">
        {(t) => <ComboBoxItem id={t.id}>{t.name}</ComboBoxItem>}
      </ComboBox>
      <AsyncTowns />
      <ComboBox label="Region" isInvalid errorMessage="Pick a town from the list" items={towns}>
        {(t) => <ComboBoxItem id={t.id}>{t.name}</ComboBoxItem>}
      </ComboBox>
    </div>
  ),
}

export const Numbers: Story = {
  name: 'NumberField',
  args: { children: null },
  render: () => (
    <div className="grid max-w-xs gap-6">
      <NumberField label="Seats" defaultValue={2} minValue={1} maxValue={12} />
      <NumberField
        label="Price"
        defaultValue={12.5}
        step={0.5}
        formatOptions={{ style: 'currency', currency: 'EUR' }}
      />
      <NumberField label="Discount" defaultValue={0.1} step={0.05} formatOptions={{ style: 'percent' }} />
      <NumberField
        label="Weight"
        defaultValue={2.4}
        step={0.1}
        formatOptions={{ style: 'unit', unit: 'kilogram' }}
        description="Up to 30 kg a parcel"
        maxValue={30}
      />
      <NumberField label="Rooms" isDisabled defaultValue={3} />
    </div>
  ),
}

function Sliders() {
  const [range, setRange] = useState<[number, number]>([50, 200])
  return (
    <div className="grid max-w-md gap-8">
      <Slider label="Volume" defaultValue={40} />
      <Slider
        label="Tip"
        defaultValue={0.1}
        minValue={0}
        maxValue={0.25}
        step={0.05}
        formatOptions={{ style: 'percent' }}
      />
      <RangeSlider
        label="Price"
        minValue={0}
        maxValue={500}
        step={10}
        value={range}
        onChange={setRange}
        formatOptions={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
      />
      <Slider label="Brightness" defaultValue={70} isDisabled />
    </div>
  )
}

export const SliderStory: Story = {
  name: 'Slider, RangeSlider',
  args: { children: null },
  render: () => <Sliders />,
}

const Glyph = ({ d }: { d: string }) => (
  <svg
    viewBox="0 0 16 16"
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
  >
    <path d={d} />
  </svg>
)

function Segments() {
  const [period, setPeriod] = useState<string | number>('yearly')
  return (
    <div className="grid max-w-md gap-6">
      <SegmentedControl
        aria-label="View"
        items={[
          { id: 'list', label: 'List', icon: <Glyph d="M3 4h10M3 8h10M3 12h10" /> },
          { id: 'board', label: 'Board', icon: <Glyph d="M3 3h4v10H3zM9 3h4v6H9z" /> },
          { id: 'calendar', label: 'Calendar', isDisabled: true },
        ]}
      />
      <SegmentedControl
        aria-label="Billing period"
        size="sm"
        selectedKey={period}
        onSelectionChange={setPeriod}
        items={[
          { id: 'monthly', label: 'Monthly' },
          { id: 'yearly', label: 'Yearly' },
        ]}
      />
      <SegmentedControl
        aria-label="Range"
        stretch
        defaultSelectedKey="30d"
        items={[
          { id: '7d', label: '7 days' },
          { id: '30d', label: '30 days' },
          { id: '90d', label: '90 days' },
        ]}
      />
    </div>
  )
}

export const Segmented: Story = {
  name: 'SegmentedControl',
  args: { children: null },
  render: () => <Segments />,
}
