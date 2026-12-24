import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect } from 'react'
import { Chart } from './Chart.js'
import { LineChart } from './LineChart.js'
import { ScatterChart } from './ScatterChart.js'
import { useRollingData } from './useRollingData.js'

const meta = { title: 'Charts/Live and large', component: Chart } satisfies Meta<typeof Chart>
export default meta
type Story = StoryObj<typeof meta>

// invented figures, from a seeded generator so every load draws the same
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}

interface Reading {
  t: number
  requests: number
}

function LiveRequests() {
  const [rows, push] = useRollingData<Reading>({ keep: 120 })
  useEffect(() => {
    const rand = seeded(5)
    let level = 420
    // ten readings a second, as a socket would send them
    const id = setInterval(() => {
      level = Math.max(80, level + (rand() - 0.5) * 40)
      push({ t: Date.now(), requests: Math.round(level) })
    }, 100)
    return () => clearInterval(id)
  }, [push])
  return (
    <LineChart
      title="Requests a second, Lindmere data centre"
      description="The last 12 seconds, ten readings a second"
      data={rows}
      x="t"
      xScale="time"
      y={[{ key: 'requests', y: 'requests', label: 'Requests' }]}
      live
      empty="Waiting for the first readings"
    />
  )
}

export const Live: Story = {
  args: { title: '', data: [] },
  render: () => <LiveRequests />,
}

const minutes = (() => {
  const rand = seeded(11)
  const start = Date.UTC(2027, 2, 1)
  let v = 21
  return Array.from({ length: 50_000 }, (_, i) => {
    // a day's warmth, and a slow drift
    const day = 3 * Math.sin(((i % 1440) / 1440) * Math.PI * 2 - Math.PI / 2)
    v += (rand() - 0.5) * 0.3 + (21 - v) * 0.01
    const temp = v + day
    return { t: start + i * 60_000, temp: Math.round(temp * 10) / 10 }
  })
})()

export const LargeLine: Story = {
  args: { title: '', data: [] },
  render: () => (
    <LineChart
      title="Greenhouse temperature, a reading a minute"
      description="50,000 readings, drawn per pixel column"
      data={minutes}
      x="t"
      xScale="time"
      timeZone="Europe/Tallinn"
      y={[{ key: 'temp', y: 'temp', label: 'Temperature' }]}
      format={{ style: 'unit', unit: 'celsius', maximumFractionDigits: 1 }}
    />
  ),
}

const pairs = (() => {
  const rand = seeded(23)
  const normal = () => {
    let s = 0
    for (let k = 0; k < 6; k++) s += rand()
    return s - 3
  }
  return Array.from({ length: 50_000 }, (_, i) => {
    const town = i % 3 === 0 ? 'Varsby' : 'Lindmere'
    const size = 40 + rand() * 160
    return {
      town,
      size: Math.round(size * 10) / 10,
      price: Math.round((town === 'Varsby' ? 1900 : 2600) * size * (1 + normal() * 0.12)),
    }
  })
})()

export const LargeScatter: Story = {
  args: { title: '', data: [] },
  render: () => (
    <ScatterChart
      title="Flat sizes and prices, two towns"
      description="50,000 sales, drawn on a canvas"
      data={pairs}
      x="size"
      xLabel="Size (m²)"
      y="price"
      label="Price"
      format={{ style: 'currency', currency: 'EUR', notation: 'compact' }}
      seriesBy="town"
    />
  ),
}
