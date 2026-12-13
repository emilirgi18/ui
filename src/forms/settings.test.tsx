import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { SaveBar } from './SaveBar.js'
import { SettingsSection } from './SettingsSection.js'
import { TextField } from './TextField.js'

describe('SettingsSection', () => {
  it('is a region named by its heading, with its fields beside it', async () => {
    const { container } = render(
      <>
        <SettingsSection id="profile" title="Profile" description="How others see you.">
          <TextField label="Name" />
        </SettingsSection>
        <SettingsSection id="email" title="Email" headingLevel={3}>
          <TextField label="Address" />
        </SettingsSection>
      </>,
    )
    const profile = screen.getByRole('region', { name: 'Profile' })
    expect(profile).toHaveAttribute('id', 'profile')
    expect(screen.getByRole('heading', { level: 2, name: 'Profile' })).toHaveAttribute('id', 'profile-title')
    expect(screen.getByRole('heading', { level: 3, name: 'Email' })).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Name' })).toBeInTheDocument()
    expect(profile).toHaveClass('not-first:border-t', 'lg:grid-cols-3')
    await expectNoAxeViolations(container)
  })
})

describe('SaveBar', () => {
  it('is gone while there are no changes, and says so once when they appear', async () => {
    const { container, rerender } = render(<SaveBar dirty={false} onDiscard={() => {}} onSave={() => {}} />)
    const bar = container.querySelector('[data-slot="save-bar"]')!
    expect(bar).toHaveAttribute('hidden')
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull()
    expect(screen.getByRole('status')).toBeEmptyDOMElement()

    rerender(<SaveBar dirty onDiscard={() => {}} onSave={() => {}} />)
    expect(bar).not.toHaveAttribute('hidden')
    expect(screen.getByRole('status')).toHaveTextContent('Unsaved changes')
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })

  it('discards, saves through onSave, and shows the save pending', async () => {
    const user = userEvent.setup()
    const onDiscard = vi.fn()
    const onSave = vi.fn()
    const { rerender } = render(<SaveBar dirty onDiscard={onDiscard} onSave={onSave} />)
    await user.click(screen.getByRole('button', { name: 'Discard' }))
    expect(onDiscard).toHaveBeenCalledTimes(1)
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onSave).toHaveBeenCalledTimes(1)
    rerender(<SaveBar dirty isSaving onDiscard={onDiscard} onSave={onSave} />)
    expect(screen.getByRole('button', { name: /Save/ })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByRole('button', { name: 'Discard' })).toBeDisabled()
  })

  it('submits the form it names', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((e: SubmitEvent) => e.preventDefault())
    render(
      <>
        <form id="settings" onSubmit={(e) => onSubmit(e.nativeEvent as SubmitEvent)}>
          <input aria-label="Name" defaultValue="Dana" />
        </form>
        <SaveBar dirty formId="settings" onDiscard={() => {}} saveLabel="Save changes" />
      </>,
    )
    const save = screen.getByRole('button', { name: 'Save changes' })
    expect(save).toHaveAttribute('type', 'submit')
    expect(save).toHaveAttribute('form', 'settings')
    await user.click(save)
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })
})
