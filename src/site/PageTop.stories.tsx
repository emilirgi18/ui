import type { Meta, StoryObj } from '@storybook/react-vite'
import { Mark } from '../foundations/Mark.js'
import { Heading } from '../foundations/Typography.js'
import { PageTop } from './PageTop.js'
import { SiteHeader } from './SiteHeader.js'

const meta = {
  title: 'Site/Page top',
  component: PageTop,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof PageTop>
export default meta
type Story = StoryObj<typeof meta>

const header = (
  <SiteHeader
    brand={{ name: 'Kask & Co', mark: <Mark>K</Mark>, href: '#' }}
    items={[
      { label: 'Boards', href: '#boards', current: true },
      { label: 'Workshop', href: '#workshop' },
      { label: 'Contact', href: '#contact' },
    ]}
    action={{ label: 'Order a board', href: '#order' }}
  />
)

/** A page without a hero: clear of the fixed header, the trail, then the page's heading. */
export const WithTrail: Story = {
  args: {
    trail: [
      { label: 'Home', href: '#' },
      { label: 'Boards', href: '#boards' },
      { label: 'Oak serving board' },
    ],
  },
  render: (args) => (
    <>
      {header}
      <main id="main" className="pb-24">
        <PageTop {...args}>
          <div className="flex max-w-[44rem] flex-col gap-4">
            <Heading level={1} size="h1">
              Oak serving board
            </Heading>
            <p className="text-lead text-muted">
              Cut from one plank of Estonian oak, oiled by hand, 45 by 25 centimetres.
            </p>
          </div>
        </PageTop>
      </main>
    </>
  ),
}

/** No trail: only the top room, for a page whose heading is enough. */
export const WithoutTrail: Story = {
  args: {},
  render: (args) => (
    <>
      {header}
      <main id="main" className="pb-24">
        <PageTop {...args}>
          <Heading level={1} size="h1">
            Sitemap
          </Heading>
        </PageTop>
      </main>
    </>
  ),
}
