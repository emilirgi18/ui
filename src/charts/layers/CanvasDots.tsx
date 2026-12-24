'use client'
import { useEffect, useRef } from 'react'
import { nextFrame } from '../core/nextFrame.js'

/** A dot: across as a fraction of the plot plus px (a strip's sideways spread), down in px. */
export interface Dot {
  key: string
  fx: number
  dx: number
  y: number
  r: number
}

export type Renderer = 'auto' | 'svg' | 'canvas'

/** Past this many marks, `auto` draws points on a canvas (W0: SVG circles cost ~6 ms a thousand). */
export const DENSE = 5000
/** Past this many, 3px squares in place of dots (W0: a fifth of the time), so dense clouds show their shape. */
const SQUARES = 20000
const SQUARE = 3

/**
 * How a layer of points draws: SVG, a canvas (in the browser past `DENSE`, or when asked), or SVG cut
 * to one dot a 4px cell (before the script, or where the canvas is refused).
 */
export function drawMode(renderer: Renderer, count: number, hydrated: boolean, failed: boolean) {
  const canvas = renderer === 'canvas' || (renderer === 'auto' && count > DENSE)
  if (!canvas) return 'svg'
  if (hydrated && !failed) return 'canvas'
  return count > DENSE ? 'thin' : 'svg'
}

/** A colour as the canvas would paint it, packed for a little-endian pixel buffer (ABGR). */
function packed(colour: string): number {
  const probe = document.createElement('canvas')
  probe.width = probe.height = 1
  const c = probe.getContext('2d', { willReadFrequently: true })
  if (!c) return 0xff808080
  c.fillStyle = colour
  c.fillRect(0, 0, 1, 1)
  const [r = 128, g = 128, b = 128] = c.getImageData(0, 0, 1, 1).data
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0
}

const littleEndian = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1

/** Squares written straight into the pixels: tracing 50,000 of them as paths takes ten times as long. */
function stamp(
  c: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  runs: readonly Dot[][],
  fills: Map<string, string>,
) {
  // read once: a DOM read per square costs more than the squares
  const W = canvas.width
  const H = canvas.height
  const cw = canvas.clientWidth
  const dpr = W / Math.max(1, cw)
  const img = c.createImageData(W, H)
  const px = new Uint32Array(img.data.buffer)
  const side = Math.max(1, Math.round(SQUARE * dpr))
  for (const run of runs) {
    const colour = packed(fills.get(run[0]?.key ?? '') ?? '#808080')
    for (const d of run) {
      const x0 = Math.round((d.fx * cw + d.dx) * dpr - side / 2)
      const y0 = Math.round(d.y * dpr - side / 2)
      for (let y = Math.max(0, y0); y < Math.min(H, y0 + side); y++)
        for (let x = Math.max(0, x0); x < Math.min(W, x0 + side); x++) px[y * W + x] = colour
    }
  }
  c.putImageData(img, 0, 0)
}

function paint(
  c: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  dots: readonly Dot[],
  fills: Map<string, string>,
  ring: string,
) {
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  const dpr = window.devicePixelRatio || 1
  canvas.width = Math.max(1, Math.round(w * dpr))
  canvas.height = Math.max(1, Math.round(h * dpr))
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  c.clearRect(0, 0, w, h)
  const square = dots.length > SQUARES
  const same = dots.every((d) => d.r === dots[0]?.r)
  // one path a series when every dot is one size; in drawing order (largest first) when sizes differ
  const runs: Dot[][] = []
  if (same) {
    const by = new Map<string, Dot[]>()
    for (const d of dots) {
      const list = by.get(d.key)
      if (list) list.push(d)
      else by.set(d.key, [d])
    }
    runs.push(...by.values())
  } else
    for (const d of dots) {
      const run = runs[runs.length - 1]
      if (run && run[0]?.key === d.key) run.push(d)
      else runs.push([d])
    }
  if (square && littleEndian) {
    stamp(c, canvas, runs, fills)
    return
  }
  for (const run of runs) {
    c.beginPath()
    for (const d of run) {
      const x = d.fx * w + d.dx
      if (square) {
        c.rect(x - SQUARE / 2, d.y - SQUARE / 2, SQUARE, SQUARE)
      } else {
        c.moveTo(x + d.r, d.y)
        c.arc(x, d.y, d.r, 0, Math.PI * 2)
      }
    }
    if (!square) {
      c.lineWidth = 2
      c.strokeStyle = ring
      c.stroke()
    }
    c.fillStyle = fills.get(run[0]?.key ?? '') ?? '#808080'
    c.fill()
  }
}

/**
 * Dots on a canvas over the plot: one path a series, coloured from the series' own classes (read
 * from hidden SVG probes, so the tokens and the theme decide), drawn again on a resize or a theme
 * change. Axes, the readout and the focus outline stay SVG.
 */
export function CanvasDots({
  dots,
  paints,
  height,
  onFail,
}: {
  dots: readonly Dot[]
  /** Each series' fill class, by key. */
  paints: readonly (readonly [key: string, fill: string])[]
  height: number
  onFail: (failed: boolean) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const probesRef = useRef<SVGGElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const probes = probesRef.current
    if (!canvas || !probes) return
    let seen = ''
    let cancel = () => {}
    const draw = (force: boolean) => {
      const c = canvas.getContext('2d')
      if (!c) {
        onFail(true)
        return
      }
      const fills = new Map<string, string>()
      paints.forEach(([key], i) => fills.set(key, getComputedStyle(probes.children[i] as Element).fill))
      const ring = getComputedStyle(probes).stroke
      const now = `${[...fills.values()].join('|')}|${ring}|${canvas.clientWidth}`
      if (!force && now === seen) return
      seen = now
      paint(c, canvas, dots, fills, ring)
    }
    draw(true)
    const soon = () => {
      cancel()
      cancel = nextFrame(() => draw(false))
    }
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(soon)
    resize?.observe(canvas)
    // a theme switch: `.dark` or `data-theme` on any element, or the device's setting
    const theme = typeof MutationObserver === 'undefined' ? null : new MutationObserver(soon)
    theme?.observe(document.documentElement, {
      attributes: true,
      subtree: true,
      attributeFilter: ['class', 'data-theme'],
    })
    const media = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null
    media?.addEventListener?.('change', soon)
    return () => {
      cancel()
      resize?.disconnect()
      theme?.disconnect()
      media?.removeEventListener?.('change', soon)
    }
  }, [dots, paints, onFail])

  return (
    <>
      <g ref={probesRef} className="stroke-surface" aria-hidden="true">
        {paints.map(([key, fill]) => (
          <rect key={key} width="0" height="0" className={fill} />
        ))}
      </g>
      <foreignObject x="0" y="0" width="100%" height={height} className="pointer-events-none">
        <canvas ref={canvasRef} data-canvas="" className="block h-full w-full" />
      </foreignObject>
    </>
  )
}
