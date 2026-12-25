/*
  Quotes: up to nine people in their own words, in rows of three, never moving (no wall, no
  marquee). Every quote here is sample content: publish only what your customers said and agreed
  to, with their names.
  Parts: QuoteRow, Heading, Text.
  Bring along: company.ts (the sample quotes), shell.tsx. Server-safe.
*/
import { Heading, Text, Wrap } from '@emilirgi/ui'
import { QuoteRow } from '@emilirgi/ui/site'
import { pages, sample } from './company'
import { SitePage } from './shell'

export function QuotesPage() {
  // rows of three: QuoteRow takes two or three
  const [a, b, c, d, e, f, g, h, i] = sample.quotes
  const rows = [
    [a, b, c],
    [d, e, f],
    [g, h, i],
  ] as const
  return (
    <SitePage current={undefined} trail={[pages.customers]}>
      <Wrap className="pt-8 pb-24">
        <Heading level={1}>What studios say</Heading>
        <Text size="lead" measure className="mt-4">
          Nine studio owners on what changed when bookings and invoices moved to Fernlow.
        </Text>
        <div className="mt-12 flex flex-col gap-(--card-gap)">
          {rows.map((row) => (
            <QuoteRow key={row[0].id} items={row} />
          ))}
        </div>
      </Wrap>
    </SitePage>
  )
}
