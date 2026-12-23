import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { AvatarField } from './AvatarField.js'
import { ConfirmDelete } from './ConfirmDelete.js'
import { OnboardingChecklist, type OnboardingStep } from './OnboardingChecklist.js'
import { PasswordChangeForm } from './PasswordChangeForm.js'
import { escapePattern } from './pattern.js'
import { RecoveryCodes } from './RecoveryCodes.js'
import { SessionList, type Session } from './SessionList.js'

const posted = () => vi.fn<(data: FormData) => void>()
const token = <input type="hidden" name="csrf" value="t1" />
afterEach(() => vi.restoreAllMocks())

const steps: OnboardingStep[] = [
  { id: 'shop', title: 'Connect your shop', done: true, href: '/shop' },
  {
    id: 'stock',
    title: 'Add your stock',
    description: 'Import a CSV or add items one by one.',
    done: false,
    href: '/stock',
    actionLabel: 'Add stock',
  },
  { id: 'team', title: 'Invite your team', done: false, href: 'javascript:alert(1)' },
]

describe('OnboardingChecklist', () => {
  it('counts what is done, with a bar, and links the open steps', async () => {
    const { container } = render(<OnboardingChecklist steps={steps} />)
    expect(screen.getByRole('heading', { level: 2, name: 'Get started' })).toBeInTheDocument()
    const bar = screen.getByRole('progressbar', { name: '1 of 3 done' })
    expect(bar).toHaveAttribute('value', '1')
    expect(bar).toHaveAttribute('max', '3')
    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('Done: Connect your shop')
    expect(items[1]).toHaveTextContent('To do: Add your stock')
    // a done step has no link; an open one says which step it starts
    expect(within(items[0]!).queryByRole('link')).toBeNull()
    const add = within(items[1]!).getByRole('link', { name: 'Add stock' })
    expect(add).toHaveAttribute('href', '/stock')
    expect(add).toHaveAccessibleDescription('To do: Add your stock')
    expect(within(items[2]!).getByRole('link', { name: 'Start' }).getAttribute('href')).not.toMatch(
      /javascript:alert/,
    )
    await expectNoAxeViolations(container)
  })

  it('says the app’s words once every step is done, and hides on request', async () => {
    const user = userEvent.setup()
    const dismiss = posted()
    render(
      <OnboardingChecklist
        steps={steps.map((s) => ({ ...s, done: true }))}
        complete="You’re all set"
        dismissAction={dismiss}
        formFields={token}
      />,
    )
    expect(screen.getByText('You’re all set')).toBeInTheDocument()
    expect(screen.queryAllByRole('link')).toHaveLength(0)
    await user.click(screen.getByRole('button', { name: 'Hide this' }))
    await vi.waitFor(() => expect(dismiss).toHaveBeenCalledTimes(1))
    expect(Object.fromEntries(dismiss.mock.calls[0]![0])).toEqual({ csrf: 't1', intent: 'dismiss' })
  })
})

