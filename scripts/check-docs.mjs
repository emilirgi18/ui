/*
  Every part's own props have a doc comment, as the docs site and an editor show them (finding 4 of
  wave 15): for each component an entry exports, the props its first parameter takes that the
  package declares itself (React Aria's and React's carry their own). It reads the built types in
  dist, not src: a type the build writes out again (cva's) loses its comments there. A prop is
  listed once, where it is declared, however many parts share it. `--list` prints every one
  missing, by source file and the type that declares it. Run it after `npm run build`.
*/
import { existsSync } from 'node:fs'
import { relative } from 'node:path'
import ts from 'typescript'

const LIST = process.argv.includes('--list')
const ENTRIES = [
  'dist/index.d.ts',
  'dist/site/index.d.ts',
  'dist/charts/index.d.ts',
  'dist/react-hook-form/index.d.ts',
]
// the package's own files, not React Aria's
const OWN = (file) => file.startsWith(process.cwd() + '/dist/')
if (!ENTRIES.every((e) => existsSync(e))) {
  console.error('check-docs: no built types in dist; run `npm run build` first')
  process.exit(1)
}

const config = ts.getParsedCommandLineOfConfigFile(
  'tsconfig.build.json',
  {},
  { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} },
)
const program = ts.createProgram(ENTRIES, { ...config.options, noEmit: true })
const checker = program.getTypeChecker()
const flags = ts.TypeFormatFlags.NoTruncation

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

/** dist/x/Y.d.ts -> src/x/Y.tsx (or .ts), the file to write the comment in. */
function source(file) {
  const base = file.replace(/^dist\//, 'src/').replace(/\.d\.ts$/, '')
  return [`${base}.tsx`, `${base}.ts`].find((f) => existsSync(f)) ?? file
}

/** declaration "file:line" -> { name, parts } */
const missing = new Map()
let props = 0
let parts = 0
const declared = new Set()

for (const entry of ENTRIES) {
  const sf = program.getSourceFile(entry)
  const mod = sf && checker.getSymbolAtLocation(sf)
  if (!mod) throw new Error(`The TypeScript checker cannot read ${entry}`)
  for (const exported of checker.getExportsOfModule(mod)) {
    const sym = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported
    const decl = sym.declarations?.[0]
    if (!decl || !(sym.flags & ts.SymbolFlags.Value) || !/^[A-Z]/.test(exported.name)) continue
    const sig = checker.getTypeOfSymbolAtLocation(sym, decl).getCallSignatures()[0]
    if (!sig || !/Element|ReactNode/.test(checker.typeToString(sig.getReturnType(), undefined, flags)))
      continue
    const param = sig.getParameters()[0]
    if (!param) continue
    parts++
    const type = checker.getTypeOfSymbolAtLocation(param, param.valueDeclaration ?? decl)
    const seen = new Set()
    for (const part of type.isUnion() ? type.types : [type]) {
      for (const p of checker.getPropertiesOfType(part)) {
        const pDecl = p.declarations?.[0]
        if (!pDecl || !OWN(pDecl.getSourceFile().fileName) || seen.has(p.name)) continue
        seen.add(p.name)
        props++
        const file = relative(process.cwd(), pDecl.getSourceFile().fileName)
        // file:line:name, as a one-line type can declare several
        const at = `${file}:${pDecl.getSourceFile().getLineAndCharacterOfPosition(pDecl.getStart()).line + 1}:${p.name}`
        declared.add(at)
        if (ts.displayPartsToString(p.getDocumentationComment(checker)).trim()) continue
        const row = missing.get(at) ?? { name: p.name, owner: owner(pDecl), parts: new Set() }
        row.parts.add(`${entry.replace(/^dist\/|\/?index\.d\.ts$/g, '') || 'main'}:${exported.name}`)
        missing.set(at, row)
      }
    }
  }
}

const uses = [...missing.values()].reduce((n, r) => n + r.parts.size, 0)
if (LIST) {
  const byFile = new Map()
  for (const [at, row] of missing) {
    const file = source(at.split(':')[0])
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
