import type { Meta, StoryObj } from '@storybook/react-vite'
import { AppFrame } from './AppFrame.js'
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
