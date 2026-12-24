import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { BoxPlot } from './BoxPlot.js'
import { DonutChart } from './DonutChart.js'
import { Histogram } from './Histogram.js'
import { PieChart } from './PieChart.js'
import { ScatterChart } from './ScatterChart.js'
import { StripPlot } from './StripPlot.js'

const plot = () => screen.getByRole('application')
const readout = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('div[aria-hidden="true"].absolute')
const table = () => screen.getByRole('table', { hidden: true })
const cells = (row: number) =>
  within(table()).getAllByRole('row', { hidden: true })[row]?.querySelectorAll('th, td') ?? []
const rowText = (row: number) => [...cells(row)].map((c) => c.textContent)

afterEach(() => vi.useRealTimers())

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

describe('PieChart and DonutChart', () => {
  it('draws six parts largest first and folds the rest into "Other", named with their shares', () => {
    const { container } = render(
      <PieChart title="Ways to work" data={commute} x="way" y="people" label="People" />,
    )
    expect(container.querySelectorAll('[data-layer="arcs"] path')).toHaveLength(7)
    expect(plot()).toHaveAccessibleName(
      'Pie chart: Bicycle 31%, Bus 24%, Walking 17%, Car 14%, Tram 8%, Train 3.8%, Other 2.3%',
    )
    expect(plot()).toHaveAccessibleDescription(/^Other: Ferry, Scooter\./)
    const legend = container.querySelector('ul')
    expect(legend).toHaveTextContent('Bicycle')
    expect(legend).toHaveTextContent('Other')
    expect(rowText(0)).toEqual(['way', 'People'])
    expect(rowText(1)).toEqual(['Bicycle', '31% · 3,120'])
    expect(rowText(7)).toEqual(['Other', '2.3% · 235'])
  })

  it('folds nothing when only one part would go into "Other", and draws no part of zero or less', () => {
    const data = [...commute.slice(0, 7), { way: 'Skates', people: 0 }, { way: 'Error', people: -4 }]
    const { container } = render(<PieChart title="Ways" data={data} x="way" y="people" />)
    expect(container.querySelectorAll('[data-layer="arcs"] path')).toHaveLength(7)
    expect(plot()).not.toHaveAccessibleName(/Other/)
    // in the table, not on the pie
    expect(rowText(9)).toEqual(['Error', '-4'])
  })

  it('puts a share that has no room on its slice beside it, or in the legend', () => {
    const { container } = render(<PieChart title="Ways" data={commute} x="way" y="people" maxParts={7} />)
    const inside = [...container.querySelectorAll('[data-layer="arcs"] text')].map((t) => t.textContent)
    const legend = container.querySelector('ul')?.textContent ?? ''
    // every share is printed once, on the pie or in the legend
    for (const share of ['31%', '24%', '17%', '14%', '8%', '3.8%', '1.4%', '0.9%'])
      expect(inside.filter((t) => t === share).length + (legend.includes(share) ? 1 : 0)).toBe(1)
  })

  it('steps through the slices with every arrow key, the readout in the slice colour', async () => {
    const user = userEvent.setup()
    const { container } = render(<PieChart title="Ways" data={commute} x="way" y="people" label="People" />)
    await user.tab()
    expect(readout(container)).toHaveTextContent(/^Bicycle31% · 3,120People$/)
    expect(readout(container)?.querySelector('.bg-chart-1')).not.toBeNull()
    await user.keyboard('{ArrowDown}{ArrowRight}')
    expect(readout(container)).toHaveTextContent(/^Walking/)
    await user.keyboard('{ArrowUp}')
    expect(readout(container)).toHaveTextContent(/^Bus/)
    await user.keyboard('{End}')
    expect(readout(container)).toHaveTextContent(/^Other/)
    expect(readout(container)?.querySelector('.bg-chart-muted')).not.toBeNull()
  })

  it('finds the slice under the pointer', () => {
    const { container } = render(<PieChart title="Ways" data={commute} x="way" y="people" />)
    const el = plot()
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 640,
      height: 240,
    } as DOMRect)
    // Walking runs from 55% to 72% of the way round from 12 o'clock; its middle is at 63%
    fireEvent.pointerMove(el, { clientX: 276, clientY: 161, pointerType: 'mouse' })
    expect(readout(container)).toHaveTextContent(/^Walking/)
    // just past 6 o'clock, still in Bus (31% to 55%)
    fireEvent.pointerMove(el, { clientX: 310, clientY: 200, pointerType: 'mouse' })
    expect(readout(container)).toHaveTextContent(/^Bus/)
  })

  it('shows the total in a donut, and tells screen readers', () => {
    const { container } = render(
      <DonutChart title="Power" data={commute.slice(0, 3)} x="way" y="people" total totalLabel="All trips" />,
    )
    expect(container.querySelector('[data-layer="arcs"]')).toHaveTextContent('7,310All trips')
    expect(plot()).toHaveAccessibleName(/^Donut chart: Bicycle 43%/)
    expect(plot()).toHaveAccessibleDescription(/^All trips: 7,310\./)
  })

  it('has no axe violations', async () => {
    const { container } = render(<DonutChart title="Ways" data={commute} x="way" y="people" total />)
    await expectNoAxeViolations(container)
  })
})

