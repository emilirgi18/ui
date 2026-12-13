#!/usr/bin/env node
/*
  ui-contrast: checks a theme's role colours in light and dark against the pairs the components draw.

    npx ui-contrast src/theme.css            your overrides, layered on the package's tokens
    npx ui-contrast --no-base tokens.css     a complete token file on its own
    npx ui-contrast --json theme.css         machine-readable

  Exit code 1 when any pair fails or a colour cannot be resolved.
*/
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkMode, readProperties, resolveModes } from './contrast-core.mjs'

const args = process.argv.slice(2)
const flag = (name) => {
  const i = args.indexOf(name)
  if (i < 0) return false
  args.splice(i, 1)
  return true
}
const option = (name) => {
  const i = args.indexOf(name)
  if (i < 0) return undefined
  const [, value] = args.splice(i, 2)
  return value
}

const json = flag('--json')
const noBase = flag('--no-base')
const baseArg = option('--base')
if (flag('--help') || flag('-h')) {
  console.log('usage: ui-contrast [--base tokens.css | --no-base] [--json] [theme.css ...]')
  process.exit(0)
}

const here = dirname(fileURLToPath(import.meta.url))
const base = []

// Tailwind's own palette, so a theme may say var(--color-sky-600)
try {
  const require = createRequire(join(process.cwd(), 'noop.js'))
  base.push(readProperties(readFileSync(require.resolve('tailwindcss/theme.css'), 'utf8')))
} catch {
  /* no Tailwind installed where this runs: palette references will be reported as unresolved */
}

if (!noBase) {
  const tokens =
    baseArg ??
    [join(here, '../dist/tokens.css'), join(here, '../src/styles/tokens.css')].find((p) => existsSync(p))
  if (!tokens) {
    console.error('ui-contrast: cannot find the package tokens; pass --base <file>')
    process.exit(2)
  }
  base.push(readProperties(readFileSync(resolve(tokens), 'utf8')))
}
const user = args.map((file) => readProperties(readFileSync(resolve(file), 'utf8')))

const modes = resolveModes(base, user)
const results = Object.fromEntries(Object.entries(modes).map(([mode, vars]) => [mode, checkMode(vars, mode)]))
const failed = Object.values(results)
  .flat()
  .filter((r) => !r.ok)

if (json) {
  console.log(JSON.stringify(results, null, 2))
} else {
  for (const [mode, rows] of Object.entries(results)) {
    console.log(`\n${mode}`)
    for (const r of rows) {
      const left = `${r.fg} on ${r.ground}`.padEnd(34)
      const value = r.error
        ? r.error
        : `${r.ratio.toFixed(2)}:1`.padStart(8) + `  (min ${r.min}:1, ${r.what})`
      console.log(`  ${r.ok ? 'pass' : 'FAIL'}  ${left} ${value}`)
    }
  }
  console.log(failed.length ? `\n${failed.length} pair(s) fail.` : '\nEvery pair passes in light and dark.')
}
process.exit(failed.length ? 1 : 0)
