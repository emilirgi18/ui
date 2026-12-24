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
import { BoxPlot } from './BoxPlot.js'
import { DonutChart } from './DonutChart.js'
import { Histogram } from './Histogram.js'
import { PieChart } from './PieChart.js'
import { ScatterChart } from './ScatterChart.js'
import { StripPlot } from './StripPlot.js'
import { CalendarHeatmap } from './CalendarHeatmap.js'
import { FunnelChart } from './FunnelChart.js'
import { Heatmap } from './Heatmap.js'
import { SmallMultiples } from './SmallMultiples.js'
import { WaterfallChart } from './WaterfallChart.js'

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

const parts = ['Tallinn', 'Tartu', 'Narva', 'Pärnu', 'Kohtla', 'Viljandi', 'Rakvere', 'Maardu'].map(
  (k, i) => ({
    k,
    v: 80 / (i + 1),
  }),
)
const pairs = Array.from({ length: 30 }, (_, i) => ({
  n: `Row ${i + 1}`,
  g: ['North', 'South'][i % 2],
  a: (i * 7) % 23,
  b: 10 + ((i * 13) % 17),
  s: 1 + (i % 5),
}))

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
  pie: renderToString(<PieChart title="Parts" data={parts} x="k" y="v" />),
  donut: renderToString(<DonutChart title="Parts" data={parts} x="k" y="v" total />),
  scatter: renderToString(
    <ScatterChart title="Pairs" data={pairs} x="a" y="b" seriesBy="g" size="s" trend name="n" />,
  ),
  histogram: renderToString(<Histogram title="Spread" data={pairs} value="b" seriesBy="g" share />),
  box: renderToString(<BoxPlot title="Spread" data={pairs} x="g" y="b" points />),
  strip: renderToString(<StripPlot title="Spread" data={pairs} x="g" y="b" name="n" />),
  heatmap: renderToString(<Heatmap title="Grid" data={pairs} x="a" y="g" value="b" midpoint={18} />),
  calendar: renderToString(
    <CalendarHeatmap
      title="Days"
      data={pairs.map((p, i) => ({ day: `2027-03-${String(1 + i).padStart(2, '0')}`, v: p.b }))}
      x="day"
      value="v"
      timeZone="Europe/Tallinn"
    />,
  ),
  waterfall: renderToString(
    <WaterfallChart title="Steps" data={months} x="month" y="north" end="End" valueLabels />,
  ),
  funnel: renderToString(<FunnelChart title="Stages" data={months} x="month" y="north" />),
  panels: renderToString(
    <SmallMultiples title="Panels" data={pairs} by="g" y="b" series={[{ key: 'b', label: 'B' }]}>
      {(panel) => <LineChart {...panel} x="a" y="b" />}
    </SmallMultiples>,
  ),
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

  it('sends pies, scatters and spreads whole, with their words, before the script', () => {
    const { pie, donut, scatter, histogram, box, strip } = charts()
    expect(pie).toContain(
      'aria-label="Pie chart: Tallinn 37%, Tartu 18%, Narva 12%, Pärnu 9.2%, Kohtla 7.4%, Viljandi 6.1%, Other 10%"',
    )
    expect(pie.match(/<path/g)?.length).toBe(7)
    expect(donut).toContain('>Total<')
    expect(scatter.match(/<circle/g)?.length).toBeGreaterThanOrEqual(30)
    expect(scatter).toContain('data-trend=""')
    expect(histogram).toContain('Share')
    expect(box.match(/<circle/g)?.length).toBe(30)
    expect(strip).toContain('Row 1')
    for (const out of [pie, donut, scatter, histogram, box, strip]) expect(out).not.toMatch(/NaN|Infinity/)
  })

  it('sends a dense scatter as one dot a cell, and no canvas or Pause button, before the script', () => {
    const cloud = Array.from({ length: 6000 }, (_, i) => ({ a: (i * 37) % 101, b: (i * 53) % 97 }))
    const scatter = renderToString(<ScatterChart title="Pairs" data={cloud} x="a" y="b" />)
    const dots = scatter.match(/<circle/g)?.length ?? 0
    expect(dots).toBeGreaterThan(100)
    expect(dots).toBeLessThan(6000)
    expect(scatter).not.toContain('<canvas')
    expect(scatter).not.toContain('style=')
    const live = renderToString(<LineChart title="Load" data={pairs} x="a" y="b" live />)
    expect(live).not.toContain('>Pause<')
  })

  it('sends grids, flows and panels whole before the script', () => {
    const { heatmap, calendar, waterfall, funnel, panels } = charts()
    expect(heatmap.match(/<rect/g)?.length).toBeGreaterThan(20)
    expect(heatmap).toContain('fill-chart-mid')
    expect(calendar).toContain('aria-label="Calendar heatmap, Mon 1 Mar 2027 to Tue 30 Mar 2027;')
    expect(calendar).toContain('Mar 2027')
    expect(waterfall).toContain('>End<')
    expect(funnel).toContain('fill-chart-seq-7')
    expect(panels.match(/data-chart=""/g)).toHaveLength(2)
    for (const out of [heatmap, calendar, waterfall, funnel, panels]) expect(out).not.toMatch(/NaN|Infinity/)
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
