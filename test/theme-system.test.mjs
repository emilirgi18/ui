// @vitest-environment node
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// ADR-021: [data-theme='system'] is dark under prefers-color-scheme: dark, by the same declarations
// as .dark. Each dark rule has its system twin, and the two stay equal.

const read = (file) =>
  readFileSync(new URL(`../src/styles/${file}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

/** The declarations inside the first block whose selector matches, as a map. */
function block(css, selector) {
  const at = css.search(selector)
  if (at < 0) throw new Error(`no block for ${selector}`)
  const open = css.indexOf('{', at)
  const close = css.indexOf('}', open)
  return new Map(
    css
      .slice(open + 1, close)
      .split(';')
      .map((d) => d.trim())
      .filter(Boolean)
      .map((d) => [d.slice(0, d.indexOf(':')).trim(), d.slice(d.indexOf(':') + 1).trim()]),
  )
}
const media = (css) => {
  const at = css.indexOf('@media (prefers-color-scheme: dark)')
  if (at < 0) throw new Error('no prefers-color-scheme block')
  return css.slice(at)
}

describe("[data-theme='system']", () => {
  it('has every dark token, with the same value', () => {
    const css = read('tokens.css')
    const dark = block(css, /\.dark,\s*\[data-theme='dark'\]\s*\{/)
    const system = block(media(css), /\[data-theme='system'\]\s*\{/)
    expect(dark.size).toBeGreaterThan(20)
    expect(Object.fromEntries(system)).toEqual(Object.fromEntries(dark))
  })

  it('switches the dark variant, color-scheme and the dark footer', () => {
    const tokens = read('tokens.css')
    const variant = tokens.slice(
      tokens.indexOf('@custom-variant dark'),
      tokens.indexOf('@custom-variant hovered'),
    )
    expect(variant).toMatch(
      /prefers-color-scheme: dark\)\s*\{\s*&:where\(\[data-theme='system'\], \[data-theme='system'\] \*\)/,
    )
    expect(Object.fromEntries(block(media(read('base.css')), /\[data-theme='system'\]\s*\{/))).toEqual({
      'color-scheme': 'dark',
    })
    const site = read('site.css')
    const darkFooter = block(site, /:is\(\.dark, \[data-theme='dark'\]\) :is\(\[data-slot='site-footer'\]/)
    const systemFooter = block(media(site), /\[data-theme='system'\] :is\(\[data-slot='site-footer'\]/)
    expect(Object.fromEntries(systemFooter)).toEqual(Object.fromEntries(darkFooter))
    const darkCode = block(site, /:is\(\.dark, \[data-theme='dark'\]\) \[data-slot='code-block'\]/)
    const systemCode = block(
      media(site.slice(site.indexOf("[data-slot='code-block']"))),
      /\[data-theme='system'\] \[data-slot='code-block'\]/,
    )
    expect(Object.fromEntries(darkCode)).toEqual({ color: 'var(--shiki-dark) !important' })
    expect(Object.fromEntries(systemCode)).toEqual(Object.fromEntries(darkCode))
  })
})
