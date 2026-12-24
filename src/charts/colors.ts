/*
  Colour classes as static strings, so Tailwind finds them in dist. Index 0 is the emphasis grey (the
  folded "Other", and every series but the highlighted one); 1–8 the categorical slots.
*/
export const FILL = [
  'fill-chart-muted',
  'fill-chart-1',
  'fill-chart-2',
  'fill-chart-3',
  'fill-chart-4',
  'fill-chart-5',
  'fill-chart-6',
  'fill-chart-7',
  'fill-chart-8',
] as const

export const STROKE = [
  'stroke-chart-muted',
  'stroke-chart-1',
  'stroke-chart-2',
  'stroke-chart-3',
  'stroke-chart-4',
  'stroke-chart-5',
  'stroke-chart-6',
  'stroke-chart-7',
  'stroke-chart-8',
] as const

/** Text inside a fill: near-black or white, whichever reads at 4.5:1 on that colour. */
export const ON = [
  'fill-chart-on-muted',
  'fill-chart-on-1',
  'fill-chart-on-2',
  'fill-chart-on-3',
  'fill-chart-on-4',
  'fill-chart-on-5',
  'fill-chart-on-6',
  'fill-chart-on-7',
  'fill-chart-on-8',
] as const

export const BG = [
  'bg-chart-muted',
  'bg-chart-1',
  'bg-chart-2',
  'bg-chart-3',
  'bg-chart-4',
  'bg-chart-5',
  'bg-chart-6',
  'bg-chart-7',
  'bg-chart-8',
] as const

/** Sequential steps 1–7 (index 0 unused), light to dark in light mode, receding into the ground in dark. */
export const SEQ_FILL = [
  'fill-chart-seq-1',
  'fill-chart-seq-1',
  'fill-chart-seq-2',
  'fill-chart-seq-3',
  'fill-chart-seq-4',
  'fill-chart-seq-5',
  'fill-chart-seq-6',
  'fill-chart-seq-7',
] as const

export const SEQ_BG = [
  'bg-chart-seq-1',
  'bg-chart-seq-1',
  'bg-chart-seq-2',
  'bg-chart-seq-3',
  'bg-chart-seq-4',
  'bg-chart-seq-5',
  'bg-chart-seq-6',
  'bg-chart-seq-7',
] as const

/** Diverging steps from -3 to +3, the grey midpoint at index 3. */
export const DIV_FILL = [
  'fill-chart-neg-3',
  'fill-chart-neg-2',
  'fill-chart-neg-1',
  'fill-chart-mid',
  'fill-chart-pos-1',
  'fill-chart-pos-2',
  'fill-chart-pos-3',
] as const

export const DIV_BG = [
  'bg-chart-neg-3',
  'bg-chart-neg-2',
  'bg-chart-neg-1',
  'bg-chart-mid',
  'bg-chart-pos-1',
  'bg-chart-pos-2',
  'bg-chart-pos-3',
] as const

const clamp = (slot: number) => (slot >= 0 && slot <= 8 ? Math.round(slot) : 0)
export const fill = (slot: number) => FILL[clamp(slot)] as string
export const stroke = (slot: number) => STROKE[clamp(slot)] as string
export const bg = (slot: number) => BG[clamp(slot)] as string
export const onFill = (slot: number) => ON[clamp(slot)] as string

/** A series' fill, background and stroke classes: its own paint, or its slot's. */
export const paintOf = (s: { slot: number; paint?: { fill: string; bg: string; stroke?: string } }) => ({
  fill: s.paint?.fill ?? fill(s.slot),
  bg: s.paint?.bg ?? bg(s.slot),
  stroke: s.paint?.stroke ?? stroke(s.slot),
})

/** Joins class names, skipping empty ones (no merging: chart classes never conflict). */
export const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ')
