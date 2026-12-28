/*
  Job detail: the role, what you would do, who with, the terms, and the way to apply.
  Parts: Heading, Text, Grid, Prose, DescriptionList, ButtonLink.
  Bring along: company.ts, shell.tsx. Server-safe.
*/
import {
  ButtonLink,
  ButtonRow,
  Col,
  DescriptionList,
  Grid,
  Heading,
  Text,
  TextLink,
  Wrap,
} from '@emilirgi/ui'
import { Prose } from '@emilirgi/ui/site'
import { company, pages, sitePath } from './company'
import { SitePage } from './shell'

export const job = {
  id: 'support-engineer',
  title: 'Support engineer',
  line: 'Varsby or remote in the EU · 32 hours a week',
  href: sitePath('/jobs/support-engineer'),
  apply: sitePath('/jobs/support-engineer/apply'),
} as const

export function JobPage() {
  return (
    <SitePage current="jobs" trail={[pages.jobs, { label: job.title, href: job.href }]}>
      <Wrap className="pt-8 pb-24">
        <Heading level={1}>{job.title}</Heading>
        <Text size="lead" tone="muted" className="mt-3">
          {job.line}
        </Text>
        <Grid className="mt-12 gap-y-12">
          <Col span={{ base: 12, lg: 7 }}>
            <Prose>
              <p>
                Studios write to us when a booking page will not take a payment at nine on a Saturday. You
                would be the person who answers, finds out why, and makes sure it does not happen to the next
                studio.
              </p>
              <h2>What you would do</h2>
              <ul>
                <li>
                  Answer studios by email and, when it helps, on a call, in English and one more language.
                </li>
                <li>
                  Read logs and the database to find what went wrong, and write it up for the engineers.
                </li>
                <li>Fix small things yourself: a wrong word, a broken link, an import that needs a hand.</li>
                <li>Write the help pages people find before they write to us.</li>
              </ul>
              <h2>Who you would work with</h2>
              <p>
                Mira, who answers every first email herself, and two engineers who take a support week each
                month. You would sit in Varsby with the support and finance team, or work from home and visit
                four times a year.
              </p>
              <h2>What we ask</h2>
              <ul>
                <li>Two years answering customers of a software product.</li>
                <li>Enough SQL to find a booking and the invoice it made.</li>
                <li>Plain, kind writing. We read your note before your CV.</li>
              </ul>
            </Prose>
          </Col>
          <Col span={{ base: 12, lg: 4 }} start={{ lg: 9 }}>
            <Heading level={2} size="h3">
              The terms
            </Heading>
            <DescriptionList
              className="mt-4"
              items={[
                { term: 'Where', details: 'Varsby, Mill Row, or remote in the EU' },
                { term: 'Hours', details: '32 a week, Monday to Thursday' },
                { term: 'Pay', details: '€48,000 to €56,000 a year' },
                { term: 'Starts', details: 'March 2027' },
                { term: 'Apply by', details: '31 January 2027' },
              ]}
            />
            <ButtonRow className="mt-8">
              <ButtonLink href={job.apply}>Apply for this job</ButtonLink>
            </ButtonRow>
            <Text size="small" tone="muted" className="mt-4">
              Questions first? Write to{' '}
              <TextLink href={`mailto:${company.email.jobs}`}>{company.email.jobs}</TextLink>.
            </Text>
          </Col>
        </Grid>
      </Wrap>
    </SitePage>
  )
}
