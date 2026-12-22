/*
  Marks the words of a search in a hit's title and excerpt, ignoring case and accents: "creme"
  marks "Crème", "ESPRESSO" marks "espresso". The text stays text: the result is runs for React to
  render, never HTML. Pure, server-safe.
*/

export type MarkRun = { text: string; marked: boolean }

/** A character as search compares it: no accents, lower case. */
const fold = (ch: string) => ch.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** The query's words, folded. One-letter words mark only when they are the whole query. */
export function searchWords(query: string): string[] {
  const words = query
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => [...w].map(fold).join(''))
  return words.length === 1 ? words.filter(Boolean) : words.filter((w) => w.length > 1)
}

/** `text` cut into runs, the query's words marked. Overlapping words make one mark. */
export function markRuns(text: string, query: string): MarkRun[] {
  const words = searchWords(query)
  if (!text || !words.length) return text ? [{ text, marked: false }] : []
  // the folded text, and for each of its code units the original character's start and end
  let folded = ''
  const from: number[] = []
  const to: number[] = []
  let at = 0
  for (const ch of text) {
    const f = fold(ch)
    for (let i = 0; i < f.length; i++) {
      from.push(at)
      to.push(at + ch.length)
    }
    folded += f
    at += ch.length
  }
  const ranges: [number, number][] = []
  for (const word of words) {
    for (let i = folded.indexOf(word); i >= 0; i = folded.indexOf(word, i + 1)) {
      ranges.push([from[i] ?? 0, to[i + word.length - 1] ?? text.length])
    }
  }
  if (!ranges.length) return [{ text, marked: false }]
  ranges.sort((a, b) => a[0] - b[0])
  const merged: [number, number][] = []
  for (const r of ranges) {
    const last = merged[merged.length - 1]
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1])
    else merged.push([r[0], r[1]])
  }
  const runs: MarkRun[] = []
  let pos = 0
  for (const [start, end] of merged) {
    if (start > pos) runs.push({ text: text.slice(pos, start), marked: false })
    runs.push({ text: text.slice(start, end), marked: true })
    pos = end
  }
  if (pos < text.length) runs.push({ text: text.slice(pos), marked: false })
  return runs
}
