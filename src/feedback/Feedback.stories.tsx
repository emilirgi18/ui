import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../foundations/Button.js'
import { ButtonRow } from '../foundations/ButtonRow.js'
import { Alert } from './Alert.js'
import { ProgressBar } from './ProgressBar.js'
import { Skeleton, SkeletonText } from './Skeleton.js'
import { Spinner } from './Spinner.js'
import { ToastQueue, ToastRegion, toast } from './Toast.js'

const meta = { title: 'Feedback/Alert, Toast, Loading', component: Alert } satisfies Meta<typeof Alert>
export default meta
type Story = StoryObj<typeof meta>

export const Alerts: Story = {
  render: () => (
    <div className="grid max-w-xl gap-4">
      <Alert tone="info" title="New export format">
        CSV exports now keep your column order.
      </Alert>
      <Alert tone="success" title="Domain verified">
        Mail from acme.example now arrives signed.
      </Alert>
      <Alert
        tone="warning"
        title="Your trial ends in 3 days"
        actions={
          <Button size="sm" variant="secondary">
            Choose a plan
          </Button>
        }
      >
        Pick a plan to keep your projects.
      </Alert>
      <Alert tone="danger" title="Card declined">
        The bank refused the charge. Try another card.
      </Alert>
      <Alert tone="neutral">Maintenance on Sunday, 02:00–03:00 UTC.</Alert>
    </div>
  ),
}

export const ToastPlayground: Story = {
  render: () => (
    <>
      <ButtonRow>
        <Button
          variant="secondary"
          onPress={() => toast({ title: 'Saved', description: 'Your changes are live.', tone: 'success' })}
        >
          Show a success toast
        </Button>
        <Button
          variant="secondary"
          onPress={() =>
            toast({ title: 'Project archived', action: { label: 'Undo', onAction: () => toast('Restored') } })
          }
        >
          Show one with an action
        </Button>
        <Button
          variant="secondary"
          onPress={() =>
            toast({ title: 'Upload failed', description: 'The file is over 20 MB.', tone: 'danger' })
          }
        >
          Show an error
        </Button>
      </ButtonRow>
      <ToastRegion />
    </>
  ),
}

const shown = new ToastQueue()
shown.add({ title: 'Upload failed', description: 'The file is over 20 MB.', tone: 'danger' })
shown.add({ title: 'Saved', description: 'Your changes are live.', tone: 'success' }, { timeout: 0 })
shown.add({ title: 'Project archived', action: { label: 'Undo', onAction: () => {} } })

export const ToastsShown: Story = {
  render: () => (
    <div className="h-96">
      <ToastRegion queue={shown} />
    </div>
  ),
}

export const Loading: Story = {
  render: () => (
    <div className="grid max-w-md gap-8">
      <div className="flex items-center gap-4">
        <Spinner size="sm" />
        <Spinner />
        <Spinner size="lg" label="Loading invoices" />
      </div>
      <div aria-busy="true" className="flex gap-4">
        <Skeleton className="size-12 rounded-full" />
        <SkeletonText lines={3} className="flex-1" />
      </div>
      <ProgressBar label="Uploading" value={64} />
      <ProgressBar label="Preparing the export" isIndeterminate />
    </div>
  ),
}
