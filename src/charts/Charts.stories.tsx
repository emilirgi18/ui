import type { Meta, StoryObj } from '@storybook/react-vite'
import { BarChart } from './BarChart.js'
import { Chart } from './Chart.js'
import { Bars } from './layers/Bars.js'
import { Line } from './layers/Line.js'
import { LineChart } from './LineChart.js'
import { Sparkline } from './Sparkline.js'

const meta = { title: 'Charts/Bars and lines', component: Chart } satisfies Meta<typeof Chart>
export default meta
type Story = StoryObj<typeof meta>

// invented figures for invented shops in real towns
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const orders = months.map((month, i) => ({
  month,
  tartu: 120 + Math.round(40 * Math.sin(i / 2)) + i * 6,
  parnu: 80 + (i > 4 && i < 8 ? 90 : 0) + i * 3,
  viljandi: 40 + i * 4,
}))

const towns = [
  { town: 'Tartu', visits: 4820 },
  { town: 'Pärnu', visits: 3910 },
  { town: 'Viljandi', visits: 1650 },
  { town: 'Kuressaare', visits: 1420 },
  { town: 'Rakvere', visits: 980 },
  { town: 'Haapsalu', visits: 760 },
]

const survey = [
  { question: 'The booking was easy', no: 6, rather: 9, unsure: 12, mostly: 38, yes: 35 },
  { question: 'Staff answered quickly', no: 4, rather: 7, unsure: 15, mostly: 41, yes: 33 },
  { question: 'Prices were clear', no: 14, rather: 18, unsure: 20, mostly: 28, yes: 20 },
]
const answers = [
  { key: 'no', y: 'no', label: 'Disagree' },
  { key: 'rather', y: 'rather', label: 'Rather disagree' },
  { key: 'unsure', y: 'unsure', label: 'Neither' },
  { key: 'mostly', y: 'mostly', label: 'Rather agree' },
  { key: 'yes', y: 'yes', label: 'Agree' },
] as const

const day = 864e5
const start = Date.UTC(2027, 2, 20)
const visits = Array.from({ length: 21 }, (_, i) => ({
  day: new Date(start + i * day).toISOString().slice(0, 10),
  web: 300 + Math.round(60 * Math.sin(i / 3)) + i * 8,
  shop: i === 9 ? null : 180 + Math.round(30 * Math.cos(i / 4)),
}))

const prices = months.slice(0, 8).map((month, i) => ({
  month,
  coffee: 9.5 + i * 0.4 + (i > 4 ? 1.2 : 0),
  milk: 1.1 + i * 0.02,
  flour: i === 0 ? 0 : 0.9 + i * 0.03,
}))

const shops = [
  { key: 'tartu', y: 'tartu', label: 'Tartu' },
  { key: 'parnu', y: 'parnu', label: 'Pärnu' },
  { key: 'viljandi', y: 'viljandi', label: 'Viljandi' },
] as const

const euro = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const

export const Bars_: Story = {
  name: 'Bar chart',
  args: { title: '', data: [] },
  render: () => <BarChart title="Visits by town" description="March 2027" data={towns} x="town" y="visits" />,
}

export const Grouped: Story = {
  args: { title: '', data: [] },
  render: () => (
    <BarChart
      title="Orders per month"
      description="Three shops"
      data={orders.slice(0, 6)}
      x="month"
      y={[...shops]}
    />
  ),
}

export const Stacked: Story = {
  args: { title: '', data: [] },
  render: () => <BarChart title="Orders per month" data={orders} x="month" y={[...shops]} layout="stacked" />,
}

export const Percent: Story = {
  name: '100%',
  args: { title: '', data: [] },
  render: () => <BarChart title="Share of orders" data={orders} x="month" y={[...shops]} layout="percent" />,
}

export const Horizontal: Story = {
  args: { title: '', data: [] },
  render: () => (
    <BarChart title="Visits by town" data={towns} x="town" y="visits" orientation="horizontal" valueLabels />
  ),
}

export const Diverging: Story = {
  args: { title: '', data: [] },
  render: () => (
    <BarChart
      title="How guests rated their stay"
      description="Share of answers, %"
      data={survey}
      x="question"
      y={[...answers]}
      layout="diverging"
      orientation="horizontal"
    />
  ),
}

export const Lines: Story = {
  args: { title: '', data: [] },
  render: () => (
    <LineChart
      title="Visits per day"
      description="A gap where the shop count is missing"
      data={visits}
      x="day"
      y={[
        { key: 'web', y: 'web', label: 'Web shop' },
        { key: 'shop', y: 'shop', label: 'Tartu shop' },
      ]}
      timeZone="Europe/Tallinn"
    />
  ),
}

export const Smooth: Story = {
  args: { title: '', data: [] },
  render: () => <LineChart title="Orders, Tartu" data={orders} x="month" y="tartu" curve="smooth" markers />,
}

export const Index: Story = {
  name: 'Indexed to the first value',
  args: { title: '', data: [] },
  render: () => (
    <LineChart
      title="Prices"
      data={prices}
      x="month"
      y={[
        { key: 'coffee', y: 'coffee', label: 'Coffee' },
        { key: 'milk', y: 'milk', label: 'Milk' },
        { key: 'flour', y: 'flour', label: 'Flour' },
      ]}
      index
      format={euro}
    />
  ),
}

export const BarsAndLine: Story = {
  name: 'Bars and a line on one axis',
  args: { title: '', data: [] },
  render: () => (
    <Chart title="Orders and the year before" data={orders} x="month" format={{ maximumFractionDigits: 0 }}>
      <Bars y={[{ key: 'tartu', y: 'tartu', label: 'This year' }]} />
      <Line
        y={[{ key: 'before', y: (r: (typeof orders)[number]) => r.tartu * 0.85, label: 'Last year' }]}
        ends={false}
      />
    </Chart>
  ),
}

export const Empty: Story = {
  args: { title: '', data: [] },
  render: () => <BarChart title="Orders" data={[]} x="month" y="tartu" />,
}

export const Sparklines: Story = {
  args: { title: '', data: [] },
  render: () => (
    <div className="grid max-w-md gap-4">
      {(['tartu', 'parnu', 'viljandi'] as const).map((k, i) => (
        <div key={k} className="grid grid-cols-[6rem_1fr] items-center gap-3 text-small text-ink">
          <span className="capitalize">{k}</span>
          <Sparkline label={`Orders, ${k}`} data={orders} y={k} color={i + 1} area={i === 0} />
        </div>
      ))}
    </div>
  ),
}