const flats = [
  { flat: 'Flat 1', district: 'Lindmere', area: 40, rent: 700, people: 2 },
  { flat: 'Flat 2', district: 'Varsby', area: 55, rent: 760, people: 3 },
  { flat: 'Flat 3', district: 'Lindmere', area: 30, rent: 560, people: 1 },
  { flat: 'Flat 4', district: 'Varsby', area: 70, rent: 980, people: 4 },
  { flat: 'Flat 5', district: 'Lindmere', area: 80, rent: 1240, people: 8 },
]

describe('ScatterChart', () => {
  it('draws a point a row and lists every row in the table, with its name and group', () => {
    const { container } = render(
      <ScatterChart
        title="Rent and space"
        data={flats}
        x="area"
        xLabel="Floor space"
        y="rent"
        label="Rent"
        seriesBy="district"
        name="flat"
        nameLabel="Flat"
      />,
    )
    expect(container.querySelectorAll('[data-layer="points"] circle')).toHaveLength(5)
    expect(container.querySelector('ul')).toHaveTextContent('LindmereVarsby')
    expect(rowText(0)).toEqual(['Flat', 'Series', 'Floor space', 'Value'])
    expect(rowText(1)).toEqual(['Flat 1', 'Lindmere', '40', '700'])
    // both axes named
    expect(container).toHaveTextContent('Rent')
    expect(container.querySelector('p.text-right')).toHaveTextContent('Floor space')
  })

  it('steps through a group by x, and to the nearest point of the next group with up and down', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    const { container } = render(
      <ScatterChart
        title="Rent"
        data={flats}
        x="area"
        xLabel="Floor space"
        y="rent"
        seriesBy="district"
        name="flat"
      />,
    )
    await user.tab()
    // Lindmere's smallest flat first
    expect(readout(container)).toHaveTextContent(/^Flat 330Floor space560Lindmere$/)
    await user.keyboard('{ArrowRight}')
    expect(readout(container)).toHaveTextContent(/^Flat 1/)
    await user.keyboard('{ArrowDown}')
    // Varsby's flat nearest 40 m²
    expect(readout(container)).toHaveTextContent(/^Flat 2/)
    act(() => vi.advanceTimersByTime(200))
    expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent(
      'Flat 2: Varsby 760; Floor space 55',
    )
    await user.keyboard('{End}')
    expect(readout(container)).toHaveTextContent(/^Flat 4/)
    await user.keyboard('{ArrowDown}')
    expect(readout(container)).toHaveTextContent(/^Flat 4/)
  })

  it('sizes bubbles by area, with a key, and the size in the readout and table', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <ScatterChart
        title="Rent"
        data={flats}
        x="area"
        y="rent"
        size="people"
        sizeLabel="People"
        name="flat"
      />,
    )
    const radii = [...container.querySelectorAll('[data-layer="points"] circle')].map((c) =>
      Number(c.getAttribute('r')),
    )
    expect(Math.max(...radii)).toBe(20)
    // area follows the value: 2 people is a quarter of 8, so half the radius
    expect(radii).toContain(10)
    expect(plot()).toHaveAccessibleName(/^Bubble chart/)
    expect(container.querySelector('ul')).toHaveTextContent('People82')
    expect(rowText(0)).toEqual(['Name', 'area', 'Value', 'People'])
    await user.tab()
    expect(readout(container)).toHaveTextContent(/^Flat 330area560Value1People$/)
  })

  it('fits a least-squares line a group and tells screen readers where it runs', () => {
    const { container } = render(
      <ScatterChart title="Rent" data={flats} x="area" y="rent" seriesBy="district" trend />,
    )
    expect(container.querySelectorAll('[data-trend]')).toHaveLength(2)
    expect(plot()).toHaveAccessibleDescription(
      /^Lindmere trend: from 562 to 1,240\. Varsby trend: from 760 to 980\./,
    )
  })

  it('colours three groups and folds the rest into "Other"', () => {
    const data = ['A', 'B', 'C', 'D', 'E'].map((g, i) => ({ g, x: i, y: i }))
    const { container } = render(<ScatterChart title="Groups" data={data} x="x" y="y" seriesBy="g" />)
    expect(container.querySelector('ul')).toHaveTextContent('ABCOther')
    expect(container.querySelectorAll('[data-layer="points"] circle.fill-chart-muted')).toHaveLength(2)
  })

  it('finds the point under the pointer', () => {
    const { container } = render(<ScatterChart title="Rent" data={flats} x="area" y="rent" name="flat" />)
    const el = plot()
    const svg = container.querySelector('[data-layer="points"] circle') as SVGCircleElement
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 1000,
      height: 300,
    } as DOMRect)
    const fx = Number.parseFloat(svg.getAttribute('cx') ?? '0') / 100
    const cy = Number(svg.getAttribute('cy'))
    fireEvent.pointerMove(el, { clientX: fx * 1000 + 3, clientY: cy - 2, pointerType: 'mouse' })
    expect(readout(container)).toHaveTextContent(/^Flat 1/)
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <ScatterChart title="Rent" data={flats} x="area" y="rent" seriesBy="district" size="people" trend />,
    )
    await expectNoAxeViolations(container)
  })
})

