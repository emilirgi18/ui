// @vitest-environment node
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'
import { checkMode, parseColour, ratio, readProperties, resolveModes } from '../bin/contrast-core.mjs'

const tokens = readProperties(readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8'))
const tailwind = readProperties(
  readFileSync(createRequire(import.meta.url).resolve('tailwindcss/theme.css'), 'utf8'),
)
const failures = (rows) =>
  rows.filter((r) => !r.ok).map((r) => `${r.fg} on ${r.ground}: ${r.error ?? r.ratio}`)

describe('the package tokens', () => {
  const modes = resolveModes([tailwind, tokens])
  it.each(['light', 'dark'])('pass every pair in %s', (mode) => {
    expect(failures(checkMode(modes[mode], mode))).toEqual([])
  })
})

describe('a brand on top', () => {
  it('passes a readable brand in both modes', () => {
    const brand = readProperties(`
      :root { --color-action: var(--color-sky-700); --color-action-ink: #fff; }
      .dark { --color-action: var(--color-sky-400); --color-action-ink: #0f172a; }`)
    const modes = resolveModes([tailwind, tokens], [brand])
    expect(failures(checkMode(modes.light, 'light'))).toEqual([])
    expect(failures(checkMode(modes.dark, 'dark'))).toEqual([])
  })
  it('flags a light-only brand that is too dark on the dark ground', () => {
    const brand = readProperties(':root { --color-action: #1d4ed8; --color-action-ink: #fff; }')
    const dark = checkMode(resolveModes([tailwind, tokens], [brand]).dark, 'dark')
    expect(dark.find((r) => r.fg === 'action' && r.ground === 'bg')?.ok).toBe(false)
  })
})

describe('colour parsing', () => {
  it('reads hex, rgb with alpha, hsl and oklch', () => {
    expect(parseColour('#fff')).toEqual([1, 1, 1, 1])
    expect(parseColour('rgb(15 23 42 / 0.5)')[3]).toBe(0.5)
    expect(parseColour('hsl(0 0% 0%)')).toEqual([0, 0, 0, 1])
    const white = parseColour('oklch(100% 0 0)')
    expect(white[0]).toBeCloseTo(1, 3)
  })
  it('computes the WCAG ratio', () => {
    expect(ratio([0, 0, 0, 1], [1, 1, 1, 1])).toBeCloseTo(21, 5)
  })
})

describe('motion.css', () => {
  it('moves nothing outside prefers-reduced-motion: no-preference', () => {
    const css = readFileSync(new URL('../src/styles/motion.css', import.meta.url), 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      '',
    )
    const stack = []
    const bad = []
    let buf = ''
    const check = (decl) => {
      const m = /^\s*(animation|transition[\w-]*|translate|scale|rotate|transform)\s*:/.exec(decl)
      if (!m) return
      const inKeyframes = stack.some((p) => p.startsWith('@keyframes'))
      const gated = stack.some((p) => /prefers-reduced-motion:\s*no-preference/.test(p))
      if (!inKeyframes && !gated) bad.push(`${stack.at(-1)} { ${decl.trim()} }`)
    }
    for (const ch of css) {
      if (ch === '{') {
        stack.push(buf.trim())
        buf = ''
      } else if (ch === '}') {
        check(buf)
        buf = ''
        stack.pop()
      } else if (ch === ';') {
        check(buf)
        buf = ''
      } else buf += ch
    }
    expect(bad).toEqual([])
  })
})
