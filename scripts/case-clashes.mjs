/*
  macOS and Windows file systems ignore case by default: two paths that differ only in case install
  as one file, and the second overwrites the first (site/Hours.js and site/hours.js did, up to 0.4).
  check-dist runs this over dist; test/case-clashes.test.mjs runs it over src (as built) and bin.
*/
import { readdirSync } from 'node:fs'
import { join } from 'node:path'

/** Every file and folder under `dir`. */
export const allPaths = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const p = join(dir, entry.name)
    return entry.isDirectory() ? [p, ...allPaths(p)] : [p]
  })

/** A source path as tsc writes it: `Hours.tsx` and `hours.ts` both become `.js`. */
export const builtName = (p) => p.replace(/\.tsx?$/, '.js')

/**
 * Each pair of paths that would be one path on a file system that ignores case, once `name` maps
 * them (by default as they are).
 */
export const caseClashes = (paths, name = (p) => p) => {
  const seen = new Map()
  const clashes = []
  for (const p of paths) {
    const key = name(p).toLowerCase()
    const first = seen.get(key)
    if (first === undefined) seen.set(key, p)
    else clashes.push([first, p])
  }
  return clashes
}
