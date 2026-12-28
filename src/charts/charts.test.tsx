import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { AreaChart } from './AreaChart.js'
import { BarChart } from './BarChart.js'
import { BulletChart } from './BulletChart.js'
import { Chart } from './Chart.js'
import { DumbbellChart } from './DumbbellChart.js'
import { Band } from './layers/Band.js'
import { Bars } from './layers/Bars.js'
import { Line } from './layers/Line.js'
import { ReferenceLine } from './layers/ReferenceLine.js'
import { LineChart } from './LineChart.js'
import { SegmentedBar } from './SegmentedBar.js'
import { Sparkline } from './Sparkline.js'

const months = [
  { month: 'Jan', north: 12, south: 8 },
  { month: 'Feb', north: 18, south: 9 },
  { month: 'Mar', north: 15, south: null },
  { month: 'Apr', north: 22, south: 14 },
]

const plot = () => screen.getByRole('application')
const readout = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('div[aria-hidden="true"].absolute')

afterEach(() => vi.useRealTimers())

describe('BarChart', () => {
  it('names the chart, sums it up, and keeps a table of every value', () => {
    const { container } = render(
      <BarChart title="Orders per month" data={months} x="month" y={['north', 'south']} />,
    )
    expect(container.querySelector('figcaption')).toHaveTextContent('Orders per month')
    expect(plot()).toHaveAttribute('aria-roledescription', 'chart')
    expect(plot()).toHaveAccessibleName('Bar chart, 2 series: north, south. Jan to Apr; values 8 to 22.')
    expect(plot()).toHaveAccessibleDescription(/Arrow keys move between values/)
    const table = screen.getByRole('table', { hidden: true })
    expect(within(table).getAllByRole('row', { hidden: true })).toHaveLength(5)
    expect(within(table).getByRole('columnheader', { name: 'north', hidden: true })).toBeInTheDocument()
    // a missing value is a dash, read as "No value"
    const march = within(table)
      .getByRole('rowheader', { name: 'Mar', hidden: true })
      .closest('tr') as HTMLElement
    expect(march).toHaveTextContent('15–No value')
  })

  it('draws one bar a value, with a legend for two series and none for one', () => {
    const { container, rerender } = render(
      <BarChart title="Orders" data={months} x="month" y={['north', 'south']} />,
    )
    const bars = container.querySelectorAll('[data-layer="bars"] rect[rx]')
    expect(bars).toHaveLength(7)
    expect(container.querySelectorAll('[data-layer="bars"] .fill-chart-1')).toHaveLength(1)
    expect(screen.getByRole('list', { name: '' })).toHaveTextContent('northsouth')
    rerender(<BarChart title="Orders" data={months} x="month" y="north" />)
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('moves along the bars and across the series with the arrow keys, and Escape hides the readout', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const { container } = render(<BarChart title="Orders" data={months} x="month" y={['north', 'south']} />)
    await user.tab()
    expect(plot()).toHaveFocus()
    expect(readout(container)).toHaveTextContent('Jan')
    await user.keyboard('{ArrowRight}{ArrowRight}')
    // March has no south value: the readout says so
    expect(readout(container)).toHaveTextContent(/^Mar15northNo valuesouth$/)
    await user.keyboard('{ArrowDown}{End}')
    expect(readout(container)).toHaveTextContent('Apr')
    act(() => vi.advanceTimersByTime(200))
    expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent('Apr: south 14')
    await user.keyboard('{Home}')
    expect(readout(container)).toHaveTextContent('Jan')
    await user.keyboard('{Escape}')
    expect(readout(container)).toBeNull()
  })

  it('swaps the keys for horizontal bars: up and down move along the categories', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <BarChart title="Visits" data={months} x="month" y="north" orientation="horizontal" />,
    )
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(readout(container)).toHaveTextContent('Feb')
    await user.keyboard('{ArrowRight}')
    expect(readout(container)).toHaveTextContent('Feb')
    expect(container.querySelectorAll('[data-layer="bars"] rect[rx]')).toHaveLength(4)
  })

  it('stacks, and draws 100% bars as shares with the real value beside', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <BarChart title="Share" data={months} x="month" y={['north', 'south']} layout="percent" />,
    )
    const ticks = [...container.querySelectorAll('svg text')].map((t) => t.textContent)
    expect(ticks).toContain('100%')
    await user.tab()
    expect(readout(container)).toHaveTextContent('60% · 12')
  })

  it('names each bar at its end when asked, with room above', () => {
    const { container } = render(<BarChart title="Orders" data={months} x="month" y="north" valueLabels />)
    const texts = [...container.querySelectorAll('[data-layer="bars"] text')].map((t) => t.textContent)
    expect(texts).toEqual(['12', '18', '15', '22'])
  })

  it('says when there is nothing to draw', () => {
    render(<BarChart title="Orders" data={[]} x="month" y="north" />)
    expect(screen.getByText('No data to show')).toBeInTheDocument()
    expect(screen.queryByRole('application')).not.toBeInTheDocument()
  })

  it('downloads the table as CSV, with cells a spreadsheet would run guarded', async () => {
    const user = userEvent.setup()
    let blob: Blob | undefined
    const create = vi.fn((b: Blob) => {
      blob = b
      return 'blob:x'
    })
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: vi.fn() })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    render(
      <BarChart
        title="Orders: per month!"
        data={[
          { month: '=HYPERLINK("x")', north: 3 },
          { month: 'Feb', north: -2 },
        ]}
        x="month"
        y="north"
      />,
    )
    await user.click(screen.getByText('Show the data as a table'))
    await user.click(screen.getByRole('button', { name: 'Download CSV' }))
    expect(click).toHaveBeenCalled()
    const text = await (blob as Blob).text()
    expect(text).toBe(`month,north\r\n"'=HYPERLINK(""x"")",3\r\nFeb,-2\r\n`)
    click.mockRestore()
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <BarChart
        title="Orders"
        description="Shops in Tartu and Pärnu"
        data={months}
        x="month"
        y={['north', 'south']}
      />,
    )
    await expectNoAxeViolations(container)
  })
})

