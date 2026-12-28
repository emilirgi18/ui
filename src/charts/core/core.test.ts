import { describe, expect, it } from 'vitest'
import { binCounts, bins } from './bins.js'
import { dayOf, daysBetween, weekdayNames } from './calendar.js'
import { csvCell, toCsv } from './csv.js'
import { axisFormatter, hourOptions, numberFormatter, timeTickText } from './format.js'
import { arcPath, linePath, num, runs } from './paths.js'
import { Nearest } from './nearest.js'
import { rebase } from './rebase.js'
import { trimRows } from './rolling.js'
import { assignSlots, detectX, foldSeries, parseTime, seriesFrom, toX, xValues } from './rows.js'
import { bandScale, linearScale, logScale } from './scale.js'
import { divergingTones, stack } from './stack.js'
import { boxStats, leastSquares, quantile, swarm } from './stats.js'
import { summary } from './summary.js'
import { textWidth, truncate } from './text.js'
import { perCell, perColumn } from './thin.js'
import { linearTicks, logTicks, niceDomain, niceLogDomain, niceStep } from './ticks.js'
import { allMidnight, timeTicks } from './time.js'
import type { Series } from './types.js'

const local = (t: number, zone: string) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(t)

describe('nice ticks', () => {
  it('steps by 1, 2 or 5 × 10^k', () => {
    expect(niceStep(100, 5)).toBe(20)
    expect(niceStep(1, 5)).toBe(0.2)
    expect(niceStep(7, 5)).toBe(1)
    expect(niceStep(0.03, 3)).toBe(0.01)
    expect(niceStep(0, 5)).toBe(1)
  })

  it('writes decimal ticks without float noise', () => {
    expect(linearTicks(0, 1, 10)).toEqual([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1])
    expect(linearTicks(0.1, 0.35, 5)).toEqual([0.1, 0.15, 0.2, 0.25, 0.3, 0.35])
    expect(linearTicks(-3, 7, 5)).toEqual([-2, 0, 2, 4, 6])
  })

  it('rounds domains out at awkward ranges', () => {
    expect(niceDomain(3, 97, 5)).toEqual([0, 100])
    expect(niceDomain(-0.37, 1.2, 5)).toEqual([-0.4, 1.2])
    expect(niceDomain(-42, 82, 5)).toEqual([-60, 100])
    expect(niceDomain(1234567, 9876543, 5)).toEqual([0, 10000000])
    expect(niceDomain(0.00012, 0.00098, 4)).toEqual([0, 0.001])
    expect(niceDomain(-80, -5, 5)).toEqual([-80, 0])
  })

  it('widens a single value to include zero', () => {
    expect(niceDomain(50, 50, 5)).toEqual([0, 50])
    expect(niceDomain(-7, -7, 5)).toEqual([-7, 0])
    expect(niceDomain(0, 0, 5)).toEqual([0, 1])
  })

  it('gives log ticks at powers of ten, with 2 and 5 over few decades', () => {
    expect(logTicks(1, 1000000)).toEqual([1, 10, 100, 1000, 10000, 100000, 1000000])
    expect(logTicks(1, 100)).toEqual([1, 2, 5, 10, 20, 50, 100])
    expect(niceLogDomain(3, 870)).toEqual([1, 1000])
    expect(logTicks(0, 10)).toEqual([])
  })
})

