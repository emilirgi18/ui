/*
  Accessibility statement: what the site meets, what does not work yet and the way round it, how to
  report a barrier, and when it was checked.
  Parts: Heading, Text, Grid, OnThisPage, Prose, ContactDetails, DescriptionList.
  Bring along: company.ts, shell.tsx. Server-safe (OnThisPage is a client part given data).
  Write your own: every line below is Fernlow's, and a statement must say what is true of your site.
*/
import { Col, DescriptionList, Grid, Heading, Text, Wrap } from '@emilirgi/ui'
import { ContactDetails, OnThisPage, Prose } from '@emilirgi/ui/site'
import { company, pages } from './company'
import { SitePage } from './shell'

const contents = [
  { id: 'aim', label: 'What we aim for' },
  { id: 'gaps', label: 'What does not work yet' },
  { id: 'report', label: 'Tell us about a barrier' },
  { id: 'dates', label: 'Dates' },
]

export function AccessibilityPage() {
  return (
    <SitePage trail={[pages.accessibility]}>
      <Wrap className="pt-8 pb-24">
        <Heading level={1}>Accessibility statement</Heading>
        <Text size="lead" measure className="mt-4">
          This covers fernlow.example, the Fernlow app and the booking pages your clients use.
        </Text>
        <Grid className="mt-12 gap-y-10">
          <Col span={{ base: 12, lg: 3 }}>
            <OnThisPage items={contents} />
          </Col>
          <Col span={{ base: 12, lg: 8, xl: 7 }} start={{ lg: 5 }} className="flex flex-col gap-14">
            <section aria-labelledby="aim">
              <Heading level={2} size="h3" id="aim">
                What we aim for
              </Heading>
              <Prose className="mt-4">
                <p>
                  WCAG 2.2 at level AA, everywhere a person books, pays or manages a studio. We test with a
                  keyboard, with NVDA and VoiceOver, at 200% text and at 320 pixels wide, and run automated
                  checks on every release.
                </p>
              </Prose>
            </section>
            <section aria-labelledby="gaps">
              <Heading level={2} size="h3" id="gaps">
                What does not work yet
              </Heading>
              <Prose className="mt-4">
                <ul>
                  <li>
                    Invoices sent before March 2024 are PDF files without tags, so a screen reader reads each
                    as one block. Ask us and we send a tagged copy the same day.
                  </li>
                  <li>
                    Classes on the calendar move by dragging only on the week view. The Move button on each
                    class does the same with a keyboard.
                  </li>
                  <li>
                    The yearly report’s chart tells its two lines apart by colour alone. Its table view has
                    the same figures; a fix ships in February.
                  </li>
                </ul>
              </Prose>
            </section>
            <section aria-labelledby="report">
              <Heading level={2} size="h3" id="report">
                Tell us about a barrier
              </Heading>
              <Prose className="mt-4">
                <p>
                  If something on the site or in the app stops you, write to us. Say which page and what
                  happened; we answer within five working days and tell you when it is fixed.
                </p>
              </Prose>
              <ContactDetails
                className="mt-6"
                ways={[
                  {
                    id: 'email',
                    label: 'Email',
                    value: company.email.access,
                    href: `mailto:${company.email.access}`,
                  },
                ]}
              />
            </section>
            <section aria-labelledby="dates">
              <Heading level={2} size="h3" id="dates">
                Dates
              </Heading>
              <DescriptionList
                className="mt-4"
                items={[
                  { term: 'Written', details: '1 December 2026' },
                  { term: 'Last checked', details: '1 December 2026, by our own team' },
                  { term: 'Next check', details: 'June 2027' },
                ]}
              />
            </section>
          </Col>
        </Grid>
      </Wrap>
    </SitePage>
  )
}
