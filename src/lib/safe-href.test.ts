import { describe, expect, it } from 'vitest'
import { safeHref } from './safe-href.js'

describe('safeHref', () => {
  it('keeps ordinary links', () => {
    for (const href of [
      '/orders',
      '#main',
      'https://a.example/x?y=1',
      'mailto:a@b.example',
      'tel:+351',
      undefined,
    ])
      expect(safeHref(href)).toBe(href)
  })

  it('makes every spelling of a javascript: URL inert, as React does', () => {
    for (const href of [
      'javascript:alert(1)',
      'JavaScript:alert(1)',
      ' \u0001javascript:x',
      'java\tscript:x',
      'jav\nascript:x',
    ])
      expect(safeHref(href)).toMatch(/^javascript:throw new Error\('React has blocked/)
  })
})