describe('Histogram', () => {
  const values = [1, 2, 2, 3, 7].map((v, i) => ({ v, group: i % 2 ? 'Odd' : 'Even' }))

  it('counts values into bins of a set width, written as ranges', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Histogram title="Spread" data={values} value="v" valueLabel="Minutes" binWidth={2} />,
    )
    expect(rowText(0)).toEqual(['Minutes', 'Count'])
    expect([1, 2, 3, 4].map((r) => rowText(r))).toEqual([
      ['0–2', '1'],
      ['2–4', '3'],
      ['4–6', '0'],
      ['6–8', '1'],
    ])
    expect(container).toHaveTextContent('Count')
    expect(container.querySelector('p.text-right')).toHaveTextContent('Minutes')
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(readout(container)).toHaveTextContent(/^2–43Count$/)
  })

  it('draws shares, and overlays groups as outlines', () => {
    const { container } = render(
      <Histogram title="Spread" data={values} value="v" seriesBy="group" binWidth={2} share />,
    )
    expect(rowText(0)).toEqual(['v', 'Even', 'Odd'])
    // Even holds 1, 2 and 7: a third in the first bin
    expect(rowText(1)).toEqual(['0–2', '33.3% · 1', '0'])
    expect(container.querySelectorAll('[data-layer="bins"] path[fill="none"]')).toHaveLength(2)
    expect(container).toHaveTextContent('Share')
  })
})

