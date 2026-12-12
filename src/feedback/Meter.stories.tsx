import type { Meta, StoryObj } from '@storybook/react-vite'
import { Meter } from './Meter.js'

const meta = { title: 'Feedback/Meter', component: Meter } satisfies Meta<typeof Meter>
export default meta
type Story = StoryObj<typeof meta>

export const Levels: Story = {
  render: () => (
    <div className="grid max-w-md gap-6">
      <Meter label="Storage" value={4.1} maxValue={10} valueLabel="4.1 of 10 GB" />
      <Meter label="Seats" value={17} maxValue={20} valueLabel="17 of 20 seats" />
      <Meter label="Monthly invoices" value={492} maxValue={500} valueLabel="492 of 500" />
      <Meter label="API calls today" value={62} />
    </div>
  ),
}