describe('time ticks in a time zone', () => {
  const day = 864e5

  it('puts daily ticks at local midnight across both daylight-saving changes in Tallinn', () => {
    const zone = 'Europe/Tallinn'
    for (const [from, to] of [
      [Date.UTC(2027, 2, 25), Date.UTC(2027, 2, 31)],
      [Date.UTC(2027, 9, 28), Date.UTC(2027, 10, 3)],
    ] as const) {
      const { ticks, unit } = timeTicks(from, to, 7, zone, 'en-GB')
      expect(unit).toBe('day')
      expect(ticks.length).toBeGreaterThanOrEqual(5)
      for (const t of ticks) expect(local(t, zone)).toMatch(/, 00:00$/)
      const days = ticks.map((t) => local(t, zone).slice(0, 10))
      expect(new Set(days).size).toBe(days.length)
      // one day is 23 or 25 hours long across the change
      const lengths = ticks.slice(1).map((t, i) => (t - (ticks[i] as number)) / 36e5)
      expect(lengths.some((h) => h === 23 || h === 25)).toBe(true)
    }
  })

  it('puts hourly ticks on local hours in New York, with no repeat when clocks go back', () => {
    const zone = 'America/New_York'
    const back = timeTicks(Date.UTC(2027, 10, 7, 3), Date.UTC(2027, 10, 7, 9), 8, zone, 'en-US')
    expect(back.unit).toBe('hour')
    expect(new Set(back.ticks).size).toBe(back.ticks.length)
    for (const t of back.ticks) expect(local(t, zone)).toMatch(/:00$/)
    const forward = timeTicks(Date.UTC(2027, 2, 14, 5), Date.UTC(2027, 2, 14, 10), 6, zone, 'en-US')
    const hours = forward.ticks.map((t) => local(t, zone).slice(-5))
    expect(hours).not.toContain('02:00')
    expect(hours).toContain('03:00')
  })

  it('steps months, quarters and years at their starts', () => {
    const months = timeTicks(Date.UTC(2027, 0, 1), Date.UTC(2027, 11, 31), 12, 'UTC', 'en-GB')
    expect(months.unit).toBe('month')
    expect(months.ticks).toHaveLength(12)
    const years = timeTicks(Date.UTC(2000, 0, 1), Date.UTC(2030, 0, 1), 6, 'UTC', 'en-GB')
    expect(years.unit).toBe('year')
    expect(years.ticks.map((t) => new Date(t).getUTCFullYear())).toEqual([
      2000, 2005, 2010, 2015, 2020, 2025, 2030,
    ])
  })

  it('starts weeks as the locale starts them', () => {
    const span: [number, number] = [Date.UTC(2027, 0, 1), Date.UTC(2027, 1, 20)]
    const gb = timeTicks(...span, 8, 'UTC', 'en-GB')
    const us = timeTicks(...span, 8, 'UTC', 'en-US')
    expect(gb.unit).toBe('week')
    expect(new Date(gb.ticks[0] as number).getUTCDay()).toBe(1)
    expect(new Date(us.ticks[0] as number).getUTCDay()).toBe(0)
  })

  it('knows daily data, and reads zone-less dates in the chart zone', () => {
    const t = parseTime('2027-03-28', 'Europe/Tallinn')
    expect(local(t, 'Europe/Tallinn')).toBe('28/03/2027, 00:00')
    expect(parseTime('2027-03-28T12:00:00Z', 'Europe/Tallinn')).toBe(Date.UTC(2027, 2, 28, 12))
    expect(parseTime('2027-03', 'UTC')).toBe(Date.UTC(2027, 2, 1))
    expect(parseTime('soon', 'UTC')).toBeNaN()
    // the clocks go forward that night: the next midnight is 23 hours on
    expect(allMidnight([t, parseTime('2027-03-29', 'Europe/Tallinn')], 'Europe/Tallinn')).toBe(true)
    expect(allMidnight([t, t + day], 'Europe/Tallinn')).toBe(false)
    expect(allMidnight([t + 36e5], 'Europe/Tallinn')).toBe(false)
  })

  it('names ticks by their step, with the year where it changes', () => {
    const jan = Date.UTC(2027, 0, 1)
    const dec = Date.UTC(2026, 11, 1)
    expect(timeTickText(jan, dec, 'month', 'en-GB', 'UTC')).toBe('Jan 2027')
    expect(timeTickText(Date.UTC(2027, 1, 1), jan, 'month', 'en-GB', 'UTC')).toBe('Feb')
    expect(timeTickText(Date.UTC(2027, 1, 1, 6), Date.UTC(2027, 1, 1), 'hour', 'en-GB', 'UTC')).toBe('06:00')
    expect(timeTickText(Date.UTC(2027, 1, 1, 6), Date.UTC(2027, 1, 1), 'hour', 'en-US', 'UTC')).toBe(
      '6:00 AM',
    )
  })

  it('writes 24-hour times with a 2-digit hour, which every engine agrees on', () => {
    expect(hourOptions('en-GB', 'UTC')).toMatchObject({ hour: '2-digit' })
    expect(hourOptions('de', 'Europe/Berlin')).toMatchObject({ hour: '2-digit' })
    expect(hourOptions('en-US', 'UTC')).toMatchObject({ hour: 'numeric' })
  })
})

