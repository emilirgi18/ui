import type { Meta, StoryObj } from '@storybook/react-vite'
import { Disclosure, DisclosureGroup } from './Disclosure.js'
import { SkipLink } from './SkipLink.js'

const meta = { title: 'Foundations/Disclosure, SkipLink', component: Disclosure } satisfies Meta<
  typeof Disclosure
>
export default meta
type Story = StoryObj<typeof meta>

export const Single: Story = {
  args: { title: 'Shipping', children: null },
  render: () => (
    <div className="max-w-xl">
      <Disclosure title="Shipping" defaultExpanded>
        Orders placed before 2 pm leave the same day. Delivery takes two to four working days.
      </Disclosure>
      <Disclosure title="Gift wrapping" isDisabled>
        Not offered on this order.
      </Disclosure>
    </div>
  ),
}

export const Accordion: Story = {
  args: { title: 'Returns', children: null },
  render: () => (
    <DisclosureGroup defaultExpandedKeys={['returns']} className="max-w-xl">
      <Disclosure id="shipping" title="Shipping">
        Orders placed before 2 pm leave the same day.
      </Disclosure>
      <Disclosure id="returns" title="Returns">
        Thirty days from delivery, in the original packaging. The return label is in the box.
      </Disclosure>
      <Disclosure id="warranty" title="Warranty">
        Two years on every board, five on the frame.
      </Disclosure>
    </DisclosureGroup>
  ),
}

export const Skip: Story = {
  name: 'SkipLink',
  args: { title: '', children: null },
  render: () => (
    <div className="flex flex-col gap-4">
      <p className="text-body text-muted">Press Tab: the skip link appears at the top left.</p>
      <SkipLink href="#story-main" />
      <main id="story-main" tabIndex={-1} className="text-body">
        The page
      </main>
    </div>
  ),
}
