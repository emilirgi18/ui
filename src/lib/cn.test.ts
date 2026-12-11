import { describe, expect, it } from 'vitest'
import { cn } from './cn.js'
import { composeClass } from './compose.js'

describe('cn', () => {
  it('keeps a size and a colour from the package theme apart', () => {
    expect(cn('text-h2', 'text-muted')).toBe('text-h2 text-muted')
  })
  it('lets the last of one group win', () => {
    expect(cn('text-body', 'text-h2')).toBe('text-h2')
    expect(cn('bg-surface', 'bg-action')).toBe('bg-action')
    expect(cn('rounded-control', 'rounded-panel')).toBe('rounded-panel')
  })
})

describe('composeClass', () => {
  it('merges two strings, the consumer last', () => {
    expect(composeClass('p-4', 'p-2 text-ink')).toBe('text-ink p-4')
  })
  it('returns a function when the consumer passes one', () => {
    const fn = composeClass<{ isHovered: boolean }>(
      ({ isHovered }) => (isHovered ? 'bg-action' : ''),
      'bg-surface',
    )
    expect(typeof fn).toBe('function')
    if (typeof fn === 'function') {
      expect(fn({ isHovered: true, defaultClassName: undefined })).toBe('bg-action')
      expect(fn({ isHovered: false, defaultClassName: undefined })).toBe('bg-surface')
    }
  })
})
