/* ColorField's reading of a typed colour, with no React and no client code, so a server can check one too. */

/** "1f6feb", "#1F6FEB" or "#1f6" as "#1f6feb"; anything else as null. */
export function normalizeHex(text: string): string | null {
  const digits = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text.trim())?.[1]?.toLowerCase()
  if (!digits) return null
  return `#${digits.length === 3 ? [...digits].map((d) => d + d).join('') : digits}`
}
