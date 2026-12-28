/*
  Services: paid setup help beside the product. What it is, how it runs, what it costs, questions.
  Parts: CentredHero, Section, SectionHead, Steps, Pricing, FAQ, ActionBand.
  Bring along: company.ts, shell.tsx. Server-safe. Its buttons go to a booking page no recipe makes
  (`/services/book`, with `?service=` for a move or training): write it, or point them at your
  Booking page.
*/
import { ButtonLink, ButtonRow } from '@emilirgi/ui'
import { ActionBand, CentredHero, FAQ, Pricing, Section, SectionHead, Steps } from '@emilirgi/ui/site'
import { company, pages, sitePath } from './company'
import { SitePage } from './shell'

const book = { label: 'Book a setup call', href: sitePath('/services/book') }

const steps = [
  {
    id: 'call',
    title: 'A call about what you use now',
    text: 'Thirty minutes on how you take bookings and send invoices today, and what should come over.',
  },
  {
    id: 'move',
    title: 'We move your data',
    text: 'Clients, classes, prices and open invoices, from paper, a spreadsheet or another tool.',
  },
  {
    id: 'check',
    title: 'You check it before it goes live',
    text: 'A copy of your studio to click through. Nothing reaches a client until you say so.',
  },
  {
    id: 'train',
    title: 'Your team gets an hour with us',
    text: 'Taking a booking, moving a class, sending a reminder: on your own studio, not a demo.',
  },
]

const services = [
  {
    id: 'call',
    name: 'Setup call',
    price: '€0',
    period: '30 minutes',
    description: 'For anyone deciding whether to move.',
    features: ['A look at your current setup', 'A plan for the move', 'An answer on cost'],
    action: book,
  },
  {
    id: 'move',
    name: 'Move your data',
    price: '€180',
    period: 'once',
    description: 'We do the move and check it with you.',
    features: ['Clients and their notes', 'Classes and prices', 'Open invoices', 'A copy to check first'],
    action: { label: 'Ask for a move', href: sitePath('/services/book?service=move') },
    highlight: 'Most studios start here',
  },
  {
    id: 'train',
    name: 'Team training',
    price: '€240',
    period: 'once, up to 8 people',
    description: 'An hour on your own studio, online or in Lindmere.',
    features: ['Bookings and waiting lists', 'Invoices and reminders', 'Reports for your accountant'],
    action: { label: 'Book training', href: sitePath('/services/book?service=train') },
  },
]

const questions = [
  {
    id: 'how-long',
    question: 'How long does a move take?',
    answer: <p>Most studios are live within a week of the call. A school with several rooms takes two.</p>,
  },
  {
    id: 'other-tool',
    question: 'Can you move us from another booking tool?',
    answer: (
      <p>
        Yes, from anything that exports a spreadsheet. We tell you on the call if a field will not come over.
      </p>
    ),
  },
  {
    id: 'clients',
    question: 'Will our clients notice?',
    answer: (
      <p>Only when you send the first invoice from Fernlow. Their bookings and dates stay as they were.</p>
    ),
  },
  {
    id: 'refund',
    question: 'What if the move goes wrong?',
    answer: (
      <p>You check a copy before anything goes live. If it is not right, we fix it or you do not pay.</p>
    ),
  },
]

export function ServicesPage() {
  return (
    <SitePage current="services">
      <CentredHero
        title="Setup help from the Fernlow team"
        lead="Move from paper, a spreadsheet or another tool in a week. We bring your clients, classes and open invoices over, then show your team around."
        actions={
          <ButtonRow>
            <ButtonLink href={book.href}>{book.label}</ButtonLink>
            <ButtonLink href="#prices" variant="secondary">
              See what it costs
            </ButtonLink>
          </ButtonRow>
        }
      />

      <Section id="how" ground="surface" aria-labelledby="how-title">
        <SectionHead id="how-title" title="How a move works" intro="Four steps, about a week." />
        <Steps items={steps} />
      </Section>

      <Section id="prices" screens={2} aria-labelledby="prices-title">
        <SectionHead
          id="prices-title"
          title="Three services, fixed prices"
          intro="Prices without VAT, paid after the work is done."
        />
        <Pricing plans={services} />
        <div className="mt-16">
          <SectionHead id="questions-title" level={3} title="Questions" />
          <FAQ items={questions} />
        </div>
        {/* padding on a wrapper: on the band itself it would go inside its panel */}
        <div className="mt-auto pt-16">
          <ActionBand
            id="book"
            title="Not sure what you need?"
            line={`Write to ${company.email.hello} with how you work now. Mira answers within a day.`}
            actions={
              <ButtonRow>
                <ButtonLink href={book.href}>{book.label}</ButtonLink>
                <ButtonLink href={pages.calculator.href} variant="secondary">
                  Work out your plan
                </ButtonLink>
              </ButtonRow>
            }
          />
        </div>
      </Section>
    </SitePage>
  )
}