describe('scales', () => {
  it('maps linear and log domains onto a range, and back', () => {
    const s = linearScale([0, 100], [280, 12])
    expect(s.map(0)).toBe(280)
    expect(s.map(100)).toBe(12)
    expect(s.invert(146)).toBe(50)
    const l = logScale([1, 1000], [0, 1])
    expect(l.map(10)).toBeCloseTo(1 / 3)
    expect(l.map(0)).toBeNaN()
  })

  it('gives bands with padding, and finds the band under a position', () => {
    const b = bandScale(['a', 'b', 'c', 'd'], [0, 1], 0.2, 0.1)
    expect(b.bandwidth).toBeGreaterThan(0)
    expect(b.centre('a')).toBeLessThan(b.centre('b'))
    expect(b.invert(b.centre('c'))).toBe('c')
    expect(b.invert(-1)).toBe('a')
    expect(b.invert(2)).toBe('d')
    expect(b.index('zz')).toBe(-1)
  })
})

describe('rows to series', () => {
  const rows = [
    { month: 'Jan', north: 10, south: 4 },
    { month: 'Feb', north: null, south: 6 },
    { month: 'Mar', north: Number.NaN, south: '7' },
    { month: 'Jan', north: 5, south: 1 },
  ]

  it('reads wide rows into one series a field, with repeated x summed and gaps kept', () => {
    const series = seriesFrom({
      data: rows,
      x: 'month',
      xKind: 'band',
      timeZone: 'UTC',
      y: ['north', 'south'],
    })
    expect(series.map((s) => s.key)).toEqual(['north', 'south'])
    expect(series[0]?.points.map((p) => [p.x, p.y])).toEqual([
      ['Jan', 15],
      ['Feb', null],
      ['Mar', null],
    ])
    // a numeric string is not a number
    expect(series[1]?.points.map((p) => p.y)).toEqual([5, 6, null])
  })

  it('combines repeated x as asked', () => {
    const at = (aggregate: 'mean' | 'min' | 'max' | 'last') =>
      seriesFrom({ data: rows, x: 'month', xKind: 'band', timeZone: 'UTC', y: 'north', aggregate })[0]
        ?.points[0]?.y
    expect(at('mean')).toBe(7.5)
    expect(at('min')).toBe(5)
    expect(at('max')).toBe(10)
    expect(at('last')).toBe(5)
  })

  it('splits long rows by a field and sorts time', () => {
    const long = [
      { day: '2027-01-02', shop: 'Tartu', sales: 3 },
      { day: '2027-01-01', shop: 'Tartu', sales: 2 },
      { day: '2027-01-01', shop: 'Pärnu', sales: 5 },
    ]
    expect(detectX(long.map((r) => r.day))).toBe('time')
    const series = seriesFrom({
      data: long,
      x: 'day',
      xKind: 'time',
      timeZone: 'UTC',
      y: 'sales',
      seriesBy: 'shop',
    })
    expect(series.map((s) => s.key)).toEqual(['Tartu', 'Pärnu'])
    expect(series[0]?.points.map((p) => p.y)).toEqual([2, 3])
    expect(xValues(series, 'time')).toEqual([Date.UTC(2027, 0, 1), Date.UTC(2027, 0, 2)])
  })

  it('places x by its kind, dropping what can not be placed', () => {
    expect(toX(new Date(Date.UTC(2027, 0, 1)), 'time', 'UTC')).toBe(Date.UTC(2027, 0, 1))
    expect(toX('x', 'linear', 'UTC')).toBeNull()
    expect(toX(0, 'log', 'UTC')).toBeNull()
    expect(toX(undefined, 'band', 'UTC')).toBeNull()
    expect(toX(3, 'band', 'UTC')).toBe(3)
  })

  it('folds past the most series into "Other", by size, summed per x', () => {
    const many = Array.from({ length: 10 }, (_, i) => ({ k: `s${i}`, v: i + 1 }))
    const series = seriesFrom({
      data: many,
      x: () => 'all',
      xKind: 'band',
      timeZone: 'UTC',
      y: 'v',
      seriesBy: 'k',
    })
    const folded = foldSeries(series, 8, 'Other')
    expect(folded).toHaveLength(8)
    expect(folded.map((s) => s.key)).toEqual(['s3', 's4', 's5', 's6', 's7', 's8', 's9', '__other'])
    expect(folded[7]?.points[0]?.y).toBe(1 + 2 + 3)
  })

  it('keeps a series in its colour when others are filtered out, and greys all but the highlight', () => {
    const s = (key: string): Series => ({ key, label: key, slot: 1, points: [] })
    const all = assignSlots([s('a'), s('b'), s('c')], { c: 5 })
    expect(all.map((x) => x.slot)).toEqual([1, 2, 5])
    expect(assignSlots([s('a'), s('c')], { a: 1, b: 2, c: 5 }).map((x) => x.slot)).toEqual([1, 5])
    expect(assignSlots([s('a'), s('b')], {}, 'b').map((x) => x.slot)).toEqual([0, 2])
  })

  it('keeps the colour a series asks for when its key is also an object method', () => {
    const own = (key: string, wanted: number): Series => ({ key, label: key, slot: 1, wanted, points: [] })
    const slots = assignSlots([own('constructor', 4), own('toString', 6), own('__proto__', 3)])
    expect(slots.map((x) => x.slot)).toEqual([4, 6, 3])
  })
})

