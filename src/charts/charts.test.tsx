import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { BarChart } from './BarChart.js'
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
