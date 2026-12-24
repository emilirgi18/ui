import { act, fireEvent, render, renderHook, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LineChart } from './LineChart.js'
import { ScatterChart } from './ScatterChart.js'
import { StripPlot } from './StripPlot.js'
import { useRollingData } from './useRollingData.js'

const plot = () => screen.getByRole('application')
const readout = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('div[aria-hidden="true"].absolute')
const linePath = (container: HTMLElement) =>
  container.querySelector('[data-layer="line"] path')?.getAttribute('d')

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('useRollingData', () => {
  it('lands every push within a frame in one update, keeping the newest rows', () => {
    vi.useFakeTimers()
    let renders = 0
    const { result } = renderHook(() => {
      renders += 1
      return useRollingData<number>({ initial: [1, 2], keep: 4 })
    })
    expect(result.current[0]).toEqual([1, 2])
    const before = renders
    act(() => {
      result.current[1](3)
      result.current[1](4, 5)
      result.current[1](6)
    })
    expect(result.current[0]).toEqual([1, 2])
    act(() => vi.advanceTimersToNextFrame())
    expect(result.current[0]).toEqual([3, 4, 5, 6])
    expect(renders - before).toBe(1)
  })

  it('drops rows older than the span before the newest', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useRollingData<{ t: number }>({ span: 1000, x: 't' }))
    act(() => result.current[1]({ t: 0 }, { t: 500 }, { t: 1200 }, { t: 1800 }))
    act(() => vi.advanceTimersToNextFrame())
    expect(result.current[0].map((r) => r.t)).toEqual([1200, 1800])
  })

  it('cancels a waiting update when the component goes', () => {
    vi.useFakeTimers()
    const { result, unmount } = renderHook(() => useRollingData<number>())
    act(() => result.current[1](1))
    unmount()
    expect(() => vi.advanceTimersToNextFrame()).not.toThrow()
  })
})

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
const rows = (from: number, bump = 0) =>
  months.slice(from, from + 4).map((m, i) => ({ m, v: 10 + i * 5 + bump }))

describe('live charts', () => {
  it('pauses the drawing while rows keep arriving, and resumes with the newest', async () => {
    const user = userEvent.setup()
    const { container, rerender } = render(<LineChart title="Load" data={rows(0)} x="m" y="v" live />)
    const first = linePath(container)
    // running, the name says how to read it rather than changing every frame
    expect(plot()).toHaveAccessibleName(
      'Line chart, updating as values arrive. Pause holds it still to read; the table lists the current values.',
    )
    await user.click(screen.getByRole('button', { name: 'Pause' }))
    expect(plot().getAttribute('aria-label')).toBe('Line chart, 1 series: v. Jan to Apr; values 10 to 25.')
    expect(screen.getByRole('button', { name: 'Resume' })).toBeInTheDocument()
    rerender(<LineChart title="Load" data={rows(0, 7)} x="m" y="v" live />)
    expect(linePath(container)).toBe(first)
    await user.click(screen.getByRole('button', { name: 'Resume' }))
    expect(linePath(container)).not.toBe(first)
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument()
  })

  it('has no Pause button unless live', () => {
    render(<LineChart title="Load" data={rows(0)} x="m" y="v" />)
    expect(screen.queryByRole('button', { name: 'Pause' })).toBeNull()
  })

  it('keeps the keys on the same x value as the window moves, and on the oldest once it leaves', async () => {
    const user = userEvent.setup()
    const { container, rerender } = render(<LineChart title="Load" data={rows(0)} x="m" y="v" live />)
    // the Pause button first, then the plot
    await user.tab()
    expect(screen.getByRole('button', { name: 'Pause' })).toHaveFocus()
    await user.tab()
    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(readout(container)).toHaveTextContent(/^Mar20v$/)
    rerender(<LineChart title="Load" data={rows(1)} x="m" y="v" live />)
    expect(readout(container)).toHaveTextContent(/^Mar15v$/)
    await user.keyboard('{ArrowRight}')
    expect(readout(container)).toHaveTextContent(/^Apr20v$/)
    rerender(<LineChart title="Load" data={rows(2)} x="m" y="v" live />)
    rerender(<LineChart title="Load" data={rows(4)} x="m" y="v" live />)
    expect(readout(container)).toHaveTextContent(/^May10v$/)
  })
})