describe('index', () => {
  const series = (key: string, values: (number | null)[]): Series => ({
    key,
    label: key,
    slot: 1,
    points: values.map((v, i) => ({ x: i, y: v, value: v, row: i })),
  })

  it('draws each series as a share of its first value', () => {
    const { series: out, dropped } = rebase([series('a', [50, 75, 100]), series('b', [null, 4, 2])])
    expect(out[0]?.points.map((p) => p.y)).toEqual([100, 150, 200])
    // a gap at the start: the first value there is
    expect(out[1]?.points.map((p) => p.y)).toEqual([null, 100, 50])
    expect(dropped).toEqual([])
    expect(out[0]?.points[1]?.value).toBe(75)
  })

  it('indexes from a chosen x and to another base', () => {
    const { series: out } = rebase([series('a', [50, 25, 100])], { at: 1, base: 1 })
    expect(out[0]?.points.map((p) => p.y)).toEqual([2, 1, 4])
  })

  it('leaves out a series whose base is missing, zero or below', () => {
    const { series: out, dropped } = rebase(
      [
        series('zero', [0, 5]),
        series('neg', [-2, 4]),
        series('gap', [3, null]),
        series('none', [null, null]),
      ],
      { at: 1 },
    )
    expect(out.map((s) => s.key)).toEqual(['zero', 'neg'])
    expect(dropped.map((s) => s.key)).toEqual(['gap', 'none'])
    expect(rebase([series('zero', [0, 5])]).dropped.map((s) => s.key)).toEqual(['zero'])
    expect(rebase([series('neg', [-2, 4])]).dropped.map((s) => s.key)).toEqual(['neg'])
  })
})

