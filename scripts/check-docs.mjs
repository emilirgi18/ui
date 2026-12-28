/*
  Every part's own props have a doc comment, as the docs site and an editor show them (finding 4 of
  wave 15): for each component an entry exports, the props its first parameter takes that the
  package declares itself (React Aria's and React's carry their own). It reads the built types in
  dist, not src: a type the build writes out again (cva's) loses its comments there. A prop is
  listed once, where it is declared, however many parts share it. `--list` prints every one
  missing, by source file and the type that declares it. Run it after `npm run build`.
*/
import { relative } from 'node:path'
import ts from 'typescript'
import { ENTRIES, docOf, exportsOf, own, readTypes, sourceOf } from './read-types.mjs'

const LIST = process.argv.includes('--list')
const { program, checker } = readTypes('check-docs')

/** The type, interface or function a prop is declared in, as its source names it. */
function owner(node) {
  for (let n = node.parent; n; n = n.parent) {
    if (
      (ts.isTypeAliasDeclaration(n) || ts.isInterfaceDeclaration(n) || ts.isFunctionDeclaration(n)) &&
      n.name
    )
      return n.name.text
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name)) return n.name.text
  }
  return '(anonymous)'
}

/** declaration "file:line:name" -> { name, owner, parts } */
const missing = new Map()
let props = 0
let parts = 0
const declared = new Set()

for (const entry of ENTRIES) {
  for (const { name, component, props: type } of exportsOf(program, checker, entry)) {
    if (!component || !type) continue
    parts++
    const seen = new Set()
    for (const part of type.isUnion() ? type.types : [type]) {
      for (const p of checker.getPropertiesOfType(part)) {
        const pDecl = p.declarations?.[0]
        if (!pDecl || !own(pDecl.getSourceFile().fileName) || seen.has(p.name)) continue
        seen.add(p.name)
        props++
        const file = relative(process.cwd(), pDecl.getSourceFile().fileName)
        // file:line:name, as a one-line type can declare several
        const at = `${file}:${pDecl.getSourceFile().getLineAndCharacterOfPosition(pDecl.getStart()).line + 1}:${p.name}`
        declared.add(at)
        if (docOf(checker, p)) continue
        const row = missing.get(at) ?? { name: p.name, owner: owner(pDecl), parts: new Set() }
        row.parts.add(`${entry.replace(/^dist\/|\/?index\.d\.ts$/g, '') || 'main'}:${name}`)
        missing.set(at, row)
      }
    }
  }
}

const uses = [...missing.values()].reduce((n, r) => n + r.parts.size, 0)
if (LIST) {
  const byFile = new Map()
  for (const [at, row] of missing) {
    const file = sourceOf(at.split(':')[0])
    byFile.set(file, [
      ...(byFile.get(file) ?? []),
      `${row.owner}: ${row.name} (${[...row.parts].join(', ')})`,
    ])
  }
  for (const [file, rows] of [...byFile].sort()) console.log(`${file}\n  ${rows.sort().join('\n  ')}`)
}
if (missing.size) {
  console.error(
    `check-docs: ${missing.size} of ${declared.size} declared props have no doc comment (${uses} of ${props} rows on ${parts} parts)` +
      (LIST ? '' : '; `npm run docs:check -- --list` names them'),
  )
  process.exit(1)
}
console.log(
  `check-docs: ${declared.size} declared props, each with a doc comment (${props} rows on ${parts} parts)`,
)
