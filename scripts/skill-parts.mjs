/*
  skill/parts.md, the map in the coding agents' skill (skill/SKILL.md): every part and function each
  entry exports, by group, with the first sentence of its doc comment, and "(browser)" on what
  runs in the browser. Written from the built types, so it says what this version has. Without
  arguments it writes the file; `--check` (in `npm run check`, after the build) fails when the file
  is out of date or an export has no doc comment to show. Run it after `npm run build`.
*/
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { relative } from 'node:path'
import { ENTRIES, docOf, exportsOf, importPath, own, readTypes, runsInBrowser } from './read-types.mjs'

const FILE = 'skill/parts.md'
const CHECK = process.argv.includes('--check')
const { program, checker } = readTypes('skill-parts')

/** The groups, by the folder a part is declared in, in the order the map lists them. */
const GROUPS = {
  foundations: 'Foundations: layout, type, buttons, links',
  forms: 'Forms',
  dates: 'Dates and times',
  overlays: 'Overlays',
  navigation: 'Navigation',
  feedback: 'Feedback',
  data: 'Data display',
  account: 'Accounts',
  site: 'Page sections and site parts',
  charts: 'Charts',
  'charts/layers': 'Layers for `Chart`',
  'react-hook-form': 'React Hook Form fields',
}
const OTHER = 'Helpers from React Aria'

/** The first sentence of a doc comment, on one line. */
function first(doc) {
  const text = doc.replace(/\s+/g, ' ').trim()
  return text.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? text
}

/** [name, line] pairs in the order of their names. */
const byName = (rows) => rows.sort(([a], [b]) => a.localeCompare(b, 'en')).map(([, line]) => line)

const undocumented = []
const lines = [
  '# The parts of @emilirgi/ui',
  '',
  'Written by `npm run skill` from the published types: every part and function each entry exports,',
  'with the first sentence of its doc comment. **(browser)** marks what runs in the browser: give',
  'such a part a function (a render prop, a handler, a `format` function) only from a Client',
  'Component, and call such a function only in the browser. Every prop is in the part’s `.d.ts`,',
  'with a doc comment that gives its values and its default.',
]

for (const entry of ENTRIES) {
  const parts = new Map()
  const functions = []
  for (const e of exportsOf(program, checker, entry)) {
    const file = e.decl.getSourceFile().fileName
    const doc = docOf(checker, e.symbol)
    if (!doc && own(file)) undocumented.push(`${importPath(entry)}: ${e.name}`)
    const line = `- \`${e.name}\`${runsInBrowser(e.decl) ? ' **(browser)**' : ''}${doc ? `: ${first(doc)}` : ''}`
    if (!e.component) {
      functions.push([e.name, line])
      continue
    }
    const folder = own(file) ? relative('dist', file).replace(/\/[^/]+$/, '') : ''
    const group = GROUPS[folder] ?? OTHER
    parts.set(group, [...(parts.get(group) ?? []), [e.name, line]])
  }
  lines.push('', `## \`${importPath(entry)}\``)
  const order = [...Object.values(GROUPS), OTHER]
  for (const [group, rows] of [...parts].sort(([a], [b]) => order.indexOf(a) - order.indexOf(b))) {
    lines.push('', `### ${group}`, '', ...byName(rows))
  }
  if (functions.length) lines.push('', '### Functions and values', '', ...byName(functions))
}
const text = lines.join('\n') + '\n'

if (undocumented.length) {
  console.error(`skill-parts: no doc comment to show for ${undocumented.join(', ')}`)
  process.exit(1)
}
if (CHECK) {
  const current = existsSync(FILE) ? readFileSync(FILE, 'utf8') : ''
  if (current !== text) {
    console.error(`skill-parts: ${FILE} is out of date with the types; run \`npm run skill\` and commit it`)
    process.exit(1)
  }
  console.log(`skill-parts: ${FILE} is current`)
} else {
  writeFileSync(FILE, text)
  console.log(`skill-parts: wrote ${FILE} (${lines.filter((l) => l.startsWith('- ')).length} exports)`)
}
