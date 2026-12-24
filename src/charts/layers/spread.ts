import { read, toX, toY } from '../core/rows.js'
import { swarm } from '../core/stats.js'
import type { Accessor, XValue } from '../core/types.js'
import type { BandScale } from '../core/scale.js'
import type { Frame, LayerInput } from '../frame/types.js'

/** Each category's values, in the order the categories first appear. */
export function valuesBy(input: LayerInput, y: Accessor<unknown>): Map<XValue, number[]> {
  const out = new Map<XValue, number[]>()
  input.data.forEach((row, i) => {
    const x = input.x === undefined ? 'value' : toX(read(row, input.x, i), 'band', input.timeZone)
    const v = toY(read(row, y, i))
    if (x === null || v === null) return
    const list = out.get(x)
    if (list) list.push(v)
    else out.set(x, [v])
  })
  return out
}

/** Half the room across one category for its marks, in px (narrow before the page measures itself). */
export const halfBand = (frame: Frame, most = 28) =>
  Math.max(6, Math.min(most, ((frame.cat as BandScale).bandwidth * frame.markWidth) / 2 - 2))

/**
 * Sideways offsets (px) for dots of one category along the value axis, cached by the width they were
 * spread for. `groups` holds each category's dots: their values.
 */
export function spreadDots(frame: Frame, values: readonly number[], most = 28): number[] {
  return swarm(
    values.map((v) => frame.val.map(v)),
    9,
    halfBand(frame, most),
  )
}
