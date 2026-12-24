import type { Meta, StoryObj } from '@storybook/react-vite'
import { BoxPlot } from './BoxPlot.js'
import { Chart } from './Chart.js'
import { DonutChart } from './DonutChart.js'
import { Histogram } from './Histogram.js'
import { PieChart } from './PieChart.js'
import { ScatterChart } from './ScatterChart.js'
import { StripPlot } from './StripPlot.js'

const meta = { title: 'Charts/Parts and spread', component: Chart } satisfies Meta<typeof Chart>
export default meta
type Story = StoryObj<typeof meta>

// invented figures, from a seeded generator so every load draws the same
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}
const normal = (rand: () => number) => () => {
  const u = Math.max(1e-9, rand())
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand())
}

const commute = [
  { way: 'Bicycle', people: 3120 },
  { way: 'Bus', people: 2480 },
  { way: 'Walking', people: 1710 },
  { way: 'Car', people: 1460 },
  { way: 'Tram', people: 820 },
  { way: 'Train', people: 390 },
  { way: 'Ferry', people: 140 },
  { way: 'Scooter', people: 95 },
]

const energy = [
  { source: 'Wind', gwh: 412 },
  { source: 'Solar', gwh: 238 },
  { source: 'Hydro', gwh: 121 },
  { source: 'Biomass', gwh: 64 },
]

const flats = (() => {
  const rand = seeded(7)
  const gauss = normal(rand)
  const districts = ['Lindmere', 'Varsby', 'Ostrand']
  return Array.from({ length: 90 }, (_, i) => {
    const district = districts[i % 3] as string
    const area = Math.round(28 + rand() * 82)
    const base = district === 'Lindmere' ? 14 : district === 'Varsby' ? 11.5 : 9.5
    return { flat: `Flat ${i + 1}`, district, area, rent: Math.round(area * base + 120 + gauss() * 90) }
  })
})()

const towns = [
  { town: 'Varsby', age: 38, cycling: 0.31, people: 84000 },
  { town: 'Kelmora', age: 44, cycling: 0.18, people: 23000 },
  { town: 'Ostrand', age: 41, cycling: 0.24, people: 51000 },
  { town: 'Pellinge', age: 47, cycling: 0.12, people: 9000 },
  { town: 'Maribel', age: 35, cycling: 0.36, people: 128000 },
  { town: 'Tordal', age: 50, cycling: 0.09, people: 6000 },
  { town: 'Hessely', age: 42, cycling: 0.2, people: 37000 },
  { town: 'Lindmere', age: 39, cycling: 0.28, people: 66000 },
]

const deliveries = (() => {
  const rand = seeded(11)
  const gauss = normal(rand)
  return Array.from({ length: 480 }, (_, i) => {
    const depot = i % 2 ? 'North depot' : 'Harbour depot'
    const mean = depot === 'North depot' ? 34 : 46
    return { depot, minutes: Math.max(6, Math.round(mean + gauss() * 9 + (rand() < 0.04 ? 30 : 0))) }
  })
})()

const waits = (() => {
  const rand = seeded(23)
  const gauss = normal(rand)
  const clinics = ['Lindmere', 'Varsby', 'Ostrand', 'Kelmora']
  return clinics.flatMap((clinic, c) =>
    Array.from({ length: 36 }, (_, i) => ({
      clinic,
      patient: `Visit ${c * 36 + i + 1}`,
      minutes: Math.max(
        2,
        Math.round(
          14 + c * 4 + gauss() * (4 + c) + (i === 3 ? 30 + c * 6 : 0) + (i === 9 && c === 1 ? 26 : 0),
        ),
      ),
    })),
  )
})()

const scores = (() => {
  const rand = seeded(5)
  const gauss = normal(rand)
  return ['Class 7A', 'Class 7B', 'Class 7C'].flatMap((group, g) =>
    Array.from({ length: 28 }, (_, i) => ({
      group,
      pupil: `Pupil ${g * 28 + i + 1}`,
      term: i % 2 ? 'Spring' : 'Autumn',
      score: Math.min(100, Math.max(20, Math.round(68 + g * 4 + gauss() * 11))),
    })),
  )
})()

const euro = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const

export const Pie: Story = {
  args: { title: '', data: [] },
  render: () => (
    <PieChart title="How people get to work, Lindmere" data={commute} x="way" y="people" label="People" />
  ),
}

export const Donut: Story = {
  args: { title: '', data: [] },
  render: () => (
    <DonutChart
      title="Renewable power by source, 2027"
      data={energy}
      x="source"
      y="gwh"
      label="Power"
      format={(v) => `${Math.round(v).toLocaleString('en-GB')} GWh`}
      total
    />
  ),
}

export const Scatter: Story = {
  args: { title: '', data: [] },
  render: () => (
    <ScatterChart
      title="Rent and floor space, three districts"
      data={flats}
      x="area"
      xLabel="Floor space, m²"
      y="rent"
      label="Rent a month"
      format={euro}
      seriesBy="district"
      name="flat"
      nameLabel="Flat"
      trend
    />
  ),
}

export const Bubbles: Story = {
  args: { title: '', data: [] },
  render: () => (
    <ScatterChart
      title="Median age and cycling to work, eight towns"
      data={towns}
      x="age"
      xLabel="Median age"
      y="cycling"
      label="Cycle to work"
      format={{ style: 'percent', maximumFractionDigits: 0 }}
      size="people"
      sizeLabel="People"
      name="town"
      nameLabel="Town"
    />
  ),
}

export const HistogramCounts: Story = {
  args: { title: '', data: [] },
  render: () => (
    <Histogram
      title="Delivery times, one week"
      data={deliveries.filter((d) => d.depot === 'Harbour depot')}
      value="minutes"
      valueLabel="Minutes"
      binWidth={5}
    />
  ),
}

export const HistogramOverlaid: Story = {
  args: { title: '', data: [] },
  render: () => (
    <Histogram
      title="Delivery times by depot, one week"
      data={deliveries}
      value="minutes"
      valueLabel="Minutes"
      seriesBy="depot"
      share
    />
  ),
}

export const Boxes: Story = {
  args: { title: '', data: [] },
  render: () => (
    <BoxPlot
      title="Waiting time by clinic, March"
      data={waits}
      x="clinic"
      y="minutes"
      label="Median wait"
      format={{ style: 'unit', unit: 'minute', unitDisplay: 'short' }}
    />
  ),
}

export const BoxesWithPoints: Story = {
  args: { title: '', data: [] },
  render: () => (
    <BoxPlot
      title="Waiting time by clinic, every visit"
      data={waits}
      x="clinic"
      y="minutes"
      label="Median wait"
      format={{ style: 'unit', unit: 'minute', unitDisplay: 'short' }}
      points
    />
  ),
}

export const Strip: Story = {
  args: { title: '', data: [] },
  render: () => (
    <StripPlot
      title="Maths test scores by class"
      data={scores}
      x="group"
      y="score"
      label="Score"
      seriesBy="term"
      name="pupil"
      nameLabel="Pupil"
    />
  ),
}
