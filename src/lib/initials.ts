/**
  "Ines Varga" → "IV": the first letters of the first and last words. No React and no client code,
  so a server part (PeopleRow) and a client one (Avatar) share it (ADR-026).
*/
export function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const first = words[0]?.[0] ?? ''
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : ''
  return (first + last).toUpperCase()
}
