/*
  Sitemap: every page of the site, grouped, as links a person can scan (the XML sitemap for search
  engines is a separate file your framework writes).
  Parts: Heading, Text, Grid, TextLink.
  Bring along: company.ts, shell.tsx. Server-safe.
*/
import { Col, Grid, Heading, Text, TextLink, Wrap } from '@emilirgi/ui'
import { company, pages, type PageKey } from './company'
import { SitePage } from './shell'

const groups: { id: string; title: string; links: { label: string; href: string }[] }[] = [
  {
    id: 'product',
    title: 'Product',
    links: (['home', 'pricing', 'calculator', 'integrations', 'trust', 'classes'] satisfies PageKey[]).map(
      (key) => pages[key],
    ),
  },
  {
    id: 'company',
    title: 'Company',
    links: (['about', 'customers', 'services', 'press', 'jobs', 'journal'] satisfies PageKey[]).map(
      (key) => pages[key],
    ),
  },
  {
    id: 'help',
    title: 'Help',
    links: [
      ...(['search', 'accessibility', 'sitemap'] satisfies PageKey[]).map((key) => pages[key]),
      { label: 'Service status', href: company.status },
    ],
  },
]

export function SitemapPage() {
  return (
    <SitePage trail={[pages.sitemap]}>
      <Wrap className="pt-8 pb-24">
        <Heading level={1}>Sitemap</Heading>
        <Text size="lead" measure className="mt-4">
          Every page of {company.name}’s site.
        </Text>
        <Grid className="mt-12 gap-y-12">
          {groups.map((group) => (
            <Col
              key={group.id}
              as="section"
              span={{ base: 12, md: 4 }}
              aria-labelledby={`sitemap-${group.id}`}
            >
              <Heading level={2} size="card" id={`sitemap-${group.id}`}>
                {group.title}
              </Heading>
              <ul className="mt-4 border-t border-line">
                {group.links.map((link) => (
                  <li key={link.href} className="border-b border-line">
                    <TextLink href={link.href} className="flex min-h-12 items-center py-3">
                      {link.label}
                    </TextLink>
                  </li>
                ))}
              </ul>
            </Col>
          ))}
        </Grid>
      </Wrap>
    </SitePage>
  )
}
