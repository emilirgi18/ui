/*
  Thank you: after a sign-up or an order, what happened, what happens next, where to go.
  Parts: CentredHero, Section, SectionHead, Steps, ActionBand.
  Bring along: company.ts, shell.tsx. Server-safe.
*/
import { ButtonLink, ButtonRow } from '@emilirgi/ui'
import { ActionBand, CentredHero, Section, SectionHead, Steps } from '@emilirgi/ui/site'
import { pages } from './company'
import { SitePage } from './shell'

export type ThankYouPageProps = {
  /** When the free month ends, as the visitor should read it. */
  ends?: string
}

const first = [
  {
    id: 'page',
    title: 'Set up your booking page',
    text: 'Your studio’s name, its rooms and the hours you take bookings. It takes ten minutes.',
  },
  {
    id: 'classes',
    title: 'Add a class or two',
    text: 'A name, a length and a price. Fernlow writes the invoice from them when someone books.',
  },
  {
    id: 'clients',
    title: 'Bring your clients',
    text: 'Paste them from a spreadsheet, or invite them from the booking page as they come.',
  },
]

export function ThankYouPage({ ends = '8 February' }: ThankYouPageProps) {
  return (
    <SitePage>
      <CentredHero
        title="Your free month has started"
        lead={`We sent a receipt and a sign-in link to the email you gave. Nothing is charged before ${ends}, and we remind you a week before.`}
        actions={
          <ButtonRow>
            <ButtonLink href="https://app.fernlow.example">Open Fernlow</ButtonLink>
            <ButtonLink href={`${pages.journal.href}/first-week`} variant="secondary">
              Read the first-week guide
            </ButtonLink>
          </ButtonRow>
        }
      />

      <Section id="first" ground="surface" aria-labelledby="first-title">
        <SectionHead
          id="first-title"
          title="Three things to do first"
          intro="In this order, in about an hour."
        />
        <Steps items={first} />
        {/* padding on a wrapper: on the band itself it would go inside its panel */}
        <div className="mt-auto pt-16">
          <ActionBand
            id="move"
            title="Coming from another tool?"
            line="We move your clients, classes and open invoices for you, and you check them first."
            actions={
              <ButtonRow>
                <ButtonLink href={pages.services.href}>See setup help</ButtonLink>
              </ButtonRow>
            }
          />
        </div>
      </Section>
    </SitePage>
  )
}
