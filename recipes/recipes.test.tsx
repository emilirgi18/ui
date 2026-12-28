import { readdirSync, readFileSync } from 'node:fs'
import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { quote } from './company'
import { JobApplicationPage } from './job-application'
import { recipes } from './pages'
import { PricingCalculatorPage } from './pricing-calculator'
import { PricingCalculator } from './pricing-calculator-client'
import { SearchResultsPage } from './search-results'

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

describe('the price rule', () => {
  const price = (people: number, bookings: number, period: 'monthly' | 'yearly' = 'monthly') => {
    const q = quote(people, bookings, period)
    return `${q.plan.name} +${q.extraCost} = ${q.total}`
  }

  it('charges nothing extra up to the plan’s bookings, and €2 for each 100 started past them', () => {
    expect(price(1, 0)).toBe('Solo +0 = 9')
    expect(price(1, 100)).toBe('Solo +0 = 9')
    expect(price(1, 101)).toBe('Solo +2 = 11')
    expect(price(1, 200)).toBe('Solo +2 = 11')
    expect(price(1, 201)).toBe('Solo +4 = 13')
  })

  it('takes the cheapest plan that fits the team, even a bigger one', () => {
    expect(price(2, 600)).toBe('Studio +0 = 24')
    expect(price(3, 800)).toBe('Studio +4 = 28')
    expect(price(5, 3000)).toBe('Workshop +20 = 68') // Studio would be 24 + 48
    expect(price(1, 3000)).toBe('Solo +58 = 67') // Workshop would be 68
    expect(price(6, 0)).toBe('Workshop +0 = 48')
    expect(price(15, 2000)).toBe('Workshop +0 = 48')
  })

  it('charges ten months for a year, extras included', () => {
    expect(price(3, 800, 'yearly')).toBe('Studio +40 = 280')
    expect(price(1, 100, 'yearly')).toBe('Solo +0 = 90')
  })

  it('falls back to the biggest plan past its team size', () => {
    expect(price(16, 0)).toBe('Workshop +0 = 48')
  })

  it('works the price out again as the studio changes its answers, and says it', async () => {
    const user = userEvent.setup()
    render(<PricingCalculator />)
    const said = () =>
      document.querySelector('section[aria-labelledby="your-price"] [aria-live]')?.textContent
    expect(said()).toBe('€28 a month, on the Studio plan')
    await user.click(screen.getByRole('radio', { name: 'Yearly' }))
    expect(said()).toBe('€280 a year, on the Studio plan')
    const team = screen.getByRole('textbox', { name: 'People who take bookings' })
    await user.clear(team)
    await user.type(team, '6')
    await user.tab()
    expect(said()).toBe('€480 a year, on the Workshop plan')
  })

  it('shows the default studio’s price on the page', () => {
    expect(text(renderToStaticMarkup(<PricingCalculatorPage />))).toMatch(/€28\s+a month/)
  })
})

describe('the search page with what a URL may bring', () => {
  it('prints a query with markup in it as text', () => {
    const html = renderToStaticMarkup(
      <SearchResultsPage query={'"><script>alert(1)</script><img src=x onerror=alert(1)>'} />,
    )
    expect(html).not.toMatch(/<script>alert|<img src=x/)
    expect(html).toMatch(/&lt;script&gt;/)
  })

  it('keeps a query that holds {page} as text in the page links', () => {
    const html = renderToStaticMarkup(<SearchResultsPage query="{page}" />)
    const links = [...html.matchAll(/href="(\/search\?[^"]*)"/g)].map((m) => m[1])
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) expect(link).toMatch(/^\/search\?q=%7Bpage%7D&amp;page=[12]$/)
  })

  it.each([NaN, -3, 0, 2.5, 999])('keeps page %s to a whole page that exists', (page) => {
    const html = renderToStaticMarkup(<SearchResultsPage page={page} />)
    const pageLinks = [...html.matchAll(/href="\/search\?[^"]*page=([^"&]*)"/g)].map((m) => m[1])
    expect(pageLinks.length).toBeGreaterThan(0)
    for (const n of pageLinks) expect(['1', '2']).toContain(n) // 7 results, 4 a page: pages 1 and 2
  })
})

describe('the job application without a script', () => {
  const html = renderToStaticMarkup(<JobApplicationPage />)
  const form = html.match(/<form[^>]*>/)?.[0] ?? ''

  it('posts multipart to its URL', () => {
    expect(form).toMatch(/action="\/jobs\/support-engineer\/apply"/)
    expect(form).toMatch(/method="post"/)
    // attribute names ignore case in HTML; React writes encType
    expect(form).toMatch(/enctype="multipart\/form-data"/i)
  })

  it('sends FileUpload as the browser’s own required CV input until the script runs', () => {
    expect(html).not.toContain('<noscript>')
    const inputs = html.match(/<input[^>]*type="file"[^>]*>/g) ?? []
    // one file input, so the form posts one `cv` entry
    expect(inputs).toHaveLength(1)
    const input = inputs[0] ?? ''
    expect(input).toMatch(/name="cv"/)
    expect(input).toMatch(/required=""/)
    expect(input).toMatch(/accept="\.pdf,\.doc,\.docx"/)
    expect(input).not.toMatch(/hidden/)
  })

  it('posts the note as ContactForm’s message, with the honeypot', () => {
    expect(html).toMatch(/<textarea[^>]*name="message"/)
    expect(html).toMatch(/name="website"/)
    expect(html).toMatch(/name="link"/)
    expect(html).toMatch(/name="keep"/)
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

  it('build every address of the site from base, so pages under a folder need one edit', () => {
    for (const file of files.filter(
      (file) => !file.endsWith('.test.tsx') && !file.endsWith('.stories.tsx'),
    )) {
      // code only: the notes at the top name paths in backticks
      const code = read(file).replace(/\/\*[\s\S]*?\*\//g, '')
      expect(code, file).not.toMatch(/(href|action|older)(=|: | = )["'`{]*\/[a-z]/)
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