const fakeContext = () => {
  const c = {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    arc: vi.fn(),
    rect: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    fillRect: vi.fn(),
    getImageData: vi.fn(() => ({ data: new Uint8ClampedArray([37, 125, 224, 255]) })),
    createImageData: vi.fn((w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) })),
    putImageData: vi.fn(),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
  }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    c as unknown as CanvasRenderingContext2D,
  )
  return c
}

const cloud = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ a: (i * 37) % 101, b: (i * 53) % 97, g: i % 2 ? 'North' : 'South' }))

describe('canvas marks', () => {
  it('draws a dense scatter on a canvas, one path a series, and still finds points', () => {
    const c = fakeContext()
    const { container } = render(<ScatterChart title="Pairs" data={cloud(6000)} x="a" y="b" seriesBy="g" />)
    expect(container.querySelector('canvas[data-canvas]')).not.toBeNull()
    expect(container.querySelectorAll('[data-layer="points"] circle')).toHaveLength(0)
    expect(c.arc).toHaveBeenCalledTimes(6000)
    expect(c.fill).toHaveBeenCalledTimes(2)
    // the pointer still lands on the nearest point, outlined in SVG
    const el = plot()
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 600,
      height: 280,
    } as DOMRect)
    fireEvent.pointerMove(el, { clientX: 300, clientY: 140, pointerType: 'mouse' })
    expect(readout(container)).not.toBeNull()
  })

  it('writes squares straight into the pixels past 20,000 marks', () => {
    const c = fakeContext()
    render(<ScatterChart title="Pairs" data={cloud(21000)} x="a" y="b" />)
    expect(c.putImageData).toHaveBeenCalledTimes(1)
    expect(c.arc).not.toHaveBeenCalled()
    expect(c.rect).not.toHaveBeenCalled()
  })

  it('keeps small sets in SVG unless asked, and draws them on a canvas when asked', () => {
    const c = fakeContext()
    const { container, unmount } = render(<ScatterChart title="Pairs" data={cloud(50)} x="a" y="b" />)
    expect(container.querySelectorAll('[data-layer="points"] circle')).toHaveLength(50)
    unmount()
    const forced = render(<ScatterChart title="Pairs" data={cloud(50)} x="a" y="b" renderer="canvas" />)
    expect(forced.container.querySelector('canvas')).not.toBeNull()
    expect(c.arc).toHaveBeenCalledTimes(50)
    const svg = render(<ScatterChart title="Pairs" data={cloud(6000)} x="a" y="b" renderer="svg" />)
    expect(svg.container.querySelectorAll('[data-layer="points"] circle')).toHaveLength(6000)
  })

  it('falls back to SVG, one dot a cell, where the canvas is refused', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    const { container } = render(<ScatterChart title="Pairs" data={cloud(6000)} x="a" y="b" />)
    expect(container.querySelector('canvas')).toBeNull()
    const n = container.querySelectorAll('[data-layer="points"] circle').length
    expect(n).toBeGreaterThan(100)
    expect(n).toBeLessThan(6000)
  })

  it('draws a dense strip on a canvas, spread as in SVG', () => {
    const c = fakeContext()
    const { container } = render(<StripPlot title="Spread" data={cloud(6000)} x="g" y="b" renderer="auto" />)
    expect(container.querySelector('[data-layer="strip"] canvas')).not.toBeNull()
    expect(c.arc).toHaveBeenCalledTimes(6000)
  })
})
