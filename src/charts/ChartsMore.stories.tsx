import type { Meta, StoryObj } from '@storybook/react-vite'
import { AreaChart } from './AreaChart.js'
import { BulletChart } from './BulletChart.js'
import { Chart } from './Chart.js'
import { DumbbellChart } from './DumbbellChart.js'
import { Band } from './layers/Band.js'
import { Bars } from './layers/Bars.js'
import { Line } from './layers/Line.js'
import { ReferenceLine } from './layers/ReferenceLine.js'
import { LineChart } from './LineChart.js'
import { SegmentedBar } from './SegmentedBar.js'

const meta = { title: 'Charts/Areas, bands and figures', component: Chart } satisfies Meta<typeof Chart>
export default meta
type Story = StoryObj<typeof meta>

// invented figures
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const traffic = months.map((month, i) => ({
  month,
  search: 320 + Math.round(60 * Math.sin(i / 2)) + i * 10,
  social: 140 + (i > 4 && i < 9 ? 80 : 0),
  direct: 90 + i * 6,
}))
const channels = [
  { key: 'search', y: 'search', label: 'Search' },
  { key: 'social', y: 'social', label: 'Social' },
  { key: 'direct', y: 'direct', label: 'Direct' },
] as const

const day = 864e5
const start = Date.UTC(2027, 0, 4)
const temps = Array.from({ length: 28 }, (_, i) => {
  const mean = -4 + 6 * Math.sin(i / 5)
  return {
    day: new Date(start + i * day).toISOString().slice(0, 10),
    mean: Math.round(mean * 10) / 10,
    low: Math.round((mean - 3 - (i % 3)) * 10) / 10,
    high: Math.round((mean + 3 + (i % 4)) * 10) / 10,
  }
})

const spend = [
  { channel: 'Search', eur: 4200 },
  { channel: 'Social', eur: 2600 },
  { channel: 'Email', eur: 1300 },
  { channel: 'Radio', eur: 900 },
  { channel: 'Events', eur: 500 },
  { channel: 'Outdoor', eur: 300 },
  { channel: 'Podcasts', eur: 200 },
]
const euro = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const

export const Areas: Story = {
  args: { title: '', data: [] },
  render: () => <AreaChart title="Visits by source" data={traffic} x="month" y={[...channels]} />,
}

export const StackedAreas: Story = {
  args: { title: '', data: [] },
  render: () => (
    <AreaChart
      title="Visits by source"
      data={traffic}
      x="month"
      y={[...channels]}
      stack="stacked"
      curve="smooth"
    />
  ),
}

export const PercentAreas: Story = {
  name: '100% areas',
  args: { title: '', data: [] },
  render: () => (
    <AreaChart title="Share of visits" data={traffic} x="month" y={[...channels]} stack="percent" />
  ),
}

export const Step: Story = {
  args: { title: '', data: [] },
  render: () => (
    <LineChart
      title="Price of a coffee"
      data={months.map((month, i) => ({ month, price: i < 4 ? 3.2 : i < 9 ? 3.5 : 3.8 }))}
      x="month"
      y="price"
      curve="step"
      format={{ style: 'currency', currency: 'EUR' }}
    />
  ),
}

export const RangeBand: Story = {
  name: 'A range around a line',
  args: { title: '', data: [] },
  render: () => (
    <LineChart
      title="Temperature in Tartu, January 2027"
      description="Daily mean, with the day's low and high"
      data={temps}
      x="day"
      y={[{ key: 'mean', y: 'mean', label: 'Mean' }]}
      band={{ low: 'low', high: 'high', label: 'Low to high' }}
      format={{ style: 'unit', unit: 'celsius', maximumFractionDigits: 1 }}
      timeZone="Europe/Tallinn"
    />
  ),
}

export const TargetsAndPeriods: Story = {
  name: 'A target, a target range and a period',
  args: { title: '', data: [] },
  render: () => (
    <Chart title="Orders per month" data={traffic} x="month">
      <Band from="Jun" to="Aug" label="Summer sale" />
      <Band low={300} high={380} label="Usual" />
      <Bars y={[{ key: 'search', y: 'search', label: 'Orders' }]} />
      <ReferenceLine y={420} label="Target" />
    </Chart>
  ),
}

export const Combo: Story = {
  name: 'Bars with a line',
  args: { title: '', data: [] },
  render: () => (
    <Chart title="Orders and the target" data={traffic} x="month">
      <Bars y={[{ key: 'search', y: 'search', label: 'Orders' }]} />
      <Line
        y={[
          {
            key: 'goal',
            y: (r: (typeof traffic)[number]) => 300 + months.indexOf(r.month) * 12,
            label: 'Target',
          },
        ]}
        curve="step"
        ends={false}
      />
    </Chart>
  ),
}

export const Segmented: Story = {
  name: 'Segmented bars',
  args: { title: '', data: [] },
  render: () => (
    <div className="grid max-w-xl gap-8">
      <SegmentedBar
        label="Spend by channel"
        size="tall"
        data={spend}
        name="channel"
        value="eur"
        format={euro}
      />
      <div className="grid gap-3 text-small text-ink">
        {['Tartu', 'Pärnu', 'Viljandi'].map((town, i) => (
          <div key={town} className="grid grid-cols-[6rem_1fr] items-center gap-3">
            <span>{town}</span>
            <SegmentedBar
              label={`Spend in ${town}`}
              data={spend.map((s, j) => ({ ...s, eur: s.eur * (1 + ((i + j) % 3) * 0.4) }))}
              name="channel"
              value="eur"
              format={euro}
              colors={{ Search: 1, Social: 2, Email: 3, Radio: 4, Events: 5 }}
            />
          </div>
        ))}
      </div>
    </div>
  ),
}

export const Bullets: Story = {
  args: { title: '', data: [] },
  render: () => (
    <BulletChart
      title="This quarter against target"
      description="Thousand euros; grey ranges poor, fair and good"
      data={[
        { kpi: 'Revenue', value: 270, target: 250 },
        { kpi: 'Profit', value: 22, target: 27 },
        { kpi: 'New orders', value: 160, target: 180 },
      ]}
      x="kpi"
      value="value"
      target="target"
      ranges={[150, 225, 300]}
    />
  ),
}

export const Dumbbells: Story = {
  args: { title: '', data: [] },
  render: () => (
    <DumbbellChart
      title="Wait for an appointment, in days"
      data={[
        { clinic: 'Tartu', y2026: 24, y2027: 15 },
        { clinic: 'Pärnu', y2026: 18, y2027: 21 },
        { clinic: 'Viljandi', y2026: 30, y2027: 19 },
        { clinic: 'Kuressaare', y2026: 12, y2027: 11 },
      ]}
      x="clinic"
      from="y2026"
      to="y2027"
      fromLabel="2026"
      toLabel="2027"
    />
  ),
}
