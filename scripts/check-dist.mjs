/*
  After the build (ADR-002): every module that uses React Aria, a hook or context starts with
  "use client"; no other module and no entry barrel does; every export path exists; no two paths
  differ only in case.
*/
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { allPaths, caseClashes } from './case-clashes.mjs'

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const problems = []

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })

// React's hooks by name, and any other call to a hook by React's naming rule (`useMinute(`, `useHydrated(`):
// a module that calls only the package's own hooks still runs them, so it needs the directive too
const CLIENT =
  /from ['"](react-aria-components|react-hook-form)['"]|\buse(State|Effect|LayoutEffect|Context|Ref|Reducer|Id|Callback|Memo|SyncExternalStore|Transition|Optimistic|ActionState|ImperativeHandle)\b|(?<![.\w])use[A-Z]\w*\(|\bcreateContext\b/
const DIRECTIVE = /^(['"])use client\1;?/

let client = 0
let server = 0
for (const file of walk('dist').filter((f) => f.endsWith('.js'))) {
  const src = readFileSync(file, 'utf8')
  const has = DIRECTIVE.test(src)
  const isBarrel = /(^|\/)index\.js$/.test(file)
  const needs = !isBarrel && CLIENT.test(src)
  if (needs && !has) problems.push(`${file}: uses React Aria or hooks but has no "use client" at the top`)
  if (!needs && has) problems.push(`${file}: has "use client" but needs none`)
  if (/\.(test|stories)\.js$/.test(file)) problems.push(`${file}: tests and stories must not ship`)
  // a module without the directive is evaluated on the server: it must not import React Aria ("client-only")
  if (!has && /from ['"]react-aria-components['"]/.test(src))
    problems.push(`${file}: imports React Aria without "use client"`)
  // react-hook-form is an optional peer: only the adapter entry may load it (ADR-018)
  if (/from ['"]react-hook-form['"]/.test(src) && !file.startsWith(join('dist', 'react-hook-form')))
    problems.push(`${file}: imports react-hook-form outside dist/react-hook-form`)
  if (needs) client++
  else server++
}

// a helper an entry exports (a function or a value named in lower case, not a hook) must come from a
// module without "use client": from a client module a server gets a reference it can't call, and
// "Attempted to call cleanCode() from the server" ends the request. The toast queue is the browser's.
const BROWSER_ONLY = new Set(['toast', 'toasts'])
const barrels = new Set()
const helpersFrom = (barrel) => {
  if (barrels.has(barrel)) return
  barrels.add(barrel)
  const src = readFileSync(barrel, 'utf8')
  for (const [, names, from] of src.matchAll(/export \{([^}]*)\} from ['"](.+?)['"]/g)) {
    const target = join(barrel, '..', from)
    if (/(^|\/)index\.js$/.test(target)) {
      helpersFrom(target)
      continue
    }
    if (!existsSync(target) || !DIRECTIVE.test(readFileSync(target, 'utf8'))) continue
    for (const raw of names.split(',')) {
      const name = raw
        .trim()
        .split(/\s+as\s+/)
        .pop()
      if (
        /^[a-z]/.test(name) &&
        !/^type\s/.test(raw.trim()) &&
        !/^use[A-Z]/.test(name) &&
        !BROWSER_ONLY.has(name)
      )
        problems.push(
          `${barrel} exports ${name} from ${target}, a "use client" module: a server can't call it`,
        )
    }
  }
  for (const [, from] of src.matchAll(/export \* from ['"](.+?)['"]/g)) helpersFrom(join(barrel, '..', from))
}
for (const target of Object.values(pkg.exports)) {
  const file = typeof target === 'string' ? target : target.default
  if (file.endsWith('.js')) helpersFrom(file)
}

// macOS and Windows ignore case: two such paths install as one file and an entry breaks
for (const [a, b] of caseClashes(allPaths('dist')))
  problems.push(`${a} and ${b} differ only in case: they are one file on macOS and Windows`)

for (const [path, target] of Object.entries(pkg.exports)) {
  const targets = typeof target === 'string' ? [target] : Object.values(target)
  for (const t of targets) if (!existsSync(t)) problems.push(`exports["${path}"] → ${t} is missing`)
}

// the date parts use React Aria's copy of @internationalized/date: the ranges must match, or an app
// can end up with two copies and dates that fail instanceof checks between them
const raDates = JSON.parse(readFileSync('node_modules/react-aria-components/package.json', 'utf8'))
  .dependencies?.['@internationalized/date']
if (pkg.dependencies['@internationalized/date'] !== raDates)
  problems.push(
    `@internationalized/date is ${pkg.dependencies['@internationalized/date']} here but ${raDates} in react-aria-components`,
  )

if (problems.length) {
  console.error(problems.map((p) => `check-dist: ${p}`).join('\n'))
  process.exit(1)
}
console.log(`check-dist: ${client} client modules, ${server} server-safe modules, exports complete`)
