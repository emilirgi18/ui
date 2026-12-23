/*
  A password's rules as data (ADR-022 §5), so a Server Component can pass them to PasswordField and
  the app's server can check a posted password against the same list. Pure, no React.
*/

/** A kind of character a password must have. */
export type PasswordCharacter = 'number' | 'lowercase' | 'uppercase' | 'symbol'

/**
 * One rule, shown as a line under the field that ticks as the visitor types: at least `minLength`
 * characters, a character of a kind (`has`), or the app's own `test` (from client code only: a
 * function can't pass from a Server Component).
 */
export type PasswordRule = { label: string } & (
  { minLength: number } | { has: PasswordCharacter } | { test: (value: string) => boolean }
)

const KINDS: Record<PasswordCharacter, RegExp> = {
  number: /\p{Nd}/u,
  lowercase: /\p{Ll}/u,
  uppercase: /\p{Lu}/u,
  // anything that is not a letter, a digit or a space
  symbol: /[^\p{L}\p{N}\s]/u,
}

/** Whether `value` meets the rule. Characters are counted as the visitor sees them (code points). */
export function ruleMet(rule: PasswordRule, value: string): boolean {
  if ('minLength' in rule) return [...value].length >= rule.minLength
  if ('has' in rule) return KINDS[rule.has]?.test(value) ?? false
  try {
    return Boolean(rule.test(value))
  } catch {
    return false
  }
}

/** The rules `value` does not meet yet: on the app's server, a password is good when this is empty. */
export function unmetRules<R extends PasswordRule>(rules: readonly R[], value: string): R[] {
  return rules.filter((rule) => !ruleMet(rule, value))
}

/** The longest `minLength` among the rules, for the input's own `minLength`. */
export function rulesMinLength(rules: readonly PasswordRule[]): number | undefined {
  const lengths = rules.flatMap((rule) => ('minLength' in rule ? [rule.minLength] : []))
  return lengths.length ? Math.max(...lengths) : undefined
}
