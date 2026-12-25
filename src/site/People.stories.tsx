import type { Meta, StoryObj } from '@storybook/react-vite'
import { Gallery, type GalleryPhoto } from './Gallery.js'
import { LogoRow } from './LogoRow.js'
import { PeopleRow, type Person } from './PeopleRow.js'
import { Section } from './Section.js'
import { SectionHead } from './SectionHead.js'

const meta = {
  title: 'Site/Logos, people and gallery',
  component: Gallery,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof Gallery>
export default meta
type Story = StoryObj<typeof meta>

const scene = (id: string, alt: string): GalleryPhoto => ({
  id,
  src: `demo/scene-${id}.svg`,
  full: `demo/scene-${id}.svg`,
  alt,
  width: 1600,
  height: 1200,
})

const photos: GalleryPhoto[] = [
  scene('dawn', 'Blue hills at dawn under a pale sun'),
  scene('meadow', 'Green hills on a clear morning'),
  {
    id: 'hills',
    src: 'demo/hills.svg',
    full: 'demo/hills.svg',
    alt: 'Red hills under an evening sun',
    width: 1600,
    height: 900,
  },
  scene('dusk', 'Purple hills at dusk'),
  scene('snow', 'Hills under snow'),
  scene('night', 'Dark hills under the moon'),
]

/** Six photos in the grid: each a link to its image; a press opens it large, with previous and next. */
export const GalleryGrid: Story = {
  args: { photos },
  render: (args) => (
    <Section>
      <SectionHead id="walks" title="Where the walks go" />
      <Gallery {...args} />
    </Section>
  ),
}

/** The mosaic: the first photo two by two; five or nine photos fill its rows. */
export const GalleryMosaic: Story = {
  args: { photos: photos.slice(0, 5), layout: 'mosaic' },
  render: (args) => (
    <Section>
      <SectionHead id="walks-mosaic" title="Where the walks go" />
      <Gallery {...args} />
    </Section>
  ),
}

const companies = [
  'Nordhaus',
  'Kalda',
  'Saar & Co',
  'Tamm Studio',
  'Mets Bakery',
  'Lepp Bikes',
  'Rand Dental',
  'Kivi Legal',
  'Oja Farms',
  'Sild Design',
  'Põld Builders',
  'Vaher Print',
  'Laas Optics',
  'Kuusk Café',
  'Pärn Books',
  'Ilves Tours',
  'Mägi Climbing',
  'Rebane Toys',
]

/** Eighteen customers' logos in a wall: no boxes, split by hairlines. */
export const LogoWall: Story = {
  args: { photos },
  render: () => (
    <Section>
      <SectionHead id="customers" title="Small companies that invoice with Komune" />
      <LogoRow
        variant="wall"
        label="Eighteen of the 2,400 companies on Komune"
        logos={companies.map((name, i) => ({
          name,
          logo: i % 2 ? 'demo/logo-ring.svg' : 'demo/logo-wordmark.svg',
          href: i === 0 ? '#nordhaus' : undefined,
        }))}
      />
    </Section>
  ),
}

const portrait = (id: string) => ({ src: `demo/scene-${id}.svg`, alt: '', width: 1600, height: 1200 })

const team: Person[] = [
  {
    id: 'liis',
    name: 'Liis Kask',
    role: 'Founder, boards',
    photo: portrait('dawn'),
    bio: 'Started the workshop in Tartu in 2014 with one lathe. Still cuts every oak board herself.',
    href: '#liis',
  },
  {
    id: 'jaan',
    name: 'Jaan Mets',
    role: 'Wood and drying',
    photo: portrait('meadow'),
    bio: 'Buys the logs, stacks them and decides when a plank is dry enough to cut.',
    href: '#jaan',
  },
  {
    id: 'eva',
    name: 'Eva Saar',
    role: 'Orders and visits',
    photo: portrait('dusk'),
    bio: 'Answers the email, packs the boxes and shows visitors round on Saturdays.',
    href: '#eva',
  },
]

/** People with a bio under each: three across, the bio outside the person's link. */
export const TeamWithBios: Story = {
  args: { photos },
  render: () => (
    <Section>
      <SectionHead id="team" title="The three people in the workshop" />
      <PeopleRow people={team} />
    </Section>
  ),
}

/** No photographs yet: each person is their initials in a circle beside the name and role. */
export const TeamWithoutPhotos: Story = {
  args: { photos },
  render: () => (
    <Section>
      <SectionHead id="team" title="The three people in the workshop" />
      <PeopleRow people={team.map(({ photo: _photo, ...person }) => person)} />
    </Section>
  ),
}

/** One photograph so far: the others hold its place with a 4:5 tile of their initials. */
export const TeamWithSomePhotos: Story = {
  args: { photos },
  render: () => (
    <Section>
      <SectionHead id="team" title="The three people in the workshop" />
      <PeopleRow
        people={team.map(({ bio: _bio, ...person }, i) =>
          i === 0 ? person : { ...person, photo: undefined },
        )}
      />
    </Section>
  ),
}

/** No logo files yet: each company's name, set as text in its cell. */
export const LogoNames: Story = {
  args: { photos },
  render: () => (
    <Section>
      <SectionHead id="customers" title="Small companies that invoice with Komune" />
      <LogoRow
        label="Four of the 2,400 companies on Komune"
        logos={companies.slice(0, 4).map((name, i) => ({ name, href: i === 0 ? '#nordhaus' : undefined }))}
      />
    </Section>
  ),
}
