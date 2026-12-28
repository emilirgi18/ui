/*
  The contrast check behind `ui-contrast` and the token test (ADR-003). It reads CSS custom
  properties from stylesheets, works out each role colour in light and in dark the way the browser
  would, and checks every pair the components put together.
*/

const DARK = /\.dark\b|data-theme\s*=\s*["']?dark|prefers-color-scheme\s*:\s*dark/
const ROOT = /^@theme\b|:root\b|:host\b|^html\b/

/** Custom properties of one stylesheet, split into light (:root, @theme) and dark (.dark…) declarations. */
export function readProperties(css) {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const light = new Map()
  const dark = new Map()
  const stack = []
  let buf = ''
  const flush = (chunk) => {
    const m = /^\s*(--[\w-]+)\s*:\s*([\s\S]*?)\s*;?\s*$/.exec(chunk)
    if (!m) return
    const preludes = stack.join(' ')
    if (DARK.test(preludes)) dark.set(m[1], m[2])
    else if (stack.some((p) => ROOT.test(p))) light.set(m[1], m[2])
  }
  for (const ch of text) {
    if (ch === '{') {
      stack.push(buf.trim())
      buf = ''
    } else if (ch === '}') {
      flush(buf)
      buf = ''
      stack.pop()
    } else if (ch === ';') {
      flush(buf + ';')
      buf = ''
    } else buf += ch
  }
  return { light, dark }
}

/**
 * The values each mode sees. `base` files are the package's own (in a layer); `user` files are a
 * project's unlayered rules, which beat the package's dark block even in dark mode.
 */
export function resolveModes(base, user = []) {
  const merge = (list, key) => Object.assign({}, ...list.map((p) => Object.fromEntries(p[key])))
  const baseLight = merge(base, 'light')
  const baseDark = merge(base, 'dark')
  const userLight = merge(user, 'light')
  const userDark = merge(user, 'dark')
  return {
    light: { ...baseLight, ...userLight },
    dark: { ...baseLight, ...baseDark, ...userLight, ...userDark },
  }
}

/** Replaces every var(--x, fallback) in a value, recursively. */
export function substitute(value, vars, seen = new Set()) {
  let out = ''
  let i = 0
  while (i < value.length) {
    const at = value.indexOf('var(', i)
    if (at < 0) {
      out += value.slice(i)
      break
    }
    out += value.slice(i, at)
    let depth = 0
    let j = at + 3
    for (; j < value.length; j++) {
      if (value[j] === '(') depth++
      else if (value[j] === ')' && --depth === 0) break
    }
    const inner = value.slice(at + 4, j)
    const comma = inner.indexOf(',')
    const name = (comma < 0 ? inner : inner.slice(0, comma)).trim()
    const fallback = comma < 0 ? undefined : inner.slice(comma + 1).trim()
    if (vars[name] !== undefined && !seen.has(name)) {
      out += substitute(vars[name], vars, new Set([...seen, name]))
    } else if (fallback !== undefined) {
      out += substitute(fallback, vars, seen)
    } else {
      throw new Error(`cannot resolve ${name}`)
    }
    i = j + 1
  }
  return out.trim()
}

const NAMED = { white: [1, 1, 1, 1], black: [0, 0, 0, 1], transparent: [0, 0, 0, 0] }

const num = (s, scale = 1) => (s.endsWith('%') ? (parseFloat(s) / 100) * scale : parseFloat(s))
const alpha = (s) => (s === undefined ? 1 : num(s, 1))
const gamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)
const clamp = (c) => Math.min(1, Math.max(0, c))

/** A CSS colour as sRGB [r, g, b, a], each 0–1. Supports hex, rgb(), hsl(), oklch() and a few names. */
export function parseColour(input) {
  const s = input.trim().toLowerCase()
  if (NAMED[s]) return NAMED[s]
  if (s.startsWith('#')) {
    let h = s.slice(1)
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('')
    const n = (k) => parseInt(h.slice(k, k + 2), 16) / 255
    return [n(0), n(2), n(4), h.length === 8 ? n(6) : 1]
  }
  const fn = /^(rgba?|hsla?|oklch)\((.*)\)$/.exec(s)
  if (!fn) throw new Error(`unsupported colour: ${input}`)
  const parts = fn[2].replace(/,/g, ' ').replace('/', ' / ').split(/\s+/).filter(Boolean)
  const slash = parts.indexOf('/')
  const ch = slash < 0 ? parts.slice(0, 3) : parts.slice(0, slash)
  const a = slash < 0 ? parts[3] : parts[slash + 1]
  if (fn[1].startsWith('rgb')) {
    return [...ch.map((c) => (c.endsWith('%') ? num(c, 1) : parseFloat(c) / 255)), alpha(a)]
  }
  if (fn[1].startsWith('hsl')) {
    const h = parseFloat(ch[0]) / 360
    const sat = num(ch[1], 1)
    const l = num(ch[2], 1)
    const f = (n) => {
      const k = (n + h * 12) % 12
      return l - sat * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))
    }
    return [f(0), f(8), f(4), alpha(a)]
  }
  // oklch(L C h)
  const L = ch[0].endsWith('%') ? parseFloat(ch[0]) / 100 : parseFloat(ch[0])
  const C = ch[1].endsWith('%') ? (parseFloat(ch[1]) / 100) * 0.4 : parseFloat(ch[1])
  const H = ((parseFloat(ch[2]) || 0) * Math.PI) / 180
  const A = C * Math.cos(H)
  const B = C * Math.sin(H)
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const q = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  return [
    clamp(gamma(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * q)),
    clamp(gamma(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * q)),
    clamp(gamma(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * q)),
    alpha(a),
  ]
}

