import type { Meta, StoryObj } from '@storybook/react-vite'
import { ButtonLink } from '../foundations/Button.js'
import { ButtonRow } from '../foundations/ButtonRow.js'
import { Col, Grid } from '../foundations/Grid.js'
import { Mark } from '../foundations/Mark.js'
import { Photo } from '../foundations/Photo.js'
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
// photographs from Wikimedia Commons, stand-ins for a client's own (.storybook/public/demo/photos/CREDITS.md)
const photo = (id: string, width: number, height: number) => ({
  src: `demo/photos/${id}-1200.webp`,
  width,
  height,
})
const shore = {
  src: 'demo/photos/m113462760-1800.webp',
  srcSet: 'demo/photos/m113462760-1200.webp 1200w, demo/photos/m113462760-1800.webp 1800w',
  width: 1800,
  height: 1200,
}
const work = [
  {
    name: 'Atlas',
    line: 'Offline maps for field teams',
    photo: photo('m44931831', 1200, 786),
    alt: 'A still fjord under mountains',
  },
  {
    name: 'Beacon',
    line: 'Forms that sync when the signal returns',
    photo: photo('m111881197', 1200, 618),
    alt: 'A valley running down to a fjord',
  },
  {
    name: 'Comet',
    line: 'Meter rounds for water boards',
    photo: photo('m164989354', 1200, 800),
    alt: 'Sea over black rocks below a coast road',
  },
]
const credits =
  'Photographs: Sanshiro Kubota (CC BY 2.0), Ximonic (CC BY-SA 3.0), Eric Kilby (CC BY-SA 2.0), Barry Marsh (public domain), via Wikimedia Commons'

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
        photo={{ ...shore, alt: 'A wet road along the shore under a grey sky', position: '60% 50%' }}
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
            {work.map((item) => (
              <Col key={item.name} span={{ base: 12, md: 4 }} className="flex">
                <MediaCard
                  href={`#${item.name.toLowerCase()}`}
                  title={item.name}
                  line={item.line}
                  photo={{ ...item.photo, alt: item.alt }}
                  fill
                  className="w-full"
                />
              </Col>
            ))}
          </Grid>
        </SectionFill>
      </Section>

      {/* a short band gets its picture, so it fills its screen (the photograph on the right) */}
      <Section id="about" ground="surface" aria-labelledby="about-title">
        <Grid className="h-full gap-y-10">
          <Col span={{ base: 12, lg: 5 }}>
            <SectionHead id="about-title" title="About the studio" className="mb-6" />
            <Text size="lead" measure>
              Four people who used to carry clipboards. We build what we wished we had.
            </Text>
            <TimelineList
              className="mt-10"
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
          <Col span={{ base: 12, lg: 6 }} start={{ lg: 7 }} className="max-lg:aspect-[3/2]">
            <Photo
              {...photo('m108358720', 1200, 658)}
              alt="A gravel road cut into a mossy slope"
              sizes="(min-width: 1024px) 50vw, 100vw"
              frameClassName="size-full rounded-panel"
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
      legal={credits}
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
