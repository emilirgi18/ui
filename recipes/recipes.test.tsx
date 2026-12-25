import { readdirSync, readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { recipes } from './pages'

// paths from the repo root, where the tests run
const here = 'recipes'
const read = (file: string) => readFileSync(`${here}/${file}`, 'utf8')

const text = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/g, ' ')

describe.each(recipes)('$name renders on the server', ({ Page }) => {
  const html = renderToStaticMarkup(<Page />)

  it('has one h1, inside main', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(html.indexOf('<h1')).toBeGreaterThan(html.indexOf('<main'))
  })

  it('links only to its own site, https on .example, or mail on .example', () => {
    const hrefs = [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]!.replace(/&amp;/g, '&'))
    for (const href of hrefs) {
      const ok =
        /^\/(?!\/)/.test(href) ||
        href.startsWith('#') ||
        /^https:\/\/[a-z0-9.-]+\.example(\/|$)/.test(href) ||
        /^mailto:[^@]+@[a-z0-9.-]+\.example$/.test(href)
      expect(ok, href).toBe(true)
    }
  })

  it('prints no phone number, house number or postcode', () => {
    const words = text(html)
    expect(words).not.toMatch(/\+\d|\b\d{3,4}[ -]\d{3,4}\b/)
    expect(words).not.toMatch(/\b\d+[a-z]?,? (Street|Road|Lane|Row|Quay|Square)\b/i)
  })

  it('keeps unslop’s copy rules: no exclamation mark, no emoji', () => {
    const words = text(html)
    expect(words).not.toMatch(/!/)
    expect(words).not.toMatch(/(?![©®™])\p{Extended_Pictographic}/u)
  })
})

describe('the recipe files', () => {
  const files = readdirSync(here).filter((file) => file.endsWith('.tsx') || file.endsWith('.ts'))

  it('write no style prop: only the parts the README lists write a style attribute', () => {
    for (const file of files.filter((file) => !file.endsWith('.test.tsx'))) {
      expect(read(file), file).not.toMatch(/\bstyle=\{/)
    }
  })

  it('import the package by name only, never its source or build', () => {
    for (const file of files) {
      expect(read(file), file).not.toMatch(/from '(\.\.\/)+(src|dist)\//)
    }
  })

  it('cover every page file', () => {
    const pageFiles = files.filter((file) => read(file).match(/^export function (?!SitePage\()\w+Page\(/m))
    expect(pageFiles.sort()).toEqual(recipes.map((recipe) => recipe.file).sort())
  })
})

describe('the aliases', () => {
  const exports = JSON.parse(readFileSync('package.json', 'utf8')).exports as Record<
    string,
    { default: string }
  >
  const paths = JSON.parse(read('tsconfig.json')).compilerOptions.paths as Record<string, [string]>

  it.each(Object.entries(paths))(
    '%s is the source of what the package exports under that name',
    (name, [path]) => {
      const subpath = name.replace('@emilirgi/ui', '.')
      const built = path.replace('../src/', './dist/').replace(/\.ts$/, '.js')
      expect(exports[subpath]?.default).toBe(built)
    },
  )

  it('Storybook and Vitest alias the same names to the same files', () => {
    for (const config of ['../.storybook/main.ts', '../vitest.config.ts']) {
      const source = read(config)
      for (const [name, [path]] of Object.entries(paths)) {
        const pattern = `/^${name.replace(/[/@]/g, (c) => (c === '/' ? '\\/' : c))}$/`
        expect(source, config).toContain(pattern)
        expect(source, config).toContain(`source('${path.replace('../src/', '')}')`)
      }
    }
  })
})
