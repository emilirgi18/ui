/*
  Integrations: a directory filtered by kind. The filter is links (`?kind=`), so the server answers
  it and it works without a script. Fernlow's list is open standards and kinds of tool, so no other
  company's name or logo is used; put your real integrations, with their owners' permission for
  any logo.
  Parts: Heading, Text, TagFilter, FeatureGrid, Mark (the package has no icon set).
  Bring along: company.ts, shell.tsx. Server-safe (TagFilter is a client part given links). Each
  card links to the integration's own page (`/integrations/<id>`, ten of them), which no recipe
  makes: write them, or drop the cards' links.
*/
import { Heading, Mark, Text, Wrap } from '@emilirgi/ui'
import { FeatureGrid, TagFilter } from '@emilirgi/ui/site'
import { pages } from './company'
import { SitePage } from './shell'

const kinds = [
  { id: 'calendars', label: 'Calendars' },
  { id: 'payments', label: 'Payments' },
  { id: 'accounting', label: 'Accounting' },
  { id: 'messages', label: 'Messages' },
  { id: 'developers', label: 'Developers' },
] as const

type Kind = (typeof kinds)[number]['id']

const integrations: { id: string; kind: Kind; mark: string; title: string; text: string }[] = [
  {
    id: 'caldav',
    kind: 'calendars',
    mark: 'C',
    title: 'CalDAV calendars',
    text: 'Bookings show in any calendar that speaks CalDAV, and busy times there close slots in Fernlow.',
  },
  {
    id: 'ics',
    kind: 'calendars',
    mark: 'i',
    title: 'Calendar feeds',
    text: 'A private iCalendar feed of your bookings, for calendars that can only subscribe.',
  },
  {
    id: 'sepa',
    kind: 'payments',
    mark: 'S',
    title: 'SEPA Direct Debit',
    text: 'Monthly clients pay by direct debit; the invoice is marked paid when the money arrives.',
  },
  {
    id: 'pay-links',
    kind: 'payments',
    mark: 'P',
    title: 'Payment links',
    text: 'Every invoice carries a link to pay by card or bank transfer.',
  },
  {
    id: 'csv',
    kind: 'accounting',
    mark: 'C',
    title: 'Spreadsheet export',
    text: 'Invoices, payments and clients as CSV files, for any accounting tool.',
  },
  {
    id: 'ubl',
    kind: 'accounting',
    mark: 'U',
    title: 'UBL invoices',
    text: 'Invoices as UBL files your accountant’s software reads without retyping.',
  },
  {
    id: 'peppol',
    kind: 'accounting',
    mark: 'P',
    title: 'Peppol e-invoicing',
    text: 'Send invoices to businesses and public bodies through the Peppol network.',
  },
  {
    id: 'smtp',
    kind: 'messages',
    mark: 'E',
    title: 'Your own email address',
    text: 'Invoices and reminders leave from your studio’s address, not ours.',
  },
  {
    id: 'webhooks',
    kind: 'developers',
    mark: 'W',
    title: 'Webhooks',
    text: 'A signed message to your server when a booking is made, moved or paid.',
  },
  {
    id: 'api',
    kind: 'developers',
    mark: 'A',
    title: 'REST API',
    text: 'Read and write bookings, clients and invoices from your own code.',
  },
]

export type IntegrationsPageProps = {
  /** The kind picked in the filter, from `?kind=`. */
  kind?: string
}

export function IntegrationsPage({ kind }: IntegrationsPageProps) {
  const current = kinds.some((k) => k.id === kind) ? kind : undefined
  const shown = current ? integrations.filter((item) => item.kind === current) : integrations
  return (
    <SitePage current="integrations" trail={[pages.integrations]}>
      <Wrap className="pt-8 pb-24">
        <Heading level={1}>Integrations</Heading>
        <Text size="lead" measure className="mt-4">
          Fernlow works with your calendar, your bank and your accountant’s software through open standards.
        </Text>
        <TagFilter
          className="mt-10"
          label="Kind of integration"
          all={{ label: 'All', href: pages.integrations.href, count: integrations.length }}
          tags={kinds.map((k) => ({
            id: k.id,
            label: k.label,
            href: `${pages.integrations.href}?kind=${k.id}`,
            count: integrations.filter((item) => item.kind === k.id).length,
          }))}
          current={current}
        />
        {/* the cards sit straight under the h1, so their titles are h2 */}
        <FeatureGrid
          className="mt-10"
          titleLevel={2}
          items={shown.map((item) => ({
            id: item.id,
            title: item.title,
            text: item.text,
            icon: <Mark>{item.mark}</Mark>,
            href: `${pages.integrations.href}/${item.id}`,
          }))}
        />
      </Wrap>
    </SitePage>
  )
}
