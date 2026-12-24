import type { Meta, StoryObj } from '@storybook/react-vite'
import { BarChart } from './BarChart.js'
import { CalendarHeatmap } from './CalendarHeatmap.js'
import { Chart } from './Chart.js'
import { FunnelChart } from './FunnelChart.js'
import { Heatmap } from './Heatmap.js'
import { LineChart } from './LineChart.js'
import { SmallMultiples } from './SmallMultiples.js'
import { WaterfallChart } from './WaterfallChart.js'

const meta = { title: 'Charts/Grids, flows and panels', component: Chart } satisfies Meta<typeof Chart>
export default meta
type Story = StoryObj<typeof meta>

// invented figures, from a seeded generator so every load draws the same
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}

const visits = (() => {
  const rand = seeded(3)
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  return days.flatMap((day, d) =>
    Array.from({ length: 16 }, (_, h) => {
      const hour = h + 7
      const busy =
        d < 5
          ? Math.exp(-((hour - 12.5) ** 2) / 8) + 0.6 * Math.exp(-((hour - 17.5) ** 2) / 3)
          : Math.exp(-((hour - 14) ** 2) / 12)
      return {
        day,
        hour: `${String(hour).padStart(2, '0')}:00`,
        visits: Math.round(busy * 120 + rand() * 18),
      }
    }),
  )
})()

const anomaly = (() => {
  const rand = seeded(9)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return [2021, 2022, 2023, 2024, 2025, 2026].flatMap((year, y) =>
    months.map((month) => ({
      year: String(year),
      month,
      degrees: Math.round((rand() * 3.2 - 1.6 + y * 0.25) * 10) / 10,
    })),
  )
})()

const daily = (() => {
  const rand = seeded(17)
  return Array.from({ length: 365 }, (_, i) => {
    const date = new Date(Date.UTC(2027, 0, 1) + i * 864e5).toISOString().slice(0, 10)
    const weekday = new Date(date).getUTCDay()
    const base = weekday === 0 || weekday === 6 ? 2 : 6
    return {
      date,
      rides: Math.max(0, Math.round(base + 4 * Math.sin(i / 30) + rand() * 5 - (rand() < 0.08 ? 8 : 0))),
    }
  })
})()

const cash = [
  { step: 'January', change: 48000, total: true },
  { step: 'Sales', change: 21500 },
  { step: 'Grants', change: 6000 },
  { step: 'Wages', change: -18400 },
  { step: 'Rent', change: -4800 },
  { step: 'Half year', change: null, total: true },
  { step: 'Sales, autumn', change: 17800 },
  { step: 'Equipment', change: -9600 },
  { step: 'Wages, autumn', change: -18900 },
]

const signups = [
  { stage: 'Visited the page', people: 12400 },
  { stage: 'Started sign-up', people: 3460 },
  { stage: 'Confirmed email', people: 2710 },
  { stage: 'Tried a project', people: 1580 },
  { stage: 'Paid', people: 412 },
]

const towns = (() => {
  const rand = seeded(29)
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return ['Lindmere', 'Varsby', 'Ostrand', 'Kelmora', 'Pellinge', 'Tordal'].flatMap((town, t) =>
    months.map((month, m) => ({
      town,
      month,
      web: Math.round(200 + t * 40 + 60 * Math.sin((m + t) / 2) + rand() * 30),
      app: Math.round(80 + m * (8 + t * 3) + rand() * 25),
    })),
  )
})()

const euro = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const

export const HeatmapWeek: Story = {
  args: { title: '', data: [] },
  render: () => (
    <Heatmap
      title="Library visits by hour, an average week"
      data={visits}
      x="hour"
      y="day"
      value="visits"
      label="Visits"
    />
  ),
}

export const HeatmapDiverging: Story = {
  args: { title: '', data: [] },
  render: () => (
    <Heatmap
      title="Temperature against the 1991–2020 average"
      data={anomaly}
      x="month"
      y="year"
      value="degrees"
      label="Difference"
      format={{ style: 'unit', unit: 'celsius', maximumFractionDigits: 1, signDisplay: 'exceptZero' }}
      midpoint={0}
    />
  ),
}

export const Calendar: Story = {
  args: { title: '', data: [] },
  render: () => (
    <CalendarHeatmap
      title="Shared bike rides a day, Lindmere station, 2027"
      data={daily}
      x="date"
      value="rides"
      label="Rides"
      timeZone="Europe/Tallinn"
    />
  ),
}

export const Waterfall: Story = {
  args: { title: '', data: [] },
  render: () => (
    <WaterfallChart
      title="Cash through the year"
      data={cash}
      x="step"
      y="change"
      total="total"
      end="December"
      label="Amount"
      format={euro}
      valueLabels
    />
  ),
}

export const Funnel: Story = {
  args: { title: '', data: [] },
  render: () => (
    <FunnelChart title="From visit to payment, March" data={signups} x="stage" y="people" label="People" />
  ),
}

export const PanelsOfLines: Story = {
  args: { title: '', data: [] },
  render: () => (
    <SmallMultiples
      title="Visits by town, web and app"
      data={towns}
      by="town"
      y={['web', 'app']}
      series={[
        { key: 'web', label: 'Web' },
        { key: 'app', label: 'App' },
      ]}
    >
      {(panel) => (
        <LineChart
          {...panel}
          x="month"
          y={[
            { key: 'web', y: 'web', label: 'Web' },
            { key: 'app', y: 'app', label: 'App' },
          ]}
        />
      )}
    </SmallMultiples>
  ),
}

export const PanelsOfBars: Story = {
  args: { title: '', data: [] },
  render: () => (
    <SmallMultiples
      title="App visits by town"
      data={towns.filter((r) => ['Jan', 'Apr', 'Jul', 'Oct'].includes(r.month))}
      by="town"
      y="app"
      zero
      size="small"
      swatch="block"
      height={140}
    >
      {(panel) => <BarChart {...panel} x="month" y="app" />}
    </SmallMultiples>
  ),
}
