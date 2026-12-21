import type { Meta, StoryObj } from '@storybook/react-vite'
import { Photo } from '../foundations/Photo.js'
import { AppFrame } from './AppFrame.js'
import { BeforeAfter } from './BeforeAfter.js'
import { ScrollRow } from './ScrollRow.js'
import { Section } from './Section.js'
import { SectionHead } from './SectionHead.js'

const meta = {
  title: 'Site/Photo rows, before and after, phones',
  component: AppFrame,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof AppFrame>
export default meta
type Story = StoryObj<typeof meta>

const screen = (
  <div className="flex aspect-[390/760] flex-col gap-3 bg-bg px-4 pt-8 pb-4 text-small">
    <p className="text-lead font-medium text-ink">Today’s orders</p>
    {['Saar Bakery · 12 loaves · 7:30', 'Kohvik Talu · 6 cakes · 9:00', 'Loom Studio · 2 boxes · 11:00'].map(
      (row) => (
        <div key={row} className="rounded-control border border-line bg-surface px-3 py-2.5 text-ink">
          {row}
        </div>
      ),
    )}
  </div>
)

/** AppFrame with `device="phone"`: a phone's outline around an app's screen, at most 22rem wide. */
export const PhoneFrame: Story = {
  args: { device: 'phone', children: screen },
  render: (args) => (
    <Section>
      <SectionHead id="app" title="Orders on your phone, by seven" />
      <AppFrame {...args} />
    </Section>
  ),
}

const scene = (id: string, alt: string) => ({ src: `demo/scene-${id}.svg`, alt, width: 1600, height: 1200 })
const views = [
  scene('dawn', 'The kitchen at dawn, oak worktop and open shelves'),
  scene('meadow', 'The garden room, doors open to the meadow'),
  scene('dusk', 'The reading corner by the stove at dusk'),
  scene('snow', 'The porch after a night of snow'),
  scene('night', 'The house from the road at night'),
]

/**
 * ScrollRow: photos side by side that you scroll yourself, with snap points. Previous and Next scroll by
 * a row's width and are disabled at the ends; the row takes keyboard focus. Nothing moves by itself.
 */
export const PhotoRow: Story = {
  args: { children: null },
  render: () => (
    <Section>
      <SectionHead id="house" title="Five rooms in a farmhouse near Otepää" />
      <ScrollRow label="Photos of the farmhouse">
        {views.map((photo) => (
          <Photo key={photo.src + photo.alt} {...photo} frameClassName="aspect-[4/3] rounded-box" />
        ))}
      </ScrollRow>
    </Section>
  ),
}

/** ScrollRow when everything fits: no buttons. */
export const RowThatFits: Story = {
  args: { children: null },
  render: () => (
    <Section>
      <SectionHead id="two" title="Two rooms" />
      <ScrollRow label="Photos of two rooms" itemSize="card">
        {views.slice(0, 2).map((photo) => (
          <Photo key={photo.alt} {...photo} frameClassName="aspect-[4/3] rounded-box" />
        ))}
      </ScrollRow>
    </Section>
  ),
}

/**
 * BeforeAfter: drag the divider, use the arrow keys, or click anywhere on the photos. On a phone the
 * page still scrolls up and down over it; a sideways drag or a tap moves the divider.
 */
export const BeforeAndAfter: Story = {
  args: { children: null },
  render: () => (
    <Section>
      <SectionHead id="kitchen" title="A kitchen in Tartu, rebuilt in three weeks" />
      <BeforeAfter
        label="Kitchen, before and after"
        before={scene('night', 'The old kitchen: dark units, a low ceiling light')}
        after={scene('dawn', 'The new kitchen: oak worktop, open shelves, a window over the sink')}
      />
    </Section>
  ),
}
