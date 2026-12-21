import { describe, expect, it } from 'vitest'
import { fill } from './fill.js'

describe('fill', () => {
  it('puts text in as written, dollar signs and slot names included', () => {
    expect(fill('Remove {name}', { name: 'Mug $& saucer' })).toBe('Remove Mug $& saucer')
    expect(fill('Quantity for {name}', { name: 'Gift card $$ off' })).toBe('Quantity for Gift card $$ off')
    expect(fill('{option} changed to {value}', { option: 'Size {value}', value: 'L' })).toBe(
      'Size {value} changed to L',
    )
  })

  it('fills every slot, numbers too, and leaves unknown and inherited ones', () => {
    expect(fill('{index} of {total}, {index}', { index: 2, total: 5 })).toBe('2 of 5, 2')
    expect(fill('{missing} {constructor}', {})).toBe('{missing} {constructor}')
  })
})