describe('PasswordChangeForm', () => {
  it('posts the current and new passwords, with a hidden username', async () => {
    const user = userEvent.setup()
    const action = posted()
    const { container } = render(
      <PasswordChangeForm
        action={action}
        email="mari@savi.example"
        rules={[{ label: 'At least 12 characters', minLength: 12 }]}
      />,
    )
    const current = screen.getByLabelText(/Current password/)
    const next = screen.getByLabelText(/New password/)
    expect(current).toHaveAttribute('autocomplete', 'current-password')
    expect(next).toHaveAttribute('autocomplete', 'new-password')
    expect(next).toHaveAttribute('minlength', '12')
    await user.type(current, 'Tartu2027')
    await user.type(next, 'Long enough 2028')
    await user.click(screen.getByRole('button', { name: 'Change password' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1))
    expect(Object.fromEntries(action.mock.calls[0]![0])).toEqual({
      username: 'mari@savi.example',
      currentPassword: 'Tartu2027',
      newPassword: 'Long enough 2028',
    })
    await expectNoAxeViolations(container)
  })

  it('focuses the first field in error', () => {
    render(<PasswordChangeForm action="/p" errors={{ currentPassword: 'That isn’t your password' }} />)
    expect(screen.getByLabelText(/Current password/)).toHaveFocus()
  })
})

const sessions: Session[] = [
  {
    id: 's1',
    device: 'Firefox on Linux',
    place: 'Tartu, Estonia',
    lastActive: '2027-03-12T09:00:00Z',
    current: true,
  },
  { id: 's2', device: 'Safari on iPhone', place: 'Pärnu, Estonia', lastActive: '2027-03-11T22:30:00Z' },
]

describe('SessionList', () => {
  it('lists each device; signs one out, or all the others', async () => {
    const user = userEvent.setup()
    const action = posted()
    const { container } = render(
      <SessionList sessions={sessions} action={action} formFields={token} timeZone="Europe/Tallinn" />,
    )
    const [mine, phone] = screen.getAllByRole('listitem')
    expect(mine).toHaveTextContent('This device')
    expect(within(mine!).queryByRole('button')).toBeNull()
    // shown in the visitor's zone: 22:30 UTC is 00:30 the next day in Tallinn
    expect(phone).toHaveTextContent('Pärnu, Estonia · Last active 12 March 2027 at 00:30')
    await user.click(within(phone!).getByRole('button', { name: 'Sign out on Safari on iPhone' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1))
    expect(Object.fromEntries(action.mock.calls[0]![0])).toEqual({
      csrf: 't1',
      session: 's2',
      intent: 'revoke',
    })
    await user.click(screen.getByRole('button', { name: 'Sign out of all other devices' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(2))
    expect(Object.fromEntries(action.mock.calls[1]![0])).toEqual({ csrf: 't1', intent: 'revoke-others' })
    await expectNoAxeViolations(container)
  })

  it('offers no “all other devices” when there are none, and shows a bad date as written', () => {
    render(
      <SessionList
        sessions={[sessions[0]!, { id: 's3', device: 'Chrome', lastActive: 'yesterday' }].slice(0, 1)}
        action="/s"
      />,
    )
    expect(screen.queryByRole('button', { name: 'Sign out of all other devices' })).toBeNull()
    render(<SessionList sessions={[{ id: 's3', device: 'Chrome', lastActive: 'yesterday' }]} action="/s" />)
    expect(screen.getByText('Last active yesterday')).toBeInTheDocument()
  })
})

describe('RecoveryCodes', () => {
  const codes = ['a1b2-c3d4', 'e5f6-g7h8', 'i9j0-k1l2', 'm3n4-o5p6']

  it('shows the codes, copies them all and says so', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn(() => Promise.resolve())
    vi.spyOn(navigator, 'clipboard', 'get').mockReturnValue({ writeText } as unknown as Clipboard)
    const { container } = render(<RecoveryCodes codes={codes} />)
    expect(
      within(screen.getByRole('list', { name: 'Recovery codes' })).getAllByRole('listitem'),
    ).toHaveLength(4)
    await user.click(screen.getByRole('button', { name: 'Copy all' }))
    expect(writeText).toHaveBeenCalledWith(codes.join('\n'))
    expect(screen.getByRole('status')).toHaveTextContent('Copied')
    await expectNoAxeViolations(container)
  })

  it('downloads a text file made in the browser', async () => {
    const user = userEvent.setup()
    const made: Blob[] = []
    URL.createObjectURL = vi.fn((blob: Blob) => (made.push(blob), 'blob:codes'))
    URL.revokeObjectURL = vi.fn()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      expect(this.download).toBe('ladu-codes.txt')
      expect(this.href).toBe('blob:codes')
    })
    render(<RecoveryCodes codes={codes} fileName="ladu-codes.txt" fileHeading="Ladu: mari@ladu.example" />)
    await user.click(screen.getByRole('button', { name: 'Download' }))
    expect(click).toHaveBeenCalledTimes(1)
    expect(await made[0]!.text()).toBe(`Ladu: mari@ladu.example\n\n${codes.join('\n')}\n`)
  })

  it('sends the codes without buttons from the server', () => {
    const html = renderToString(<RecoveryCodes codes={codes} />)
    expect(html).toContain('a1b2-c3d4')
    expect(html).not.toContain('<button')
  })
})

describe('AvatarField', () => {
  it('shows a chosen photo before it is posted, and offers to remove the one there', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:photo')
    URL.revokeObjectURL = vi.fn()
    const action = posted()
    const { container, unmount } = render(
      <form action={action}>
        <AvatarField name="Mari Tamm" src="/mari.jpg" removable hint="JPG or PNG, up to 5 MB" />
      </form>,
    )
    const input = screen.getByLabelText('Change photo')
    expect(input).toHaveAttribute('type', 'file')
    expect(input).toHaveAttribute('name', 'avatar')
    expect(input).toHaveAttribute('accept', 'image/*')
    expect(input).toHaveAccessibleDescription('JPG or PNG, up to 5 MB')
    expect(screen.getByRole('img', { name: 'Mari Tamm' })).toHaveAttribute('src', '/mari.jpg')
    const photo = new File(['x'], 'new.png', { type: 'image/png' })
    await userEvent.upload(input, photo)
    expect(screen.getByRole('img', { name: 'Mari Tamm' })).toHaveAttribute('src', 'blob:photo')
    await expectNoAxeViolations(container)
    // the form's reset takes the preview away
    act(() => container.querySelector('form')!.reset())
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:photo')
    expect(screen.getByRole('img', { name: 'Mari Tamm' })).toHaveAttribute('src', '/mari.jpg')
    await userEvent.click(screen.getByRole('button', { name: 'Remove photo' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1))
    expect(action.mock.calls[0]![0].get('intent')).toBe('remove-avatar')
    unmount()
  })
})

describe('ConfirmDelete', () => {
  it('escapes the word for a pattern that matches only itself', () => {
    for (const word of [
      'a.b',
      '(x)',
      '[y]',
      'a|b',
      'a-b',
      'a/b',
      'Õunapuu',
      'a\\b',
      '{1}',
      '$^*+?',
      'Mari & Jaan',
    ]) {
      const re = new RegExp(`^(?:${escapePattern(word)})$`, 'v')
      expect(re.test(word), word).toBe(true)
      expect(re.test(`${word}x`), word).toBe(false)
    }
  })

  it('opens a panel saying what goes; posts the typed word only when it matches', async () => {
    const user = userEvent.setup()
    const action = posted()
    const { container } = render(
      <ConfirmDelete
        action={action}
        formFields={token}
        word="Savi Studio"
        labels={{ open: 'Delete workspace' }}
      >
        Every order and invoice in Savi Studio goes.
      </ConfirmDelete>,
    )
    const details = container.querySelector('details')!
    expect(details).not.toHaveAttribute('open')
    await user.click(screen.getByText('Delete workspace'))
    expect(details).toHaveAttribute('open')
    expect(screen.getByText('Every order and invoice in Savi Studio goes.')).toBeVisible()
    const field = screen.getByLabelText('Type Savi Studio to confirm')
    expect(field).toHaveAttribute('name', 'confirm')
    expect(field).toHaveAttribute('pattern', 'Savi Studio')
    expect(field).toBeRequired()
    await user.type(field, 'savi studio')
    expect((field as HTMLInputElement).checkValidity()).toBe(false)
    await user.clear(field)
    await user.type(field, 'Savi Studio')
    await user.click(screen.getByRole('button', { name: 'Delete forever' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1))
    expect(Object.fromEntries(action.mock.calls[0]![0])).toEqual({
      csrf: 't1',
      intent: 'delete',
      confirm: 'Savi Studio',
    })
    await expectNoAxeViolations(container)
  })

  it('is open after a failed post, with the app’s answer', () => {
    const { container } = render(<ConfirmDelete action="/d" tone="danger" message="Couldn’t delete it." />)
    expect(container.querySelector('details')).toHaveAttribute('open')
    expect(screen.getByRole('alert')).toHaveTextContent('Couldn’t delete it.')
    // no word asked: the panel holds the button only
    expect(screen.queryByRole('textbox')).toBeNull()
    fireEvent.click(screen.getByText('Delete account'))
  })
})
