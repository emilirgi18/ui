/*
  About: the story, what the company believes, the people and the years, a way to write.
  Parts: SplitHero, Section, SectionHead, FeatureGrid, FigureBand, PeopleRow, TimelineList, ActionBand.
  Bring along: company.ts, shell.tsx, product-preview.tsx, receipt.tsx. Server-safe.
  The team has no photographs yet, so PeopleRow sets each person's initials in a circle; give each a
  `photo` when you have one.
*/
import { ButtonLink, ButtonRow, Col, Grid, Heading } from '@emilirgi/ui'
import {
  ActionBand,
  FeatureGrid,
  FigureBand,
  PeopleRow,
  Section,
  SectionHead,
  SplitHero,
  TimelineList,
} from '@emilirgi/ui/site'
import { company, pages, people, sample } from './company'
import { ProductPreview } from './product-preview'
import { SitePage } from './shell'

const beliefs = [
  {
    id: 'paid',
    title: 'Getting paid is part of the work',
    text: 'A class is not over until it is paid for. Fernlow sends the invoice when the booking is made and the reminder when it is late, so nobody has to ask.',
  },
  {
    id: 'plain',
    title: 'Plain words on every invoice',
    text: 'What was booked, on which day, for how much. Clients read an invoice once; it should answer every question they would have written to ask.',
  },
  {
    id: 'small',
    title: 'Small studios first',
    text: 'One person with one wheel uses the same Fernlow as a school with nine rooms. We price by the room, not by the feature.',
  },
]

const years = [
  { when: '2026', text: 'Deposits and waiting lists for classes.' },
  { when: '2024', text: 'The Varsby office opens for support and finance.' },
  { when: '2022', text: 'Booking pages: a link clients pick a slot from.' },
  { when: '2019', text: 'Fernlow starts in a ceramics studio in Lindmere.' },
]

export function AboutPage() {
  return (
    <SitePage current="about">
      <SplitHero
        title="Made in a pottery studio"
        lead={`In ${company.founded} Ines Varga was losing every Sunday to invoices. The tool she wrote for her own pottery classes now books and bills for other studios too.`}
        actions={
          <ButtonRow>
            <ButtonLink href={pages.start.href}>{pages.start.label}</ButtonLink>
            <ButtonLink href={pages.jobs.href} variant="secondary">
              See open jobs
            </ButtonLink>
          </ButtonRow>
        }
        visual={<ProductPreview />}
      />

      <Section id="beliefs" ground="surface" aria-labelledby="beliefs-title">
        <SectionHead
          id="beliefs-title"
          title="What we hold to"
          intro="Three rules we check every change against."
        />
        <FeatureGrid items={beliefs} layout="list" />
        {/* sample figures: replace with your own */}
        <FigureBand items={[...sample.figures]} className="mt-auto pt-12" />
      </Section>

      <Section id="people" aria-labelledby="people-title">
        <SectionHead
          id="people-title"
          title="Who makes Fernlow"
          intro={`${company.team} of us, in ${company.offices.map((office) => office.town).join(' and ')}.`}
        />
        <PeopleRow people={[...people]} />
        <Grid className="mt-16">
          <Col span={{ base: 12, lg: 6 }}>
            <Heading level={3}>Since {company.founded}</Heading>
            <TimelineList entries={years} className="mt-6" />
          </Col>
        </Grid>
        {/* padding on a wrapper: on the band itself it would go inside its panel */}
        <div className="mt-auto pt-16">
          <ActionBand
            id="write"
            title="Write to us"
            line={`Ines reads ${company.email.hello}. Visits to Old Quay are by arrangement.`}
            actions={
              <ButtonRow>
                <ButtonLink href={`mailto:${company.email.hello}`}>Email Fernlow</ButtonLink>
                <ButtonLink href={pages.press.href} variant="secondary">
                  Press and facts
                </ButtonLink>
              </ButtonRow>
            }
          />
        </div>
      </Section>
    </SitePage>
  )
}
