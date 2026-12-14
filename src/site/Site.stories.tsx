import type { Meta, StoryObj } from '@storybook/react-vite'
import { ButtonLink } from '../foundations/Button.js'
import { ButtonRow } from '../foundations/ButtonRow.js'
import { Col, Grid } from '../foundations/Grid.js'
import { Mark } from '../foundations/Mark.js'
import { Text } from '../foundations/Typography.js'
import { ActionBar } from './ActionBar.js'
import { Closing } from './Closing.js'
import { MediaCard } from './MediaCard.js'
import { PhotoHero } from './PhotoHero.js'
import { Section, SectionFill } from './Section.js'
import { SectionHead } from './SectionHead.js'
import { SiteHeader } from './SiteHeader.js'
import { TimelineList } from './TimelineList.js'

const meta = {
  title: 'Site/Page',
  component: Section,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof Section>
export default meta
type Story = StoryObj<typeof meta>

const nav = [
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
]
const hills = { src: 'demo/hills.svg', width: 1600, height: 900 }

const renderPage = (over = false) => (
  <>
    <SiteHeader
      over={over}
      brand={{ name: 'Northlight', mark: <Mark>N</Mark>, href: '#top' }}
      items={nav}
      action={{ label: 'Book a call', href: '#contact' }}
    />
    <main id="main">
      <PhotoHero
        title="Northlight, a studio for field software"
        lead="Maps and forms that work offline, for 40 survey teams since 2019."
        photo={{ ...hills, alt: 'Low hills under an evening sun', position: '70% 50%' }}
        calm="left"
        actions={
          <ButtonRow id="hero-actions">
            <ButtonLink href="#work" arrow>
              See the work
            </ButtonLink>
            <ButtonLink href="#contact" variant="secondary">
              Book a call
            </ButtonLink>
          </ButtonRow>
        }
      />

      <Section id="work" aria-labelledby="work-title">
        <SectionHead
          id="work-title"
          title="Selected work"
          quiet="Three tools in daily use."
          intro="Each one replaced paper on a survey team's round."
        />
        <SectionFill>
          <Grid className="h-full gap-y-(--card-gap)">
            {['Atlas', 'Beacon', 'Comet'].map((name) => (
              <Col key={name} span={{ base: 12, md: 4 }} className="flex">
                <MediaCard
                  href={`#${name.toLowerCase()}`}
                  title={name}
                  line="Offline maps for field teams"
                  photo={{ ...hills, alt: '' }}
                  fill
                  className="w-full"
                />
              </Col>
            ))}
          </Grid>
        </SectionFill>
      </Section>

      <Section id="about" ground="surface" aria-labelledby="about-title">
        <Grid className="gap-y-10">
          <Col span={{ base: 12, lg: 5 }}>
            <SectionHead id="about-title" title="About the studio" className="mb-6" />
            <Text size="lead" measure>
              Four people who used to carry clipboards. We build what we wished we had.
            </Text>
          </Col>
          <Col span={{ base: 12, lg: 6 }} start={{ lg: 7 }}>
            <TimelineList
              entries={[
                { when: '2026', text: 'Comet ships to twelve water boards.' },
                {
                  when: '2023',
                  text: 'Beacon adds offline sync.',
                  link: { label: 'Read the notes', href: '#beacon' },
                },
                { when: '2021', text: 'Atlas leaves beta.' },
                { when: '2019', text: 'Northlight starts in a shed.' },
              ]}
            />
          </Col>
        </Grid>
      </Section>
    </main>
    <Closing
      title="Have a survey round to fix?"
      line="Tell us what the team carries today."
      action={{ label: 'Book a call', href: 'https://cal.example', external: true }}
      brand={{ name: 'Northlight', mark: <Mark>N</Mark>, href: '#top' }}
      lede="Software for people who work outdoors."
      columns={[
        { title: 'On this page', links: nav },
        {
          title: 'Elsewhere',
          links: [
            { label: 'LinkedIn', href: 'https://linkedin.example', external: true },
            { label: 'GitHub', href: 'https://github.example', external: true },
          ],
        },
      ]}
      copyright="© 2026 Northlight"
    />
    <ActionBar watch="#hero-actions, [data-slot='closing-action']">
      <ButtonLink href="#contact">Book a call</ButtonLink>
      <ButtonLink href="#work" variant="secondary">
        See the work
      </ButtonLink>
    </ActionBar>
  </>
)

export const Page: Story = { args: { children: null }, render: () => renderPage() }

/** SiteHeader `over`: see-through over the photo from 1024px, solid once the hero has scrolled away. */
export const PageWithHeaderOverPhoto: Story = {
  name: 'Page, header over the photo',
  args: { children: null },
  render: () => renderPage(true),
}
