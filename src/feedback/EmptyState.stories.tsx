import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../foundations/Button.js'
import { EmptyState } from './EmptyState.js'

const meta = { title: 'Feedback/EmptyState', component: EmptyState } satisfies Meta<typeof EmptyState>
export default meta
type Story = StoryObj<typeof meta>

const Inbox = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
    <path d="M3 13h5l1.5 2.5h5L16 13h5M5 5h14l2 8v6H3v-6l2-8Z" />
  </svg>
)

export const WithAction: Story = {
  args: { title: 'No invoices yet' },
  render: () => (
    <div className="rounded-box border border-line bg-surface">
      <EmptyState icon={<Inbox />} title="No invoices yet" action={<Button>Create an invoice</Button>}>
        Invoices you send to clients appear here, newest first.
      </EmptyState>
    </div>
  ),
}

export const Quiet: Story = {
  args: { title: 'Nothing matches “zebra”' },
  render: () => (
    <EmptyState title="Nothing matches “zebra”" headingLevel={3}>
      Check the spelling, or search by order number.
    </EmptyState>
  ),
}

export const Sizes: Story = {
  args: { title: 'No clients yet' },
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="max-w-sm rounded-box border border-line bg-surface">
        <EmptyState size="compact" icon={<Inbox />} title="No reminders" headingLevel={3}>
          Nothing is due this week.
        </EmptyState>
      </div>
      <div className="rounded-box border border-line bg-surface">
        <EmptyState icon={<Inbox />} title="No invoices yet" action={<Button>Create an invoice</Button>}>
          Invoices you send to clients appear here, newest first.
        </EmptyState>
      </div>
      <div className="rounded-box border border-line bg-surface">
        <EmptyState
          size="page"
          icon={<Inbox />}
          title="No clients yet"
          action={<Button>Add a client</Button>}
        >
          Add your first client to send them orders and invoices.
        </EmptyState>
      </div>
    </div>
  ),
}
