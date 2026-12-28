/* OneTimeCode's cleaning, with no React and no client code, so a server function can clean a code too. */

const DASHES = /[\s\-‐-―−]/g

/**
 * A code as the app wants it: spaces and dashes dropped (anything but digits for `numeric`),
 * letters upper-cased for `text`, cut to `length`.
 */
export function cleanCode(text: string, length = 6, type: 'numeric' | 'text' = 'numeric'): string {
  const kept = type === 'numeric' ? text.replace(/[^0-9]/g, '') : text.replace(DASHES, '').toUpperCase()
  return [...kept].slice(0, length).join('')
}
