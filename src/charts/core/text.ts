/*
  Text widths without a DOM, the same on the server and in every browser, so a label's place never
  depends on where the chart was drawn. Widths are in ems of the system UI stack, rounded up and on
  the wide side (DejaVu Sans, the widest common UI font, sets them), so a label that is said to fit
  does fit.
*/
const NARROW = new Set("iIjl.,:;|!'`()[]{} ")
const SEMI = new Set('frt-/')
const WIDE = new Set('mwMW@%')

function em(ch: string): number {
  const code = ch.codePointAt(0) ?? 0
  if (code >= 0x2e80) return 1
  if (NARROW.has(ch)) return 0.32
  if (SEMI.has(ch)) return 0.42
  if (WIDE.has(ch)) return 0.92
  if (ch >= '0' && ch <= '9') return 0.64
  if (ch >= 'A' && ch <= 'Z') return 0.7
  return 0.6
}

/** The width of `text` in pixels at `size` px. */
export function textWidth(text: string, size = 13): number {
  let w = 0
  for (const ch of text) w += em(ch)
  return Math.ceil(w * size)
}

/** `text` cut to fit `width` px, ending in "…", or the whole text when it fits. */
export function truncate(text: string, width: number, size = 13): string {
  if (textWidth(text, size) <= width) return text
  const chars = [...text]
  let w = textWidth('…', size)
  let out = ''
  for (const ch of chars) {
    const next = w + em(ch) * size
    if (next > width) break
    w = next
    out += ch
  }
  return out.trimEnd() + '…'
}
