/**
 * Puts values into a label's `{slot}`s in one pass. Text from the app goes in as written: with a
 * string replacement, `$&` and `$$` in a name ("Mug $& saucer") are read as patterns, and a value
 * holding another slot's name would be filled again. A slot with no value stays as it is.
 */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, key: string) =>
    Object.hasOwn(values, key) ? String(values[key]) : slot,
  )
}
