/*
  The site around every recipe: the header, a breadcrumb trail on inner pages, the footer.
  Server-safe: SiteHeader is the package's client part, given data only; PageTop draws the trail.
  Bring along: company.ts. In Next.js this is your root layout's header and footer, and the trail
  comes from each page.
*/
import type { ReactNode } from 'react'
import { Mark } from '@emilirgi/ui'
import { PageTop, SiteFooter, SiteHeader } from '@emilirgi/ui/site'
import { company, pages, type PageKey } from './company'

const brand = { name: company.name, mark: <Mark>F</Mark>, href: pages.home.href }

const nav: PageKey[] = ['pricing', 'integrations', 'services', 'about', 'jobs']

const footer = [
  { title: 'Product', keys: ['calculator', 'integrations', 'trust', 'classes'] },
  { title: 'Company', keys: ['about', 'customers', 'services', 'press', 'jobs', 'journal'] },
  { title: 'Help', keys: ['search', 'accessibility', 'sitemap'] },
] satisfies { title: string; keys: PageKey[] }[]

const status = { label: 'Service status', href: company.status, external: true }

export type Crumb = { label: string; href: string }

export type SitePageProps = {
  /** The header item to mark as the current section. */
  current?: PageKey
  /**
   * The trail after Home, ending at this page, for a page without a hero (a hero clears the fixed
   * header itself, so a trail above it would sit under the header). It takes the page's top room.
   */
  trail?: Crumb[]
  children: ReactNode
}

export function SitePage({ current, trail, children }: SitePageProps) {
  return (
    <>
      <SiteHeader
        brand={brand}
        items={nav.map((key) => ({ ...pages[key], current: key === current }))}
        action={pages.start}
      />
      <main id="main">
        {/* PageTop clears the fixed header; the last crumb, this page, gets no link */}
        {trail?.length ? <PageTop trail={[pages.home, ...trail]} /> : null}
        {children}
      </main>
      <SiteFooter
        brand={brand}
        lede={company.line}
        columns={footer.map(({ title, keys }) => ({
          title,
          links: [...keys.map((key) => pages[key]), ...(title === 'Help' ? [status] : [])],
        }))}
        copyright={company.copyright}
      />
    </>
  )
}
