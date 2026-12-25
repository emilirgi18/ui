/*
  Error 500: a plain apology, a way to try again, the status page, a way to say it happened.
  Parts: NotFound (with code="500").
  Bring along: company.ts, shell.tsx. Server-safe.
  Wire it: in Next.js, app/error.tsx is a client file that gets `reset`; pass
  `retry={<Button onPress={reset}>Try again</Button>}` (README, "Recipes"). The page sets no HTTP
  status: your server does.
*/
import type { ReactNode } from 'react'
import { ButtonLink, ButtonRow } from '@emilirgi/ui'
import { NotFound } from '@emilirgi/ui/site'
import { company, pages } from './company'
import { SitePage } from './shell'

export type ServerErrorPageProps = {
  /** The main action: a retry button in your error boundary, or a link home. */
  retry?: ReactNode
}

export function ServerErrorPage({ retry }: ServerErrorPageProps) {
  return (
    <SitePage>
      <NotFound
        code="500"
        title="Something went wrong on our side"
        lead="The page did not load. Try again in a minute; if it keeps happening, the status page says whether we already know."
        actions={
          <ButtonRow>
            {retry ?? <ButtonLink href={pages.home.href}>Go to the home page</ButtonLink>}
            <ButtonLink href={company.status} variant="secondary">
              Service status
            </ButtonLink>
          </ButtonRow>
        }
        linksLabel="Or go to"
        links={[
          { label: 'Search the site', href: pages.search.href },
          { label: 'Setup help', href: pages.services.href },
          { label: `Write to ${company.email.hello}`, href: `mailto:${company.email.hello}` },
        ]}
      />
    </SitePage>
  )
}