describe('stacking', () => {
  const s = (key: string, values: number[]): Series => ({
    key,
    label: key,
    slot: 1,
    points: values.map((v, i) => ({ x: i, y: v, value: v, row: i })),
  })

  it('stacks values above zero up and below zero down', () => {
    const { segments, extent } = stack([s('a', [3, -2]), s('b', [4, -1]), s('c', [-1, 5])], [0, 1], 'stacked')
    expect(segments.get('b')?.get(0)).toEqual({ y0: 3, y1: 7 })
    expect(segments.get('c')?.get(0)).toEqual({ y0: -1, y1: 0 })
    expect(segments.get('b')?.get(1)).toEqual({ y0: -3, y1: -2 })
    expect(extent).toEqual([-3, 7])
  })

  it('makes 100% bars of shares', () => {
    const { segments, extent } = stack([s('a', [1]), s('b', [3])], [0], 'percent')
    expect(segments.get('a')?.get(0)).toEqual({ y0: 0, y1: 0.25 })
    expect(segments.get('b')?.get(0)).toEqual({ y0: 0.25, y1: 1 })
    expect(extent).toEqual([0, 1])
  })

  it('centres ordered answers on the neutral middle', () => {
    const { segments } = stack([s('no', [20]), s('meh', [10]), s('yes', [30])], [0], 'diverging')
    expect(segments.get('no')?.get(0)).toEqual({ y0: -25, y1: -5 })
    expect(segments.get('meh')?.get(0)).toEqual({ y0: -5, y1: 5 })
    expect(segments.get('yes')?.get(0)).toEqual({ y0: 5, y1: 35 })
    expect(divergingTones(5)).toEqual([1, 2, 3, 4, 5])
    expect(divergingTones(4)).toEqual([1, 2, 4, 5])
  })
})

describe('paths', () => {
  it('writes coordinates the same everywhere', () => {
    expect(num(0.1 + 0.2)).toBe('0.3')
    expect(num(-0.0001)).toBe('0')
    expect(
      linePath(
        [
          [0, 0],
          [10, 5],
          [20, 0],
        ],
        'step',
      ),
    ).toBe('M0,0H10V5H20V0')
  })

  it('never overshoots a value when smooth', () => {
    const pts = [
      [0, 10],
      [10, 10],
      [20, 50],
      [30, 50],
      [40, 0],
    ] as const
    const d = linePath(pts, 'smooth')
    const ys = [...d.matchAll(/C([^C]+)/g)].flatMap((m) =>
      (m[1] as string)
        .split(',')
        .filter((_, i) => i % 2 === 1)
        .map(Number),
    )
    expect(Math.min(...ys)).toBeGreaterThanOrEqual(0)
    expect(Math.max(...ys)).toBeLessThanOrEqual(50)
  })

  it('splits runs at gaps, or joins across them', () => {
    const items = [1, null, 2, 3, null, null, 4]
    expect(runs(items, (v) => v === null)).toEqual([[1], [2, 3], [4]])
    expect(runs(items, (v) => v === null, true)).toEqual([[1, 2, 3, 4]])
  })

  it('draws a full ring as two arcs', () => {
    expect(arcPath(0, Math.PI * 2, 40, 80)).toMatch(/^M0,-80A80,80/)
  })
})

describe('thinning', () => {
  it('keeps each column’s first, lowest, highest and last point', () => {
    const items = Array.from({ length: 10000 }, (_, i) => ({
      fx: i / 10000,
      y: Math.sin(i) * 100 + (i === 4321 ? 900 : 0),
    }))
    const out = perColumn(
      items,
      (p) => p.fx,
      (p) => p.y,
      100,
    )
    expect(out.length).toBeLessThanOrEqual(400)
    expect(out).toContain(items[4321])
    expect(out[0]).toBe(items[0])
    expect(out[out.length - 1]).toBe(items[9999])
    expect(
      perColumn(
        items.slice(0, 10),
        (p) => p.fx,
        (p) => p.y,
        100,
      ),
    ).toHaveLength(10)
  })

  it('keeps one point per occupied cell', () => {
    const items = [
      { fx: 0.1, y: 10 },
      { fx: 0.1001, y: 10.5 },
      { fx: 0.9, y: 10 },
    ]
    expect(
      perCell(
        items,
        (p) => p.fx,
        (p) => p.y,
        1000,
        3,
      ),
    ).toHaveLength(2)
  })
})

