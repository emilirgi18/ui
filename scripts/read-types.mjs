/*
  The package's published types, read as the docs site and an editor read them: the four entries'
  `.d.ts` in dist, after `npm run build`. Used by check-docs.mjs and skill-parts.mjs.
*/
import { existsSync, readFileSync } from 'node:fs'
import { relative } from 'node:path'
import ts from 'typescript'

export const ENTRIES = [
  'dist/index.d.ts',
  'dist/site/index.d.ts',
  'dist/charts/index.d.ts',
  'dist/react-hook-form/index.d.ts',
]

/** The import path an entry is published as: `@emilirgi/ui/site`. */
export const importPath = (entry) =>
  `@emilirgi/ui${entry.replace(/^dist|\/?index\.d\.ts$/g, '').replace(/^(?=[^/])/, '/')}`

/** The package's own files, not React Aria's or React's. */
export const own = (file) => file.startsWith(process.cwd() + '/dist/')

/** The checker over the built entries; stops the script when there is no build. */
export function readTypes(script) {
  if (!ENTRIES.every((e) => existsSync(e))) {
    console.error(`${script}: no built types in dist; run \`npm run build\` first`)
    process.exit(1)
  }
  const config = ts.getParsedCommandLineOfConfigFile(
    'tsconfig.build.json',
    {},
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => {} },
  )
  const program = ts.createProgram(ENTRIES, { ...config.options, noEmit: true })
  return { program, checker: program.getTypeChecker() }
}

const flags = ts.TypeFormatFlags.NoTruncation

/**
 * Every value an entry exports, in the order it exports them: its name, its symbol and first
 * declaration, and for a component (a capital name whose call returns an element) the type of the
 * props it takes.
 */
export function exportsOf(program, checker, entry) {
  const sf = program.getSourceFile(entry)
  const mod = sf && checker.getSymbolAtLocation(sf)
  if (!mod) throw new Error(`The TypeScript checker cannot read ${entry}`)
  const out = []
  for (const exported of checker.getExportsOfModule(mod)) {
    const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported
    const decl = symbol.declarations?.[0]
    if (!decl || !(symbol.flags & ts.SymbolFlags.Value)) continue
    const sig = checker.getTypeOfSymbolAtLocation(symbol, decl).getCallSignatures()[0]
    const component =
      /^[A-Z]/.test(exported.name) &&
      sig !== undefined &&
      /Element|ReactNode/.test(checker.typeToString(sig.getReturnType(), undefined, flags))
    const param = component ? sig.getParameters()[0] : undefined
    const props = param && checker.getTypeOfSymbolAtLocation(param, param.valueDeclaration ?? decl)
    out.push({ name: exported.name, symbol, decl, component, props })
  }
  return out
}

/** A symbol's doc comment as plain text. */
export const docOf = (checker, symbol) =>
  ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim()

/** Does the module that declares it run in the browser (its built file starts with 'use client')? */
export function runsInBrowser(decl) {
  const js = decl.getSourceFile().fileName.replace(/\.d\.ts$/, '.js')
  return existsSync(js) && /^\s*['"]use client['"]/.test(readFileSync(js, 'utf8'))
}

/** dist/x/Y.d.ts -> src/x/Y.tsx (or .ts), the file to edit. */
export function sourceOf(file) {
  const base = relative(process.cwd(), file)
    .replace(/^dist\//, 'src/')
    .replace(/\.d\.ts$/, '')
  return [`${base}.tsx`, `${base}.ts`].find((f) => existsSync(f)) ?? file
}