/** `top` painted over an opaque `under`, as the browser blends (in sRGB). */
export function over(top, under) {
  const a = top[3]
  return [0, 1, 2].map((k) => top[k] * a + under[k] * (1 - a)).concat(1)
}

const linear = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
export function luminance([r, g, b]) {
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}
export function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const GROUNDS = ['bg', 'surface']
const STATUS = ['danger', 'success', 'warning', 'info']
/** What a filled card's tint (`Card variant="filled"`) is painted on, per mode. */
const FILLED_BASE = { light: 'surface', dark: 'bg' }

/**
 * Every pair the components draw: [foreground, ground (or a stack, top first), minimum, what it is,
 * and the modes it is drawn in when not both].
 */
export const PAIRS = [
  ...GROUNDS.flatMap((g) => [
    ['ink', [g], 7, 'text'],
    ['muted', [g], 4.5, 'secondary text'],
    ['action', [g], 4.5, 'links and action text'],
    ...STATUS.map((s) => [s, [g], 4.5, `${s} text`]),
    ['line-strong', [g], 3, 'control borders'],
    ['focus', [g], 3, 'the focus ring'],
  ]),
  ['ink', ['surface-2', 'surface'], 7, 'text on a quiet fill'],
  ['muted', ['surface-2', 'surface'], 4.5, 'secondary text on a quiet fill'],
  // the brand ground (.ground-brand) draws only this pair: text, lines and the ring in action-ink
  ['action-ink', ['action'], 4.5, 'text on the main button and on a brand ground'],
  ['over-ink', ['over-fade'], 4.5, "the see-through header's words on its fade, over a white photo"],
  ['tile-ink', ['tile'], 4.5, 'text on a logo tile'],
  ...STATUS.map((s) => [`${s}-ink`, [s], 4.5, `text on a filled ${s} badge`]),
  // chart marks (ADR-023): 3:1 on both grounds; optional, so a complete theme file from before charts still passes
  ...GROUNDS.flatMap((g) => [
    ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [`chart-${n}`, [g], 3, `chart colour ${n}`, undefined, true]),
    ['chart-muted', [g], 3, 'the chart emphasis grey', undefined, true],
    ['chart-pos-2', [g], 3, 'chart rises', undefined, true],
    ['chart-neg-2', [g], 3, 'chart falls', undefined, true],
  ]),
  ...['muted', 1, 2, 3, 4, 5, 6, 7, 8].map((n) => [
    `chart-on-${n}`,
    [`chart-${n}`],
    4.5,
    `text inside chart colour ${n}`,
    undefined,
    true,
  ]),
  // the status tints (Alert, Callout, StatusBoard): a status colour at 8% over either ground
  ...GROUNDS.flatMap((g) =>
    STATUS.flatMap((s) => [
      ['ink', [`${s}/8`, g], 7, `text on a ${s} tint`],
      ['muted', [`${s}/8`, g], 4.5, `secondary text on a ${s} tint`],
    ]),
  ),
  ...Object.entries(FILLED_BASE).flatMap(([mode, base]) =>
    ['ink', 'muted', 'action', ...STATUS].map((fg) => [
      fg,
      ['surface-2', base],
      fg === 'ink' ? 7 : 4.5,
      `${fg} in a filled card`,
      [mode],
    ]),
  ),
]

/**
 * Checks every pair drawn in one mode (`light` or `dark`). Returns rows: { fg, ground, ratio, min,
 * ok, what } or { error }.
 */
export function checkMode(vars, mode) {
  // a role may carry an opacity, as Tailwind writes it: `warning/8` is the warning colour at 8%
  const colour = (role) => {
    const [name, percent] = role.split('/')
    const c = parseColour(substitute(`var(--color-${name})`, vars))
    return percent === undefined ? c : [c[0], c[1], c[2], (c[3] * Number(percent)) / 100]
  }
  const drawn = PAIRS.filter(([, , , , modes]) => !modes || modes.includes(mode))
  const resolves = (role) => {
    try {
      colour(role)
      return true
    } catch {
      return false
    }
  }
  return drawn
    .filter(([fg, , , , , optional]) => !optional || resolves(fg))
    .map(([fg, stack, min, what]) => {
      const ground = stack.join(' on ')
      try {
        // paint the stack from the bottom up on an opaque page (white under the lowest layer)
        let under = [1, 1, 1, 1]
        for (const role of [...stack].reverse()) under = over(colour(role), under)
        const top = over(colour(fg), under)
        const r = ratio(top, under)
        return { fg, ground, ratio: r, min, ok: r >= min, what }
      } catch (err) {
        return { fg, ground, min, ok: false, what, error: String(err.message ?? err) }
      }
    })
}
