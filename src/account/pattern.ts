/**
 * A word as a form field's `pattern`, so the browser posts the field only when it holds exactly that
 * word (ADR-022 §6). Browsers compile `pattern` with the `v` flag (older ones with `u`); outside a
 * character class both allow escaping the syntax characters and `/`, and nothing else, so exactly
 * those are escaped. Pure.
 */
export function escapePattern(word: string): string {
  return word.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&')
}