describe('words', () => {
  it('writes axes compact from 10,000, in the series style', () => {
    expect(axisFormatter('en-GB', undefined, [0, 5000])(5000)).toBe('5,000')
    expect(axisFormatter('en-GB', undefined, [0, 20000])(20000)).toMatch(/^20k$/i)
    expect(axisFormatter('en-GB', { style: 'currency', currency: 'EUR' }, [0, 1500000])(1500000)).toMatch(
      /^€1\.5m$/i,
    )
  })

  it('writes a compact currency with no fraction it does not need, as every engine does', () => {
    const euro = axisFormatter('en-GB', { style: 'currency', currency: 'EUR' }, [0, 200000])
    expect(euro(200000)).toMatch(/^€200k$/i)
    expect(euro(1250000)).toMatch(/^€1\.3m$/i)
    // an app's own minimum above one fraction digit no longer throws
    const cents = axisFormatter(
      'en-GB',
      { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 },
      [0, 200000],
    )
    expect(cents(200000)).toMatch(/^€200k$/i)
  })

  it('guards CSV cells a spreadsheet would run', () => {
    expect(csvCell('=SUM(A1)')).toBe("'=SUM(A1)")
    expect(csvCell('+1')).toBe("'+1")
    expect(csvCell('@x')).toBe("'@x")
    expect(csvCell('-x')).toBe("'-x")
    expect(csvCell(-5)).toBe('-5')
    expect(csvCell('a, "b"')).toBe('"a, ""b"""')
    expect(csvCell(null)).toBe('')
    expect(
      toCsv([
        ['x', 'y'],
        [1, null],
      ]),
    ).toBe('x,y\r\n1,\r\n')
  })

  it('estimates widths and cuts long labels', () => {
    expect(textWidth('MMMM')).toBeGreaterThan(textWidth('iiii'))
    expect(truncate('Viljandi county', 60)).toMatch(/…$/)
    expect(textWidth(truncate('Viljandi county', 60))).toBeLessThanOrEqual(60)
    expect(truncate('Tartu', 200)).toBe('Tartu')
  })

  it('sums up a chart in its labels', () => {
    expect(
      summary('{kind}, {count} series: {names}. {from} to {to}; values {min} to {max}.', {
        kind: 'Bar chart',
        names: ['North', 'South'],
        from: 'Jan',
        to: 'Dec',
        min: '4',
        max: '38',
      }),
    ).toBe('Bar chart, 2 series: North, South. Jan to Dec; values 4 to 38.')
  })
})

describe('bins, quartiles, trends and swarms', () => {
  it('bins at a nice width from a multiple of it, the last bin closed', () => {
    const values = [1.2, 3.4, 3.9, 7.5, 9.9, 10]
    const bs = bins(values, { count: 5 })
    expect(bs).toEqual([
      { x0: 0, x1: 2 },
      { x0: 2, x1: 4 },
      { x0: 4, x1: 6 },
      { x0: 6, x1: 8 },
      { x0: 8, x1: 10 },
      { x0: 10, x1: 12 },
    ])
    expect(binCounts(values, bs)).toEqual([1, 2, 0, 1, 1, 1])
    expect(bins([0.1, 0.2, 0.3], { width: 0.1 }).map((b) => b.x0)).toEqual([0.1, 0.2, 0.3])
    expect(bins([5, 5])).toHaveLength(1)
    expect(bins([])).toEqual([])
  })

  it('finds quartiles and whiskers at 1.5 times the middle half, and the outliers past them', () => {
    const s = boxStats([1, 2, 3, 4, 5, 6, 7, 8, 9, 40])
    expect(s).toMatchObject({ q1: 3.25, median: 5.5, q3: 7.75, low: 1, high: 9, outliers: [40], count: 10 })
    expect(boxStats([Number.NaN])).toBeNull()
    expect(quantile([1, 2], 0.5)).toBe(1.5)
  })

  it('fits a least-squares line', () => {
    expect(
      leastSquares([
        [0, 1],
        [1, 3],
        [2, 5],
      ]),
    ).toEqual({ a: 1, b: 2 })
    expect(
      leastSquares([
        [1, 1],
        [1, 2],
      ]),
    ).toBeNull()
  })

  it('spreads dots sideways without overlap, the same every time', () => {
    const pos = [10, 10, 10, 30, 10.5]
    const offsets = swarm(pos, 8, 100)
    expect(offsets).toEqual(swarm(pos, 8, 100))
    expect(offsets[3]).toBe(0)
    for (let i = 0; i < pos.length; i++)
      for (let j = i + 1; j < pos.length; j++)
        expect(
          Math.hypot(
            (pos[i] as number) - (pos[j] as number),
            (offsets[i] as number) - (offsets[j] as number),
          ),
        ).toBeGreaterThanOrEqual(8 - 1e-6)
    expect(Math.max(...swarm(Array(50).fill(0), 8, 20).map(Math.abs))).toBeLessThanOrEqual(20)
  })

  it('finds the nearest point within reach through its grid', () => {
    const near = new Nearest([10, 50, 52], [10, 50, 80])
    expect(near.find(48, 47)).toBe(1)
    expect(near.find(200, 200)).toBe(-1)
    expect(near.find(53, 75)).toBe(2)
  })
})

