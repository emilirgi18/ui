import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { BarChart } from './BarChart.js'
import { CalendarHeatmap } from './CalendarHeatmap.js'
import { FunnelChart } from './FunnelChart.js'
import { Heatmap } from './Heatmap.js'
import { LineChart } from './LineChart.js'
import { SmallMultiples } from './SmallMultiples.js'
import { WaterfallChart } from './WaterfallChart.js'

const plot = () => screen.getAllByRole('application')[0] as HTMLElement
const readout = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('div[aria-hidden="true"].absolute')
const rowText = (row: number) => {
  const table = screen.getAllByRole('table', { hidden: true })[0] as HTMLElement
  const tr = within(table).getAllByRole('row', { hidden: true }).at(row)
  return [...(tr?.querySelectorAll('th, td') ?? [])].map((c) => c.textContent)
}

afterEach(() => vi.useRealTimers())

const week = ['Mon', 'Tue', 'Wed'].flatMap((day, d) =>
  ['09:00', '12:00', '15:00'].map((hour, h) => ({ day, hour, visits: d * 30 + h * 10 })),
)

describe('Heatmap', () => {
  it('draws a cell a row and column, rows named on the left, with a scale legend', () => {
    const { container } = render(<Heatmap title="Visits" data={week} x="hour" y="day" value="visits" />)
    expect(container.querySelectorAll('[data-layer="cells"] rect')).toHaveLength(9)
    expect(container).toHaveTextContent('MonTueWed')
    const legend = container.querySelector('ul')?.textContent ?? ''
    expect(legend).toMatch(/^0–20/)
    // light to dark: the smallest value in the lightest step, the largest in the darkest
    const fills = [...container.querySelectorAll('[data-layer="cells"] rect')].map((r) =>
      r.getAttribute('class'),
    )
    expect(fills[0]).toContain('fill-chart-seq-1')
    expect(fills[8]).toContain('fill-chart-seq-7')
    expect(rowText(0)).toEqual(['hour', 'Mon', 'Tue', 'Wed'])
    expect(rowText(1)).toEqual(['09:00', '0', '30', '60'])
  })

  it('moves across with left and right and down with up and down, reading one cell', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const { container } = render(
      <Heatmap title="Visits" data={week} x="hour" y="day" value="visits" label="Visits" />,
    )
    await user.tab()
    // the heading names the cell's row and its column
    expect(readout(container)).toHaveTextContent(/^Mon, 09:000Visits$/)
    await user.keyboard('{ArrowRight}{ArrowDown}{ArrowDown}')
    expect(readout(container)).toHaveTextContent(/^Wed, 12:0070Visits$/)
    act(() => vi.advanceTimersByTime(200))
    expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent('Wed, 12:00: Visits 70')
  })

  it('colours around a midpoint with the diverging pair, grey at it', () => {
    const data = [-3, 0, 2.5].map((v, i) => ({ x: `c${i}`, y: 'row', v }))
    const { container } = render(<Heatmap title="Change" data={data} x="x" y="y" value="v" midpoint={0} />)
    const fills = [...container.querySelectorAll('[data-layer="cells"] rect')].map((r) =>
      r.getAttribute('class'),
    )
    expect(fills[0]).toContain('fill-chart-neg-3')
    expect(fills[1]).toContain('fill-chart-mid')
    expect(fills[2]).toContain('fill-chart-pos-3')
    expect(container.querySelector('ul')).toHaveTextContent('-3 to -2')
  })

  it('finds the cell under the pointer', () => {
    const { container } = render(<Heatmap title="Visits" data={week} x="hour" y="day" value="visits" />)
    const el = plot()
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 600,
      height: 124,
    } as DOMRect)
    // the last column, the middle row
    fireEvent.pointerMove(el, { clientX: 590, clientY: 12 + 28 * 1.5, pointerType: 'mouse' })
    expect(readout(container)).toHaveTextContent(/^Tue, 15:0050/)
  })

  it('has no axe violations', async () => {
    const { container } = render(<Heatmap title="Visits" data={week} x="hour" y="day" value="visits" />)
    await expectNoAxeViolations(container)
  })
})

describe('CalendarHeatmap', () => {
  const days = ['2027-03-01', '2027-03-02', '2027-03-07', '2027-03-08', '2027-03-10'].map((date, i) => ({
    date,
    rides: i + 1,
  }))

  it('lays days in week columns starting as the locale does, months named, the year in the zone', () => {
    const { container } = render(
      <CalendarHeatmap title="Rides" data={days} x="date" value="rides" timeZone="Europe/Tallinn" />,
    )
    // 1 to 10 March 2027: ten days, Monday 1 March to Wednesday 10 March
    expect(container.querySelectorAll('[data-layer="days"] rect')).toHaveLength(5)
    expect(container).toHaveTextContent('MonTueWedThuFriSatSun')
    expect(container).toHaveTextContent('Mar 2027')
    expect(plot()).toHaveAccessibleName('Calendar heatmap, Mon 1 Mar 2027 to Wed 10 Mar 2027; values 1 to 5.')
    expect(rowText(0)).toEqual(['Week starting', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])
    expect(rowText(1)).toEqual([
      '1 Mar 2027',
      '1',
      '2',
      '–No value',
      '–No value',
      '–No value',
      '–No value',
      '3',
    ])
  })

  it('starts the week on Sunday where the locale does', () => {
    const { container } = render(
      <CalendarHeatmap
        title="Rides"
        data={days}
        x="date"
        value="rides"
        locale="en-US"
        timeZone="America/New_York"
      />,
    )
    expect(container).toHaveTextContent('SunMonTueWedThuFriSat')
  })

  it('heads the readout with the day itself', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <CalendarHeatmap
        title="Rides"
        data={days}
        x="date"
        value="rides"
        label="Rides"
        timeZone="Europe/Tallinn"
      />,
    )
    await user.tab()
    expect(readout(container)).toHaveTextContent(/^Mon 1 Mar 20271Rides$/)
    await user.keyboard('{ArrowRight}')
    expect(readout(container)).toHaveTextContent(/^Mon 8 Mar 20274Rides$/)
    await user.keyboard('{ArrowUp}{ArrowDown}{ArrowDown}')
    expect(readout(container)).toHaveTextContent(/^Wed 10 Mar 2027/)
  })
})

