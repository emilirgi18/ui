/*
  Maintenance: the site is down on purpose. When it is back, with the time zone named (the server
  cannot know the visitor's), and where to follow. No header or footer: their links would lead to
  pages that are down.
  Parts: NotFound (`code={null}`: left out, it prints 404).
  Bring along: company.ts. Server-safe; serve it as a static file while you work.
*/
import { ButtonLink } from '@emilirgi/ui'
import { NotFound } from '@emilirgi/ui/site'
import { company } from './company'

export type MaintenancePageProps = {
  /** When it is back, written out with its time zone. */
  back?: string
  /** What is being done, in a sentence. */
  why?: string
}

export function MaintenancePage({
  back = '08:00 UTC on Saturday 9 January',
  why = 'We are moving Fernlow to new servers.',
}: MaintenancePageProps) {
  return (
    <main id="main">
      <NotFound
        code={null}
        title="Fernlow is down for planned work"
        lead={`${why} Booking pages and invoices are back by ${back}. Bookings already made are kept.`}
        actions={<ButtonLink href={company.status}>Follow it on the status page</ButtonLink>}
        linksLabel="Need us before then"
        links={[{ label: `Write to ${company.email.hello}`, href: `mailto:${company.email.hello}` }]}
      />
    </main>
  )
}