describe('LineChart', () => {
  const days = [
    { day: '2027-03-01', tartu: 40, parnu: 20 },
    { day: '2027-03-02', tartu: 44, parnu: 30 },
    { day: '2027-03-03', tartu: null, parnu: 25 },
    { day: '2027-03-04', tartu: 60, parnu: 28 },
  ]

  it('reads dates in the chart zone and leaves a gap where a value is missing', () => {
    const { container } = render(
      <LineChart title="Visits" data={days} x="day" y={['tartu', 'parnu']} timeZone="Europe/Tallinn" />,
    )
    const paths = container.querySelectorAll('[data-layer="line"] path')
    expect(paths).toHaveLength(2)
    expect((paths[0]?.getAttribute('d')?.match(/M/g) ?? []).length).toBe(2)
    expect(plot()).toHaveAccessibleName(/^Line chart, 2 series: tartu, parnu\. 1 Mar 2027 to 4 Mar 2027/)
    // daily data: no time of day
    expect(screen.getByRole('rowheader', { name: '1 Mar 2027', hidden: true })).toBeInTheDocument()
  })

  it('names lines at their ends in place of a legend when they sit apart', () => {
    const { container } = render(<LineChart title="Visits" data={days} x="day" y={['tartu', 'parnu']} />)
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
    const ends = [...container.querySelectorAll('figure > div > svg:last-child text')].map(
      (t) => t.textContent,
    )
    expect(ends.sort()).toEqual(['parnu', 'tartu'])
  })

  it('indexes each line to its first value, with the real value in the readout', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <LineChart
        title="Price"
        data={[
          { m: 'Jan', a: 50, b: 0 },
          { m: 'Feb', a: 75, b: 3 },
        ]}
        x="m"
        y={['a', 'b']}
        index
        format={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
      />,
    )
    expect(screen.getByText('Index (first value = 100)')).toBeInTheDocument()
    expect(screen.getByText("b can't be indexed: it starts at zero or below")).toBeInTheDocument()
    expect(container.querySelector('[data-index-base]')).not.toBeNull()
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(readout(container)).toHaveTextContent('150 · €75')
    // b stays in the table
    expect(screen.getByRole('columnheader', { name: 'b', hidden: true })).toBeInTheDocument()
  })

  it('shows the readout on a pointer, at the nearest x', () => {
    const { container } = render(<LineChart title="Visits" data={days} x="day" y="tartu" />)
    const el = plot()
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 400,
      height: 300,
    } as DOMRect)
    fireEvent.pointerMove(el, { clientX: 390, clientY: 100, pointerType: 'mouse' })
    expect(readout(container)).toHaveTextContent('4 Mar 2027')
  })
})

