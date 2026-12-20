const warned = new Set<string>()
const production = () =>
  (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV === 'production'

/** One console warning per message, left out in a production build. */
export function warnOnce(message: string) {
  if (production() || warned.has(message)) return
  warned.add(message)
  console.warn(`@emilirgi/ui: ${message}`)
}
