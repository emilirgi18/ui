import type { Meta, StoryObj } from '@storybook/react-vite'
import { SearchField } from './SearchField.js'

const meta = { title: 'Forms/SearchField', component: SearchField } satisfies Meta<typeof SearchField>
export default meta
type Story = StoryObj<typeof meta>

export const States: Story = {
  render: () => (
    <div className="grid max-w-sm gap-6">
      <SearchField label="Search orders" placeholder="Number, name or email" />
      <SearchField
        label="Search invoices"
        defaultValue="March"
        description="Matches the number and the client."
      />
      <SearchField aria-label="Search the help pages" placeholder="Search the help pages" />
      <SearchField label="Search archive" isDisabled />
    </div>
  ),
}
