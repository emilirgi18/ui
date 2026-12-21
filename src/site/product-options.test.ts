import { describe, expect, it } from 'vitest'
import {
  chosenVariant,
  firstChoice,
  moveTo,
  photosFor,
  valueState,
  type ProductOption,
  type ProductVariant,
} from './product-options.js'

const options: ProductOption[] = [
  {
    name: 'colour',
    label: 'Colour',
    kind: 'swatch',
    values: [
      { id: 'sage', label: 'Sage' },
      { id: 'clay', label: 'Clay' },
      { id: 'ink', label: 'Ink' },
    ],
  },
  {
    name: 'size',
    label: 'Size',
    values: [
      { id: 's', label: 'S' },
      { id: 'm', label: 'M' },
      { id: 'l', label: 'L' },
    ],
  },
  {
    name: 'fit',
    label: 'Fit',
    values: [
      { id: 'regular', label: 'Regular' },
      { id: 'loose', label: 'Loose' },
    ],
  },
]
// clay comes only in S and M, regular; ink only in L, loose; sage M regular is sold out
const variants: ProductVariant[] = [
  { id: 'sage-s-r', options: { colour: 'sage', size: 's', fit: 'regular' }, soldOut: true },
  { id: 'sage-m-r', options: { colour: 'sage', size: 'm', fit: 'regular' }, left: 3 },
  { id: 'sage-l-r', options: { colour: 'sage', size: 'l', fit: 'regular' } },
  { id: 'sage-l-l', options: { colour: 'sage', size: 'l', fit: 'loose' }, price: '€44.00' },
  { id: 'clay-s-r', options: { colour: 'clay', size: 's', fit: 'regular' }, soldOut: true },
  { id: 'clay-m-r', options: { colour: 'clay', size: 'm', fit: 'regular' } },
  { id: 'ink-l-l', options: { colour: 'ink', size: 'l', fit: 'loose' } },
]

describe('product options', () => {
  it('finds the variant for a full choice, and none for a missing one', () => {
    expect(chosenVariant(variants, { colour: 'sage', size: 'l', fit: 'loose' })?.id).toBe('sage-l-l')
    expect(chosenVariant(variants, { colour: 'clay', size: 'l', fit: 'regular' })).toBeUndefined()
  })

  it('starts on the first variant in stock, or the defaults, filling what is open', () => {
    expect(firstChoice(options, variants)).toEqual({ colour: 'sage', size: 'm', fit: 'regular' })
    expect(firstChoice(options, variants, { colour: 'clay' })).toEqual({
      colour: 'clay',
      size: 's',
      fit: 'regular',
    })
    expect(firstChoice(options, variants, { colour: 'teal' }).colour).toBe('sage')
    expect(firstChoice(options, [])).toEqual({ colour: 'sage', size: 's', fit: 'regular' })
  })

  it('marks each value available, sold out or not available against the other choices', () => {
    const chosen = { colour: 'sage', size: 'm', fit: 'regular' }
    expect(valueState(variants, chosen, 'size', 's')).toBe('sold-out')
    expect(valueState(variants, chosen, 'size', 'l')).toBe('available')
    expect(valueState(variants, chosen, 'colour', 'ink')).toBe('not-available')
    expect(valueState(variants, chosen, 'fit', 'loose')).toBe('not-available')
    expect(valueState([], chosen, 'fit', 'loose')).toBe('available')
  })

  it('moves the other options to the first combination with the value, in stock first, and says which', () => {
    const chosen = { colour: 'sage', size: 'm', fit: 'regular' }
    expect(moveTo(variants, chosen, 'size', 'l')).toEqual({
      chosen: { colour: 'sage', size: 'l', fit: 'regular' },
      moved: [],
    })
    expect(moveTo(variants, chosen, 'colour', 'ink')).toEqual({
      chosen: { colour: 'ink', size: 'l', fit: 'loose' },
      moved: ['size', 'fit'],
    })
    // clay in L does not exist: S is sold out, so M
    expect(moveTo(variants, { colour: 'sage', size: 'l', fit: 'regular' }, 'colour', 'clay')).toEqual({
      chosen: { colour: 'clay', size: 'm', fit: 'regular' },
      moved: ['size'],
    })
    // a sold-out combination is kept: the button says so
    expect(moveTo(variants, chosen, 'size', 's').moved).toEqual([])
  })

  it('shows the photos of the chosen values and those of none, or all when none fit', () => {
    const photos = [
      { id: 'a', value: 'sage' },
      { id: 'b' },
      { id: 'c', value: 'clay' },
      { id: 'd', value: 'sage' },
    ]
    expect(photosFor(photos, { colour: 'sage' }).map((p) => p.id)).toEqual(['a', 'b', 'd'])
    expect(photosFor(photos, { colour: 'ink' }).map((p) => p.id)).toEqual(['b'])
    expect(photosFor([{ id: 'x', value: 'clay' }], { colour: 'ink' }).map((p) => p.id)).toEqual(['x'])
  })
})
