import { describe, expect, it } from 'vitest'
import { markRuns, searchWords } from './search-marks.js'

const marked = (text: string, query: string) =>
  markRuns(text, query)
    .filter((r) => r.marked)
    .map((r) => r.text)

describe('markRuns', () => {
  it('ignores case and accents, both ways', () => {
    expect(marked('Crème brûlée for two', 'creme BRULEE')).toEqual(['Crème', 'brûlée'])
    expect(marked('espresso and ESPRESSO', 'Espresso')).toEqual(['espresso', 'ESPRESSO'])
    expect(marked('Kaffee Café', 'café')).toEqual(['Café'])
    expect(marked('İstanbul', 'istanbul')).toEqual(['İstanbul'])
  })

  it('keeps every character of the text, in order', () => {
    const text = 'Glazes › Firing: a glaze fires at 1240 °C'
    expect(
      markRuns(text, 'glaze fire')
        .map((r) => r.text)
        .join(''),
    ).toBe(text)
  })

  it('merges words that overlap into one mark', () => {
    expect(marked('glazed pots', 'glaze azed')).toEqual(['glazed'])
  })

  it('skips one-letter words, unless the query is one letter', () => {
    expect(marked('a glaze', 'a glaze')).toEqual(['glaze'])
    expect(marked('a glaze', 'a')).toEqual(['a', 'a'])
    expect(searchWords('  a  glaze  ')).toEqual(['glaze'])
  })

  it('takes markup as text', () => {
    expect(markRuns('<b>glaze</b>', 'glaze')).toEqual([
      { text: '<b>', marked: false },
      { text: 'glaze', marked: true },
      { text: '</b>', marked: false },
    ])
  })

  it('handles empty text and an empty query', () => {
    expect(markRuns('', 'glaze')).toEqual([])
    expect(markRuns('glaze', '   ')).toEqual([{ text: 'glaze', marked: false }])
    expect(markRuns('glaze', 'kiln')).toEqual([{ text: 'glaze', marked: false }])
  })
})
