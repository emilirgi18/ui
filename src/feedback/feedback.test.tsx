import { act, render, screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Alert } from './Alert.js'
import { EmptyState } from './EmptyState.js'
import { ProgressBar } from './ProgressBar.js'
import { Skeleton, SkeletonText } from './Skeleton.js'
import { Spinner } from './Spinner.js'
import { ToastQueue, ToastRegion } from './Toast.js'

describe('Toast', () => {
  afterEach(() => vi.useRealTimers())

  it('announces in a labelled region and leaves after its timeout', async () => {
    vi.useFakeTimers()
    const queue = new ToastQueue()
    render(<ToastRegion queue={queue} />)
    expect(screen.getByRole('region', { name: 'Notifications' })).toBeInTheDocument()
    act(() => {
      queue.add({ title: 'Saved', description: 'Your changes are live.', tone: 'success' })
    })
    const live = screen.getByRole('region', { name: 'Notifications' }).querySelector('[aria-live="polite"]')!
    expect(live).toHaveTextContent('Saved')
    act(() => vi.advanceTimersByTime(5100))
    expect(screen.queryByText('Saved')).not.toBeInTheDocument()
  })

  it('keeps a danger toast and one with an action until dismissed', () => {
    vi.useFakeTimers()
    const queue = new ToastQueue()
    render(<ToastRegion queue={queue} />)
    act(() => {
      queue.add({ title: 'Upload failed', tone: 'danger' })
      queue.add({ title: 'Deleted', action: { label: 'Undo', onAction: () => {} } })
    })
    act(() => vi.advanceTimersByTime(60_000))
    expect(screen.getByRole('alert')).toHaveTextContent('Upload failed')
    expect(screen.getByText('Deleted')).toBeInTheDocument()
  })

  it('pauses while hovered', () => {
    vi.useFakeTimers()
    const queue = new ToastQueue()
    render(<ToastRegion queue={queue} />)
    act(() => {
      queue.add({ title: 'Copied' }, { timeout: 3000 })
    })
    act(() => queue.pauseAll())
    act(() => vi.advanceTimersByTime(10_000))
    expect(screen.getByText('Copied')).toBeInTheDocument()
    act(() => queue.resumeAll())
    act(() => vi.advanceTimersByTime(3100))
    expect(screen.queryByText('Copied')).not.toBeInTheDocument()
  })

  it('dismisses from its button and runs its action', async () => {
    const onAction = vi.fn()
    const user = userEvent.setup()
    const queue = new ToastQueue()
    render(<ToastRegion queue={queue} />)
    act(() => {
      queue.add({ title: 'Archived', action: { label: 'Undo', onAction } })
    })
    await expectNoAxeViolations(document.body)
    await user.click(screen.getByRole('button', { name: 'Undo' }))
    expect(onAction).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByText('Archived')).not.toBeInTheDocument())
    act(() => {
      queue.add({ title: 'Saved' })
    })
    await user.click(screen.getByRole('button', { name: 'Dismiss' }))
    await waitFor(() => expect(screen.queryByText('Saved')).not.toBeInTheDocument())
  })

  it('shows at most `visible` at once', () => {
    const queue = new ToastQueue()
    render(<ToastRegion queue={queue} visible={2} />)
    act(() => {
      for (const t of ['a', 'b', 'c']) queue.add({ title: t }, { timeout: 0 })
    })
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
  })
})

describe('Alert', () => {
  it('is quiet by default and live when asked', async () => {
    const { container, rerender } = render(
      <Alert title="Payment due">Pay by 1 March to keep your plan.</Alert>,
    )
    expect(container.firstElementChild).not.toHaveAttribute('role')
    await expectNoAxeViolations(container)
    rerender(
      <Alert tone="danger" live title="Card declined">
        Try another card.
      </Alert>,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Card declined')
  })
})

describe('Spinner, Skeleton, ProgressBar', () => {
  it('Spinner is a status with a label', async () => {
    const { container } = render(<Spinner label="Loading invoices" />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading invoices')
    await expectNoAxeViolations(container)
  })
  it('Skeletons are hidden from screen readers', () => {
    const { container } = render(
      <>
        <Skeleton />
        <SkeletonText lines={2} />
      </>,
    )
    expect(container.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThan(0)
  })
  it('ProgressBar reports its value', async () => {
    const { container } = render(<ProgressBar label="Uploading" value={40} />)
    const bar = screen.getByRole('progressbar', { name: 'Uploading' })
    expect(bar).toHaveAttribute('aria-valuenow', '40')
    expect(screen.getByText('40%')).toBeInTheDocument()
    expect(container.querySelector('[data-slot="progress-fill"]')).toHaveStyle({ width: '40%' })
    await expectNoAxeViolations(container)
  })
  it('an indeterminate ProgressBar has no value', () => {
    render(<ProgressBar label="Preparing" isIndeterminate />)
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow')
  })
})

describe('EmptyState', () => {
  it('names what is missing with a heading and offers one action', async () => {
    const { container } = render(
      <EmptyState
        title="No invoices yet"
        headingLevel={3}
        action={<button type="button">Create an invoice</button>}
      >
        Invoices you send appear here.
      </EmptyState>,
    )
    expect(screen.getByRole('heading', { level: 3, name: 'No invoices yet' })).toBeInTheDocument()
    expect(screen.getByText('Invoices you send appear here.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create an invoice' })).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })
})

describe('EmptyState sizes', () => {
  it('marks its size and scales the heading for a page', async () => {
    const { container } = render(
      <>
        <EmptyState size="compact" title="No reminders" icon={<svg />} headingLevel={3}>
          Nothing due this week.
        </EmptyState>
        <EmptyState size="page" title="No clients yet" icon={<svg />}>
          Add your first client to send them invoices.
        </EmptyState>
      </>,
    )
    const [compact, page] = [...container.querySelectorAll('[data-slot="empty-state"]')]
    expect(compact).toHaveAttribute('data-size', 'compact')
    expect(compact).toHaveClass('py-6')
    expect(compact!.querySelector('p')).toHaveClass('text-small')
    expect(page).toHaveAttribute('data-size', 'page')
    expect(screen.getByRole('heading', { level: 2, name: 'No clients yet' })).toHaveClass('text-h3')
    expect(screen.getByRole('heading', { level: 3, name: 'No reminders' })).toHaveClass('text-lead')
    await expectNoAxeViolations(container)
  })

  it('keeps the default size unchanged', () => {
    const { container } = render(<EmptyState title="No invoices yet" />)
    expect(container.firstElementChild).toHaveAttribute('data-size', 'default')
    expect(container.firstElementChild).toHaveClass('gap-3', 'px-6', 'py-12')
  })
})