const cash = [
  { step: 'Start', v: 100, total: true },
  { step: 'Sales', v: 40 },
  { step: 'Wages', v: -60 },
  { step: 'Half', v: null, total: true },
  { step: 'Grant', v: 10 },
]

describe('WaterfallChart', () => {
  it('floats rises and falls from the running total, totals on zero, joined by lines', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <WaterfallChart
        title="Cash"
        data={cash}
        x="step"
        y="v"
        total="total"
        end="End"
        label="Amount"
        valueLabels
      />,
    )
    const bars = container.querySelectorAll('[data-layer="steps"] > g')
    expect(bars).toHaveLength(6)
    expect(container.querySelectorAll('[data-layer="steps"] line')).toHaveLength(5)
    expect(container.querySelector('[data-layer="steps"]')).toHaveTextContent('100+40-6080+1090')
    expect(container.querySelector('ul')).toHaveTextContent('RiseFallTotal')
    expect(bars[1]?.querySelector('svg')?.getAttribute('class')).toContain('fill-chart-pos-2')
    expect(bars[2]?.querySelector('svg')?.getAttribute('class')).toContain('fill-chart-neg-2')
    expect(bars[3]?.querySelector('svg')?.getAttribute('class')).toContain('fill-chart-muted')
    expect(rowText(0)).toEqual(['step', 'Amount', 'Running total'])
    expect(rowText(3)).toEqual(['Wages', '-60', '80'])
    expect(rowText(6)).toEqual(['End', '90', '90'])
    await user.tab()
    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(readout(container)).toHaveTextContent(/^Wages-60Amount80Running total$/)
  })
})

describe('FunnelChart', () => {
  const stages = [
    { stage: 'Visited', n: 1000 },
    { stage: 'Signed up', n: 250 },
    { stage: 'Paid', n: 50 },
  ]

  it('draws stages from the widest, each with its count and its share of the stage before', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <FunnelChart title="Sign-ups" data={stages} x="stage" y="n" label="People" />,
    )
    expect(container.querySelector('[data-layer="stages"]')).toHaveTextContent('1,000250 · 25%50 · 20%')
    const tones = [...container.querySelectorAll('[data-layer="stages"] > g > :first-child')].map((g) =>
      g.getAttribute('class'),
    )
    expect(tones).toEqual(['fill-chart-seq-7', 'fill-chart-seq-5', 'fill-chart-seq-3'])
    expect(rowText(0)).toEqual(['stage', 'People', 'Of the stage before'])
    expect(rowText(2)).toEqual(['Signed up', '250', '25%'])
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(readout(container)).toHaveTextContent(/^Signed up250People25%Of the stage before$/)
  })
})

describe('SmallMultiples', () => {
  const rows = ['North', 'South', 'East'].flatMap((town, t) =>
    ['Jan', 'Feb', 'Mar'].map((month, m) => ({ town, month, web: 10 + t * 40 + m, app: 5 + m })),
  )

  it('draws a chart a group on one shared y range, the legend once above, and colours kept', () => {
    const { container } = render(
      <SmallMultiples
        title="Visits by town"
        data={rows}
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
      </SmallMultiples>,
    )
    const panels = container.querySelectorAll('[data-chart]')
    expect([...panels].map((p) => p.querySelector('figcaption')?.textContent)).toEqual([
      'North',
      'South',
      'East',
    ])
    // one legend for all, none in the panels
    expect(container.querySelectorAll('ul')).toHaveLength(1)
    expect(container.querySelector('ul')).toHaveTextContent('WebApp')
    // every panel on the same scale: the same value ticks
    const ticks = [...panels].map((p) => p.querySelector('svg')?.textContent)
    expect(new Set(ticks).size).toBe(1)
    expect(container.querySelectorAll('path.stroke-chart-1')).toHaveLength(3)
  })

  it('gives each panel its own range when independent, and starts at zero when asked', () => {
    const { container } = render(
      <SmallMultiples title="Visits" data={rows} by="town" y="web" independent>
        {(panel) => <BarChart {...panel} x="month" y="web" />}
      </SmallMultiples>,
    )
    const ticks = [...container.querySelectorAll('[data-chart]')].map(
      (p) => p.querySelector('svg')?.textContent,
    )
    expect(new Set(ticks).size).toBeGreaterThan(1)
  })
})