describe('Chart with layers', () => {
  it('draws bars and a line on one axis, in the order given', () => {
    const { container } = render(
      <Chart title="Orders and target" data={months} x="month">
        <Bars y="north" />
        <Line y="south" />
      </Chart>,
    )
    const layers = [...container.querySelectorAll('[data-layer]')].map((l) => l.getAttribute('data-layer'))
    expect(layers).toEqual(['bars', 'line'])
    expect(plot()).toHaveAccessibleName(/^Chart, 2 series: north, south/)
  })

  it('reads a layer passed as a lazy reference, as from a Server Component', () => {
    const lazyBars = {
      $$typeof: Symbol.for('react.lazy'),
      _payload: { status: 'fulfilled', value: Bars },
      _init: (p: { value: unknown }) => p.value,
    } as unknown as typeof Bars
    const LazyBars = lazyBars
    const { container } = render(
      <Chart title="Orders" data={months} x="month">
        <LazyBars y="north" />
      </Chart>,
    )
    expect(container.querySelectorAll('[data-layer="bars"] rect[rx]')).toHaveLength(4)
  })

  it('keeps a series in its colour when another is filtered out', () => {
    const colors = { north: 1, south: 2 }
    const { container } = render(
      <BarChart title="Orders" data={months} x="month" y={[{ key: 'south', y: 'south' }]} colors={colors} />,
    )
    expect(container.querySelector('[data-layer="bars"] > g')).toHaveClass('fill-chart-2')
  })
})

describe('Sparkline', () => {
  it('names the trend by its first, last, lowest and highest values', () => {
    render(<Sparkline label="Orders, last 6 weeks" data={[12, 9, null, 15, 21, 18]} />)
    expect(screen.getByRole('img')).toHaveAccessibleName(
      'Orders, last 6 weeks: from 12 to 18; lowest 9, highest 21',
    )
  })

  it('reads rows, and draws nothing but its name without values', () => {
    const { container } = render(<Sparkline label="Visits" data={[{ v: null }]} y="v" />)
    expect(screen.getByRole('img')).toHaveAccessibleName('Visits')
    expect(container.querySelector('circle')).toBeNull()
  })
})

describe('AreaChart', () => {
  const rows = [
    { m: 'Jan', a: 10, b: 30 },
    { m: 'Feb', a: 20, b: 20 },
    { m: 'Mar', a: 30, b: 10 },
  ]

  it('stacks areas, with a 2px line along each edge, and reads the segment under the pointer', () => {
    const { container } = render(<AreaChart title="Mix" data={rows} x="m" y={['a', 'b']} stack="stacked" />)
    expect(container.querySelectorAll('[data-layer="area"] path[fill-opacity]')).toHaveLength(2)
    expect(container.querySelectorAll('[data-layer="area"] path[stroke-width="2"]')).toHaveLength(2)
    expect(plot()).toHaveAccessibleName(/^Area chart, 2 series: a, b/)
    // stacked: a legend, not end names
    expect(screen.getByRole('list')).toHaveTextContent('ab')
  })

  it('draws 100% areas as shares with the real value beside, on a percent axis', async () => {
    const user = userEvent.setup()
    const { container } = render(<AreaChart title="Mix" data={rows} x="m" y={['a', 'b']} stack="percent" />)
    expect([...container.querySelectorAll('svg text')].map((t) => t.textContent)).toContain('100%')
    await user.tab()
    expect(readout(container)).toHaveTextContent('25% · 10')
    expect(readout(container)).toHaveTextContent('75% · 30')
  })
})

describe('Bands and reference lines', () => {
  const rows = [
    { d: 'Mon', v: 10, lo: 8, hi: 13 },
    { d: 'Tue', v: 12, lo: 9, hi: 15 },
    { d: 'Wed', v: 11, lo: null, hi: 14 },
  ]

  it('shades a range around a line and lists its low and high in the table', () => {
    const { container } = render(
      <LineChart title="Visits" data={rows} x="d" y="v" band={{ low: 'lo', high: 'hi', label: 'Usual' }} />,
    )
    expect(container.querySelector('[data-layer="band"] path')?.getAttribute('class')).toContain(
      'fill-chart-1',
    )
    const table = screen.getByRole('table', { hidden: true })
    expect(within(table).getByRole('columnheader', { name: 'Usual, low', hidden: true })).toBeInTheDocument()
    expect(within(table).getByRole('columnheader', { name: 'Usual, high', hidden: true })).toBeInTheDocument()
    // the band widens the value axis to take it in
    expect([...container.querySelectorAll('svg text')].map((t) => t.textContent)).toContain('15')
  })

  it('marks a target and a period, drawn and told to screen readers', () => {
    const { container } = render(
      <Chart title="Orders" data={months} x="month">
        <Band from="Feb" to="Mar" label="Sale" />
        <Bars y="north" />
        <ReferenceLine y={30} label="Target" />
      </Chart>,
    )
    expect(container.querySelector('[data-layer="reference"]')).toHaveTextContent('Target')
    expect(container.querySelector('[data-layer="band"]')).toHaveTextContent('Sale')
    expect(plot()).toHaveAccessibleDescription(/^Sale: Feb to Mar\. Target: 30\. Arrow keys/)
    // the target is inside the value axis
    expect([...container.querySelectorAll('svg text')].map((t) => t.textContent)).toContain('30')
  })

  it('shades a target range across the plot', () => {
    render(
      <Chart title="Temperature" data={rows} x="d">
        <Band low={9} high={12} label="Comfort" />
        <Line y="v" />
      </Chart>,
    )
    expect(plot()).toHaveAccessibleDescription(/^Comfort: 9 to 12\./)
  })
})

