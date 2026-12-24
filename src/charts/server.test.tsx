// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { AreaChart } from './AreaChart.js'
import { BarChart } from './BarChart.js'
import { BulletChart } from './BulletChart.js'
import { DumbbellChart } from './DumbbellChart.js'
import { Band } from './layers/Band.js'
import { ReferenceLine } from './layers/ReferenceLine.js'
import { SegmentedBar } from './SegmentedBar.js'
import { Chart } from './Chart.js'
import { Bars } from './layers/Bars.js'
import { Line } from './layers/Line.js'
import { LineChart } from './LineChart.js'
import { Sparkline } from './Sparkline.js'

const months = [
  { month: 'Jan', north: 12, south: 8 },
  { month: 'Feb', north: 18, south: 9 },
  { month: 'Mar', north: 15, south: null },
  { month: 'Apr', north: 22, south: 14 },
]

const bad = [
  { x: 'a', v: Number.NaN },
  { x: undefined, v: 3 },
  { x: 'b', v: Number.POSITIVE_INFINITY },
  { x: 'c', v: '12' },
  { x: null, v: null },
  { x: 'd', v: 4 },
  null,
  7,
] as unknown as { x: string; v: number }[]

const charts = () => ({
  bars: renderToString(<BarChart title="Orders" data={months} x="month" y={['north', 'south']} />),
  stacked: renderToString(
    <BarChart title="Orders" data={months} x="month" y={['north', 'south']} layout="stacked" />,
  ),
  horizontal: renderToString(
    <BarChart title="Orders" data={months} x="month" y="north" orientation="horizontal" valueLabels />,
  ),
  line: renderToString(
    <LineChart
      title="Visits"
      data={[
        { day: '2027-03-27', v: 3 },
        { day: '2027-03-28', v: 5 },
        { day: '2027-03-29', v: 4 },
      ]}
      x="day"
      y="v"
      timeZone="Europe/Tallinn"
    />,
  ),
  combo: renderToString(
    <Chart title="Both" data={months} x="month" index>
      <Bars y="north" />
      <Line y="south" />
    </Chart>,
  ),
  spark: renderToString(<Sparkline label="Orders" data={[3, 5, null, 4]} area />),
  area: renderToString(
    <AreaChart title="Mix" data={months} x="month" y={['north', 'south']} stack="percent" curve="step" />,
  ),
  marks: renderToString(
    <Chart title="Marked" data={months} x="month">
      <Band from="Feb" to="Mar" label="Sale" />
      <Band low={10} high={14} label="Usual" />
      <Bars y="north" />
      <ReferenceLine y={20} label="Target" />
      <ReferenceLine x="Mar" label="Launch" />
    </Chart>,
  ),
  segmented: renderToString(
    <SegmentedBar
      label="Spend"
      size="tall"
      data={[
        { k: 'A', v: 5 },
        { k: 'B', v: 3 },
        { k: 'C', v: 2 },
      ]}
      name="k"
      value="v"
    />,
  ),
  bullet: renderToString(
    <BulletChart title="KPIs" data={months} x="month" value="north" target={16} ranges={[10, 15, 25]} />,
  ),
  dumbbell: renderToString(<DumbbellChart title="Change" data={months} x="month" from="north" to="south" />),
  empty: renderToString(<LineChart title="Nothing" data={[]} x="day" y="v" />),
})

const styleAttributes = (out: string) => [...out.matchAll(/\sstyle="[^"]*"/g)].map((m) => m[0])

describe('charts on the server', () => {
  it('draws every chart to HTML with no inline style, so a strict CSP needs nothing', () => {
    for (const [name, out] of Object.entries(charts())) {
      expect(out.length, name).toBeGreaterThan(100)
      expect(styleAttributes(out), name).toEqual([])
    }
  })

  it('draws the same HTML every time, so hydration matches', () => {
    expect(charts()).toEqual(charts())
  })

  it('sends a full drawing, a summary and the table before the script', () => {
    const { bars, line } = charts()
    expect(bars.match(/rx="/g)?.length).toBe(7)
    expect(bars).toContain('role="application"')
    expect(bars).toContain('aria-label="Bar chart, 2 series: north, south. Jan to Apr; values 8 to 22."')
    expect(bars).toContain('<details')
    expect(bars).toContain('<caption class="sr-only">Orders</caption>')
    // no download button until the script can run it
    expect(bars).not.toContain('Download CSV')
    // alternate labels hide on a narrow box before the width is known
    expect(line).toMatch(/@max-md:hidden/)
    expect(line).toContain('vector-effect="non-scaling-stroke"')
  })

  it('draws bad rows as gaps, without throwing', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const bars = renderToString(<BarChart title="Bad" data={bad} x="x" y="v" />)
    const line = renderToString(<LineChart title="Bad" data={bad} x="x" y="v" />)
    expect(bars).toContain('role="application"')
    expect(bars.match(/rx="/g)?.length).toBe(1)
    expect(line).not.toMatch(/NaN|Infinity/)
    expect(bars).not.toMatch(/NaN|Infinity/)
    warn.mockRestore()
  })

  it('sends a segmented bar whole: every part named, with tooltips, before any script', () => {
    const { segmented, marks } = charts()
    expect(segmented).toContain('role="img"')
    expect(segmented).toContain('aria-label="Spend: A 5 (50%), B 3 (30%), C 2 (20%)"')
    expect(segmented.match(/<title>/g)).toHaveLength(3)
    expect(marks).toContain('Sale: Feb to Mar. Usual: 10 to 14. Target: 20. Launch: Mar.')
  })

  it('keeps titles and names as text, never as markup', () => {
    const out = renderToString(
      <BarChart title={'<img src=x onerror=alert(1)>'} data={[{ k: '<b>x</b>', v: 1 }]} x="k" y="v" />,
    )
    expect(out).not.toContain('<img src=x')
    expect(out).not.toContain('<b>x</b>')
    expect(out).toContain('&lt;img src=x')
  })
})
