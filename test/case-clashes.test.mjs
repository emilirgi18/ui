// @vitest-environment node
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { allPaths, builtName, caseClashes } from '../scripts/case-clashes.mjs'

const root = (dir) => fileURLToPath(new URL(`../${dir}`, import.meta.url))

describe('file names', () => {
  it('stay apart on file systems that ignore case (macOS, Windows), as built', () => {
    expect(caseClashes([...allPaths(root('src')), ...allPaths(root('bin'))], builtName)).toEqual([])
  })
  it('finds two paths that differ only in case', () => {
    expect(
      caseClashes(['dist/site/Hours.js', 'dist/site/index.js', 'dist/site/hours.js', 'dist/Site']),
    ).toEqual([['dist/site/Hours.js', 'dist/site/hours.js']])
    expect(caseClashes(['dist/site', 'dist/Site/a.js', 'dist/SITE'])).toEqual([['dist/site', 'dist/SITE']])
  })
  it('finds two sources that build to one file', () => {
    expect(caseClashes(['src/site/Hours.tsx', 'src/site/hours.ts'], builtName)).toEqual([
      ['src/site/Hours.tsx', 'src/site/hours.ts'],
    ])
    expect(caseClashes(['src/site/Hours.tsx', 'src/site/opening-hours.ts'], builtName)).toEqual([])
  })
})