describe('formats an engine refuses', () => {
  it('falls back to plain numbers instead of throwing', () => {
    expect(
      numberFormatter('en-GB', { style: 'unit', unit: 'gigawatt-hour' } as Intl.NumberFormatOptions)(1200),
    ).toBe('1,200')
    expect(numberFormatter('not a locale!', {})(5)).toBe('5')
  })
})

describe('calendar weeks', () => {
  it('starts the week as the locale does, in the chart zone', () => {
    // Sunday 3 January 2027, at 23:30 in Tallinn
    const t = Date.UTC(2027, 0, 3, 21, 30)
    const gb = dayOf(t, 'Europe/Tallinn', 'en-GB')
    const us = dayOf(t, 'Europe/Tallinn', 'en-US')
    expect(gb.weekday).toBe(6)
    expect(us.weekday).toBe(0)
    expect(new Date(gb.week).toISOString()).toBe('2026-12-27T22:00:00.000Z')
    expect(new Date(us.week).toISOString()).toBe('2027-01-02T22:00:00.000Z')
    expect(weekdayNames('en-GB', 'Europe/Tallinn', gb.week)[0]).toBe('Mon')
    expect(weekdayNames('en-US', 'Europe/Tallinn', us.week)[0]).toBe('Sun')
  })

  it('lists every day between two moments, across a clock change', () => {
    const days = daysBetween(Date.UTC(2027, 2, 27), Date.UTC(2027, 2, 30), 'Europe/Tallinn', 'en-GB')
    expect(days.map((d) => d.date.day)).toEqual([27, 28, 29, 30])
    expect((days[2]?.t ?? 0) - (days[1]?.t ?? 0)).toBe(23 * 36e5)
  })
})

describe('rolling windows', () => {
  const rows = [0, 1, 2, 3, 4, 5].map((i) => ({ t: Date.UTC(2027, 0, 1, 12, 0, i * 10), v: i }))

  it('keeps the newest rows', () => {
    expect(trimRows(rows, { keep: 3 }).map((r) => r.v)).toEqual([3, 4, 5])
    expect(trimRows(rows, { keep: 10 })).toBe(rows)
    expect(trimRows(rows, { keep: 0 })).toEqual([])
  })

  it('keeps a span of time before the newest, and the stricter of the two limits', () => {
    expect(trimRows(rows, { span: 20_000, x: 't' }).map((r) => r.v)).toEqual([3, 4, 5])
    expect(trimRows(rows, { span: 20_000, x: 't', keep: 2 }).map((r) => r.v)).toEqual([4, 5])
    // a span without a time to read keeps everything the count allows
    expect(trimRows(rows, { span: 20_000 })).toBe(rows)
  })
})