const waits = [
  ...[3, 8, 10, 12, 12, 14, 15, 16, 18, 22, 60].map((minutes) => ({ clinic: 'Lindmere', minutes })),
  ...[9, 11, 13, 15, 17].map((minutes) => ({ clinic: 'Varsby', minutes })),
]

describe('BoxPlot', () => {
  it('lists each box’s numbers in the table and the readout', async () => {
    const user = userEvent.setup()
    const { container } = render(<BoxPlot title="Waits" data={waits} x="clinic" y="minutes" />)
    expect(rowText(0)).toEqual([
      'clinic',
      'Median',
      'Lowest (within 1.5 × IQR)',
      'Lower quartile',
      'Upper quartile',
      'Highest (within 1.5 × IQR)',
      'Outliers',
      'Count',
    ])
    expect(rowText(1)).toEqual(['Lindmere', '14', '3', '11', '17', '22', '1', '11'])
    expect(container.querySelectorAll('[data-layer="boxes"] circle')).toHaveLength(1)
    expect(plot()).toHaveAccessibleDescription(/^Lindmere, outliers: 60\./)
    await user.tab()
    expect(readout(container)).toHaveTextContent(
      /^Lindmere14Median17Upper quartile11Lower quartile22Highest \(within 1\.5 × IQR\)3Lowest \(within 1\.5 × IQR\)1Outliers$/,
    )
  })

  it('adds every value as a dot when asked', () => {
    const { container } = render(<BoxPlot title="Waits" data={waits} x="clinic" y="minutes" points />)
    expect(container.querySelectorAll('[data-layer="boxes"] circle')).toHaveLength(waits.length)
  })
})

describe('StripPlot', () => {
  const scores = [70, 70, 70, 71, 85, 62].map((score, i) => ({
    group: i < 4 ? '7A' : '7B',
    pupil: `Pupil ${i + 1}`,
    term: i % 2 ? 'Spring' : 'Autumn',
    score,
  }))

  it('draws a dot a row, spread sideways so none overlap, the same every time', () => {
    const { container, unmount } = render(
      <StripPlot title="Scores" data={scores} x="group" y="score" name="pupil" />,
    )
    const read = () =>
      [...container.querySelectorAll('[data-layer="strip"] svg')].map((col) =>
        [...col.querySelectorAll('circle')].map((c) => [
          Number(c.getAttribute('cx')),
          Number(c.getAttribute('cy')),
        ]),
      )
    const first = read()
    for (const col of first)
      for (let i = 0; i < col.length; i++)
        for (let j = i + 1; j < col.length; j++) {
          const [a, b] = [col[i] as number[], col[j] as number[]]
          expect(
            Math.hypot((a[0] as number) - (b[0] as number), (a[1] as number) - (b[1] as number)),
          ).toBeGreaterThanOrEqual(8)
        }
    unmount()
    const again = render(<StripPlot title="Scores" data={scores} x="group" y="score" name="pupil" />)
    expect(
      [...again.container.querySelectorAll('[data-layer="strip"] circle')].map((c) => c.getAttribute('cx')),
    ).toEqual(first.flat().map(([x]) => String(x)))
  })

  it('steps through each category from the lowest value, and between groups with up and down', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <StripPlot title="Scores" data={scores} x="group" y="score" seriesBy="term" name="pupil" />,
    )
    expect(rowText(0)).toEqual(['Name', 'Series', 'group', 'Value'])
    await user.tab()
    // Autumn: pupils 1, 3 (7A, 70 and 70), then 5 (7B, 85)
    expect(readout(container)).toHaveTextContent(/^Pupil 17Agroup70Autumn$/)
    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(readout(container)).toHaveTextContent(/^Pupil 5/)
    await user.keyboard('{ArrowDown}')
    expect(readout(container)).toHaveTextContent(/^Pupil 6/)
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <StripPlot title="Scores" data={scores} x="group" y="score" seriesBy="term" />,
    )
    await expectNoAxeViolations(container)
  })
})
