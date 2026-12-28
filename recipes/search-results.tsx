/*
  Search results: the site's search with the query kept, the hits, the pages; and the answer when
  nothing is found.
  Parts: SiteSearch, SearchResults, Pagination, Heading.
  Bring along: company.ts, shell.tsx. Server-safe: Pagination takes its links as a pattern. The
  sample hits link to pages no recipe makes: a journal post (`/journal/first-reminder`) and two help
  articles (`/help/reminders`, `/help/reminder-email`).
  Wire it: read `q` and `page` from the URL, query your index, pass `hits` and `total`. SiteSearch
  posts `q` to the search page (`pages.search`) with or without a script.
*/
import { Heading, Pagination, TextLink, Wrap } from '@emilirgi/ui'
import { SearchResults, SiteSearch, type SearchHit } from '@emilirgi/ui/site'
import { pages, sitePath } from './company'
import { SitePage } from './shell'

export type SearchResultsPageProps = {
  query?: string
  hits?: SearchHit[]
  total?: number
  page?: number
  perPage?: number
}

const sampleHits: SearchHit[] = [
  {
    title: 'Why the first reminder goes out on day seven',
    href: sitePath('/journal/first-reminder'),
    path: 'Journal',
    excerpt:
      'Most late invoices are paid within two days of a reminder. We send the first one a week after the due date and the second a week later.',
  },
  {
    title: 'Change when reminders go out',
    href: sitePath('/help/reminders'),
    path: 'Help › Invoices',
    excerpt: 'Pick the days for the first and second reminder, or turn reminders off for one client.',
  },
  {
    title: 'Pricing calculator',
    href: sitePath('/pricing/calculator'),
    path: 'Pricing',
    excerpt:
      'Every plan includes invoices, reminders and booking pages. Work out the month from your team and your bookings.',
  },
  {
    title: 'What a client sees in a reminder',
    href: sitePath('/help/reminder-email'),
    path: 'Help › Invoices',
    excerpt:
      'The invoice, what is owed, a link to pay, and your studio’s name as the sender. No Fernlow branding on paid plans.',
  },
]

export function SearchResultsPage({
  query = 'reminders',
  hits = sampleHits,
  total = 7,
  page = 1,
  perPage = 4,
}: SearchResultsPageProps) {
  const totalPages = Math.max(1, Math.ceil(total / perPage))
  return (
    <SitePage trail={[pages.search]}>
      <Wrap className="pt-8 pb-24">
        <Heading level={1}>Search</Heading>
        <SiteSearch action={pages.search.href} defaultValue={query} className="mt-6 max-w-xl" />
        <SearchResults
          className="mt-10 max-w-[68ch]"
          query={query}
          hits={hits}
          total={total}
          pagination={
            // `page` comes from the URL, so anything may arrive: Pagination keeps it a page that exists.
            // The query is encoded, so it can never hold the `{page}` the pattern fills.
            totalPages > 1 ? (
              <Pagination
                page={page}
                totalPages={totalPages}
                href={`${pages.search.href}?q=${encodeURIComponent(query)}&page={page}`}
              />
            ) : null
          }
          empty={
            <p>
              Try a shorter word, or start from <TextLink href={pages.pricing.href}>pricing</TextLink>,{' '}
              <TextLink href={pages.services.href}>setup help</TextLink> or the{' '}
              <TextLink href={pages.sitemap.href}>sitemap</TextLink>.
            </p>
          }
        />
      </Wrap>
    </SitePage>
  )
}