describe('SegmentedBar', () => {
  const spend = [
    { channel: 'Search', eur: 4200 },
    { channel: 'Social', eur: 2600 },
    { channel: 'Email', eur: 1300 },
    { channel: 'Print', eur: 0 },
    { channel: 'Radio', eur: 900 },
    { channel: 'Events', eur: 500 },
    { channel: 'Outdoor', eur: 300 },
    { channel: 'Podcasts', eur: 200 },
  ]

  it('names every part with its amount and share, largest first, the rest in "Other"', () => {
    const { container } = render(
      <SegmentedBar
        label="Spend by channel"
        data={spend}
        name="channel"
        value="eur"
        format={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
      />,
    )
    expect(screen.getByRole('img')).toHaveAccessibleName(
      'Spend by channel: Search €4,200 (42%), Social €2,600 (26%), Email €1,300 (13%), Radio €900 (9%), Events €500 (5%), Other €500 (5%)',
    )
    // a part at zero draws nothing; each part has a tooltip
    expect(container.querySelectorAll('title')).toHaveLength(6)
    expect(container.querySelector('g:last-of-type')).toHaveClass('fill-chart-muted')
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('prints shares inside a tall bar where they fit, and the rest in its legend', () => {
    const { container } = render(
      <SegmentedBar label="Spend" size="tall" data={spend} name="channel" value="eur" />,
    )
    const inside = [...container.querySelectorAll('svg text')].map((t) => t.textContent)
    expect(inside).toEqual(['42%', '26%'])
    const legend = screen.getByRole('list')
    expect(within(legend).getAllByRole('listitem')).toHaveLength(6)
    expect(legend).toHaveTextContent('Email13%Radio9%')
  })
})

describe('BulletChart and DumbbellChart', () => {
  const kpis = [
    { kpi: 'Revenue', value: 270, target: 250 },
    { kpi: 'Profit', value: 22, target: 27 },
  ]

  it('draws a bar, a target and grey ranges a row, and reads them all', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <BulletChart
        title="This quarter"
        data={kpis}
        x="kpi"
        value="value"
        target="target"
        ranges={[150, 225, 300]}
      />,
    )
    expect(container.querySelectorAll('[data-layer="bullet"] .fill-chart-1')).toHaveLength(2)
    expect(container.querySelectorAll('[data-layer="bullet"] .fill-ink')).toHaveLength(2)
    expect(screen.getByRole('list')).toHaveTextContent('ValueTargetPoorFairGood')
    await user.tab()
    expect(readout(container)).toHaveTextContent('Revenue270Value250Target150Poor225Fair300Good')
  })

  it('joins before and after, and moves between them with left and right', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <DumbbellChart
        title="Wait in minutes"
        data={[
          { clinic: 'Tartu', y2026: 40, y2027: 25 },
          { clinic: 'Pärnu', y2026: 30, y2027: 35 },
        ]}
        x="clinic"
        from="y2026"
        to="y2027"
        fromLabel="2026"
        toLabel="2027"
      />,
    )
    expect(container.querySelectorAll('[data-layer="dumbbell"] circle')).toHaveLength(4)
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(readout(container)).toHaveTextContent('Tartu402026252027')
    act(() => undefined)
    await user.keyboard('{ArrowDown}')
    expect(readout(container)).toHaveTextContent('Pärnu')
  })
})

describe('a narrow horizontal chart', () => {
  afterEach(() => vi.restoreAllMocks())
  const stages = [
    { stage: 'Visited the shop', people: 4820 },
    { stage: 'Added to cart', people: 2100 },
    { stage: 'Paid', people: 900 },
  ]
  const valueWords = (container: HTMLElement) =>
    [...container.querySelectorAll('svg text')]
      .map((t) => t.textContent)
      .filter((t) => /^[\d,]+$/.test(t ?? ''))

  it('drops the value words that would touch once it is measured, keeping the ends', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 100,
      height: 200,
    } as DOMRect)
    const { container } = render(
      <BarChart title="Funnel" data={stages} x="stage" y="people" orientation="horizontal" />,
    )
    expect(valueWords(container)).toEqual(['0', '4,000'])
  })

  it('keeps every value word where there is room', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 600,
      height: 200,
    } as DOMRect)
    const { container } = render(
      <BarChart title="Funnel" data={stages} x="stage" y="people" orientation="horizontal" />,
    )
    expect(valueWords(container)).toEqual(['0', '1,000', '2,000', '3,000', '4,000', '5,000'])
  })
})
