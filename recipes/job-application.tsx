/*
  Job application: a CV and a note, posted with or without a script.
  Parts: ContactForm, TextField, FileUpload, Checkbox (in job-application-form.tsx).
  Bring along: company.ts, shell.tsx, job.tsx (the job's facts), job-application-form.tsx.
  Wire it: `action` is your URL or a React action; it gets `name`, `email`, `message`, `link`, one
  `cv` file, `keep` and the honeypot `website`. Check the file again on your server (its type by
  content, its size): `accept` and the 5 MB limit are only the browser's. Store CVs as your privacy
  notice says, and delete them when it says.
*/
import { Col, Grid, Heading, Text, TextLink, Wrap } from '@emilirgi/ui'
import { company, pages } from './company'
import { job } from './job'
import { JobApplicationForm, type JobApplicationFormProps } from './job-application-form'
import { SitePage } from './shell'

export type JobApplicationPageProps = Partial<JobApplicationFormProps>

export function JobApplicationPage({ action = job.apply, ...props }: JobApplicationPageProps) {
  return (
    <SitePage
      current="jobs"
      trail={[pages.jobs, { label: job.title, href: job.href }, { label: 'Apply', href: job.apply }]}
    >
      <Wrap className="pt-8 pb-24">
        <Grid className="gap-y-10">
          <Col span={{ base: 12, lg: 4 }}>
            <Heading level={1}>Apply: {job.title}</Heading>
            <Text className="mt-4">{job.line}</Text>
            <Text size="small" tone="muted" className="mt-6">
              Mira and Ines read every application. We keep it for the length of this hiring round, or six
              months if you tick the box, then delete it. Questions:{' '}
              <TextLink href={`mailto:${company.email.jobs}`}>{company.email.jobs}</TextLink>.
            </Text>
          </Col>
          <Col span={{ base: 12, lg: 7 }} start={{ lg: 6 }}>
            <JobApplicationForm action={action} {...props} />
          </Col>
        </Grid>
      </Wrap>
    </SitePage>
  )
}
