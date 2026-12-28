/*
  Trust and data: where a customer's data lives, who can see it, what happens when something goes
  wrong, and where to report a security problem.
  Parts: Heading, Text, FeatureGrid, DescriptionList, Badge, Callout, FAQ.
  Bring along: company.ts, shell.tsx. Server-safe.
  Write your own: every claim here is Fernlow's; a trust page must say only what is true of you.
*/
import { Badge, Col, DescriptionList, Grid, Heading, Text, TextLink, Wrap } from '@emilirgi/ui'
import { Callout, FAQ, FeatureGrid } from '@emilirgi/ui/site'
import { company, pages } from './company'
import { SitePage } from './shell'

const facts = [
  {
    id: 'where',
    title: 'Where it lives',
    text: 'On servers in the EU, in Germany and Finland. Nothing is copied outside the EU.',
  },
  {
    id: 'who',
    title: 'Who can see it',
    text: 'You and the people you invite. Support sees your studio only when you share access, for seven days.',
  },
  {
    id: 'cards',
    title: 'Card payments',
    text: 'Card numbers go to the payment provider and never reach Fernlow’s servers.',
  },
  {
    id: 'backups',
    title: 'Backups',
    text: 'Every night, kept for 30 days. Once a month we restore one to check it works.',
  },
  {
    id: 'sign-in',
    title: 'Signing in',
    text: 'With a passkey, or a password and a second step. You see every device that is signed in.',
  },
  {
    id: 'leaving',
    title: 'Leaving',
    text: 'Export everything as spreadsheets at any time. Thirty days after you close, it is deleted.',
  },
]

const questions = [
  {
    id: 'dpa',
    question: 'Do you sign a data processing agreement?',
    answer: <p>Yes, on every plan. It is part of the terms you accept; we send a signed copy on request.</p>,
  },
  {
    id: 'subprocessors',
    question: 'Who else handles our data?',
    answer: (
      <p>
        A hosting company, a payment provider and an email service, all in the EU. The list and each one’s
        role is in the agreement.
      </p>
    ),
  },
  {
    id: 'breach',
    question: 'What happens if something goes wrong?',
    answer: (
      <p>
        We tell every affected studio within 72 hours, by email and on the status page, with what happened and
        what we did.
      </p>
    ),
  },
]

export function TrustPage() {
  return (
    <SitePage current={undefined} trail={[pages.trust]}>
      <Wrap className="pt-8 pb-24">
        <Heading level={1}>Trust and data</Heading>
        <Text size="lead" measure className="mt-4">
          Where your studio’s data lives, who can see it, and what we do when something goes wrong.
        </Text>
        <Heading level={2} size="h3" className="mt-12">
          How we look after it
        </Heading>
        <FeatureGrid items={facts} className="mt-6" />
        <Grid className="mt-20 gap-y-12">
          <Col span={{ base: 12, lg: 5 }}>
            <Heading level={2} size="h3">
              At a glance
            </Heading>
            <DescriptionList
              className="mt-4"
              items={[
                { term: 'Data stored in', details: 'The European Union' },
                { term: 'Backups', details: 'Nightly, kept 30 days' },
                { term: 'Data processing agreement', details: <Badge tone="success">On every plan</Badge> },
                {
                  term: 'Uptime',
                  details: (
                    <TextLink href={company.status} arrow>
                      Live on the status page
                    </TextLink>
                  ),
                },
              ]}
            />
            <Callout tone="note" title="Found a security problem?" className="mt-10">
              <p>
                Write to{' '}
                <TextLink href={`mailto:${company.email.security}`}>{company.email.security}</TextLink>. We
                answer within two working days, tell you what we fix, and take no legal action over a report
                made in good faith.
              </p>
            </Callout>
          </Col>
          <Col span={{ base: 12, lg: 6 }} start={{ lg: 7 }}>
            <Heading level={2} size="h3">
              Questions
            </Heading>
            <FAQ items={questions} className="mt-4" />
          </Col>
        </Grid>
      </Wrap>
    </SitePage>
  )
}
