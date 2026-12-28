/*
  Press: the facts a writer checks, the releases, the press kit, who to call. The mentions are
  sample content: list only the places that wrote about you.
  Parts: Heading, Text, FigureBand, ButtonLink, PostList, LogoRow, ContactDetails.
  Bring along: company.ts, shell.tsx. Server-safe. It links to pages no recipe makes, for you to
  write or drop: the three releases (`/press/deposits`, `/press/varsby`, `/press/booking-pages`)
  and the press kit's file (`/press/fernlow-press-kit.zip`).
*/
import { ButtonLink, ButtonRow, Col, Grid, Heading, Text, Wrap } from '@emilirgi/ui'
import { ContactDetails, FigureBand, LogoRow, PostList, type Post } from '@emilirgi/ui/site'
import { company, pages, people, sample, sitePath } from './company'
import { SitePage } from './shell'

const releases: Post[] = [
  {
    id: 'deposits',
    title: 'Fernlow adds deposits and waiting lists for classes',
    href: sitePath('/press/deposits'),
    date: '2026-09-15',
    excerpt:
      'Studios can take a deposit when a class is booked and offer a cancelled place to the next person.',
  },
  {
    id: 'varsby',
    title: 'Fernlow opens a second office, in Varsby',
    href: sitePath('/press/varsby'),
    date: '2024-03-04',
    excerpt: 'Support and finance move to Mill Row, closer to the studios in the south.',
  },
  {
    id: 'booking-pages',
    title: 'Booking pages: a link clients pick a slot from',
    href: sitePath('/press/booking-pages'),
    date: '2022-05-10',
    excerpt: 'One link in a bio or an email shows a studio’s free times and takes the booking.',
  },
]

export function PressPage() {
  const founder = people[0]
  return (
    <SitePage trail={[pages.press]}>
      <Wrap className="pt-8 pb-24">
        <Heading level={1}>Press</Heading>
        <Text size="lead" measure className="mt-4">
          Facts, pictures and a person to talk to about {company.name}.
        </Text>
        <FigureBand
          className="mt-12"
          items={[
            { id: 'founded', value: String(company.founded), label: `founded in ${company.offices[0].town}` },
            { id: 'team', value: String(company.team), label: 'people' },
            {
              id: 'offices',
              value: String(company.offices.length),
              label: company.offices.map((o) => o.town).join(' and '),
            },
          ]}
        />
        <Grid className="mt-16 gap-y-12">
          <Col span={{ base: 12, lg: 7 }}>
            <Heading level={2} size="h3">
              Releases
            </Heading>
            <PostList posts={releases} layout="rows" titleLevel={3} className="mt-6" />
          </Col>
          <Col span={{ base: 12, lg: 4 }} start={{ lg: 9 }} className="flex flex-col gap-12">
            <section aria-labelledby="kit">
              <Heading level={2} size="h3" id="kit">
                Press kit
              </Heading>
              <Text className="mt-3">
                Logos, product screens and photographs of the team, with their credits.
              </Text>
              <ButtonRow className="mt-5">
                <ButtonLink href={sitePath('/press/fernlow-press-kit.zip')} variant="secondary">
                  Download the press kit
                </ButtonLink>
              </ButtonRow>
            </section>
            <section aria-labelledby="contact">
              <Heading level={2} size="h3" id="contact">
                Talk to us
              </Heading>
              <ContactDetails
                className="mt-4"
                ways={[
                  { id: 'person', label: 'Press', value: `${founder.name}, ${founder.role.toLowerCase()}` },
                  {
                    id: 'email',
                    label: 'Email',
                    value: company.email.press,
                    href: `mailto:${company.email.press}`,
                  },
                ]}
                hours="We answer on the same working day."
              />
            </section>
          </Col>
        </Grid>
        {/* sample mentions: replace with the places that wrote about you, or leave the row out */}
        <LogoRow
          className="mt-20"
          label="Written about in"
          // no logo files: LogoRow sets each name as text until you have them
          logos={sample.press.map((outlet) => ({ name: outlet.name }))}
        />
      </Wrap>
    </SitePage>
  )
}
