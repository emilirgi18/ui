import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { hydrate, type } from '../test/hydrate.js'
import { ForgotPasswordForm } from './ForgotPasswordForm.js'
import { ResetPasswordForm } from './ResetPasswordForm.js'
import { SignInForm } from './SignInForm.js'
import { SignUpForm } from './SignUpForm.js'
import { VerifyCodeForm } from './VerifyCodeForm.js'

const token = <input type="hidden" name="csrf" value="t1" />
const posted = () => vi.fn<(data: FormData) => void>()

describe('SignInForm', () => {
  it('posts email, password and remember, with the app’s hidden fields', async () => {
    const user = userEvent.setup()
    const action = posted()
    const { container } = render(
      <SignInForm action={action} formFields={token} remember forgotHref="/forgot" />,
    )
    const email = screen.getByLabelText(/Email/)
    expect(email).toHaveAttribute('autocomplete', 'username')
    expect(email).toHaveAttribute('type', 'email')
    expect(screen.getByLabelText(/^Password/)).toHaveAttribute('autocomplete', 'current-password')
    expect(screen.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute('href', '/forgot')
    await user.type(email, 'mari@savi.example')
    await user.type(screen.getByLabelText(/^Password/), 'Tartu2027')
    await user.click(screen.getByRole('checkbox', { name: 'Keep me signed in' }))
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1))
    const data = action.mock.calls[0]![0]
    expect(Object.fromEntries(data)).toEqual({
      csrf: 't1',
      email: 'mari@savi.example',
      password: 'Tartu2027',
      remember: 'yes',
    })
    await expectNoAxeViolations(container)
  })

  it('asks for the email only for a sign-in link', () => {
    render(<SignInForm action="/link" password={false} forgotHref="/forgot" />)
    expect(screen.queryByLabelText(/Password/)).toBeNull()
    expect(screen.queryByRole('link', { name: 'Forgot password?' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Email me a sign-in link' })).toBeInTheDocument()
  })

  it('shows the app’s errors, focuses the first, and drops each as its field is edited', async () => {
    const user = userEvent.setup()
    render(
      <SignInForm
        action="/s"
        defaultValues={{ email: 'mari@savi' }}
        errors={{ email: 'Enter an email like name@example.com', password: 'Enter your password' }}
      />,
    )
    const email = screen.getByLabelText(/Email/)
    expect(email).toHaveFocus()
    expect(email).toHaveValue('mari@savi')
    expect(email).toHaveAccessibleDescription('Enter an email like name@example.com')
    await user.type(email, '.example')
    expect(email).not.toHaveAttribute('aria-invalid')
    expect(screen.getByLabelText(/^Password/)).toHaveAttribute('aria-invalid', 'true')
  })

  it('says the app’s answer, as an alert when it failed', () => {
    const { container, rerender } = render(<SignInForm action="/s" message="Signed in" />)
    const answer = () => container.querySelector('[data-slot="form-message"]')
    expect(answer()).toHaveAttribute('role', 'status')
    expect(answer()).toHaveTextContent('Signed in')
    rerender(<SignInForm action="/s" tone="danger" message="That email and password don’t match." />)
    expect(screen.getByRole('alert')).toHaveTextContent('That email and password don’t match.')
  })

  it('puts the providers above in a form of their own; one with a link is a link', async () => {
    const user = userEvent.setup()
    const action = posted()
    const providerAction = posted()
    render(
      <SignInForm
        action={action}
        providerAction={providerAction}
        formFields={token}
        providers={[
          { id: 'savi', name: 'Savi ID', icon: <svg /> },
          { id: 'sso', name: 'your company', href: 'javascript:alert(1)' },
        ]}
      />,
    )
    const savi = screen.getByRole('button', { name: 'Continue with Savi ID' })
    const sso = screen.getByRole('link', { name: 'Continue with your company' })
    expect(sso.getAttribute('href')).not.toMatch(/javascript:alert/)
    expect(savi.closest('form')).not.toBe(screen.getByLabelText(/Email/).closest('form'))
    // the main form's required fields don't stop it
    await user.click(savi)
    await vi.waitFor(() => expect(providerAction).toHaveBeenCalledTimes(1))
    expect(Object.fromEntries(providerAction.mock.calls[0]![0])).toEqual({ csrf: 't1', provider: 'savi' })
    expect(action).not.toHaveBeenCalled()
  })

  it('makes a javascript: forgot link inert', () => {
    render(<SignInForm action="/s" forgotHref="javascript:alert(1)" />)
    expect(screen.getByRole('link', { name: 'Forgot password?' }).getAttribute('href')).not.toMatch(
      /javascript:alert/,
    )
  })

  it('posts as a plain form from server HTML, with no password in it', () => {
    const html = renderToString(
      <SignInForm action="/sign-in" remember defaultValues={{ email: 'mari@savi.example' }} />,
    )
    expect(html).toMatch(/<form[^>]* action="\/sign-in"[^>]* method="post"/)
    expect(html).toContain('value="mari@savi.example"')
    const page = Object.assign(document.createElement('div'), { innerHTML: html })
    const password = page.querySelector('input[name="password"]')!
    expect(password).toHaveAttribute('type', 'password')
    expect(password.getAttribute('value') ?? '').toBe('')
  })

  it('keeps what was typed before the script', async () => {
    const page = await hydrate(<SignInForm action="/s" remember />, (p) => {
      type(p.querySelector('input[name="email"]') as HTMLInputElement, 'mari@savi.example')
      type(p.querySelector('input[name="password"]') as HTMLInputElement, 'Tartu2027')
      p.querySelector<HTMLInputElement>('input[name="remember"]')!.checked = true
    })
    expect(page.querySelector('input[name="email"]')).toHaveValue('mari@savi.example')
    expect(page.querySelector('input[name="password"]')).toHaveValue('Tartu2027')
    expect(page.querySelector('input[name="remember"]')).toBeChecked()
  })
})

describe('SignUpForm', () => {
  it('posts name, email, a new password and terms; the honeypot stays empty', async () => {
    const user = userEvent.setup()
    const action = posted()
    const { container } = render(
      <SignUpForm
        action={action}
        name
        honeypot="website"
        rules={[{ label: 'At least 12 characters', minLength: 12 }]}
        terms={
          <>
            I agree to the <a href="/terms">terms</a>
          </>
        }
      />,
    )
    expect(screen.getByLabelText(/^Name/)).toHaveAttribute('autocomplete', 'name')
    expect(screen.getByLabelText(/^Email/)).toHaveAttribute('autocomplete', 'email')
    const password = screen.getByLabelText(/^Password/)
    expect(password).toHaveAttribute('autocomplete', 'new-password')
    expect(password).toHaveAttribute('minlength', '12')
    await user.type(screen.getByLabelText(/^Name/), 'Mari Tamm')
    await user.type(screen.getByLabelText(/^Email/), 'mari@savi.example')
    await user.type(password, 'Long enough 2027')
    const terms = screen.getByRole('checkbox', { name: 'I agree to the terms' })
    expect(terms).toBeRequired()
    await user.click(terms)
    await user.click(screen.getByRole('button', { name: 'Create account' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1))
    expect(Object.fromEntries(action.mock.calls[0]![0])).toEqual({
      name: 'Mari Tamm',
      email: 'mari@savi.example',
      password: 'Long enough 2027',
      terms: 'yes',
      website: '',
    })
    await expectNoAxeViolations(container)
  })

  it('shows an error under the terms, linked to the box', () => {
    render(<SignUpForm action="/u" terms="I agree to the terms" errors={{ terms: 'Agree to continue' }} />)
    const terms = screen.getByRole('checkbox', { name: 'I agree to the terms' })
    expect(terms).toHaveAccessibleDescription('Agree to continue')
    expect(terms).toHaveFocus()
  })
})

describe('ForgotPasswordForm and ResetPasswordForm', () => {
  it('asks for an email', async () => {
    const user = userEvent.setup()
    const action = posted()
    const { container } = render(<ForgotPasswordForm action={action} />)
    await user.type(screen.getByLabelText(/Email/), 'mari@savi.example')
    await user.click(screen.getByRole('button', { name: 'Send reset link' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1))
    expect(Object.fromEntries(action.mock.calls[0]![0])).toEqual({ email: 'mari@savi.example' })
    await expectNoAxeViolations(container)
  })

  it('posts the new password with the token and a hidden username for password managers', async () => {
    const user = userEvent.setup()
    const action = posted()
    const { container } = render(
      <ResetPasswordForm
        action={action}
        email="mari@savi.example"
        formFields={<input type="hidden" name="token" value="r-1" />}
      />,
    )
    const username = container.querySelector('input[name="username"]')!
    expect(username).toHaveAttribute('autocomplete', 'username')
    expect(username).not.toBeVisible()
    const password = screen.getByLabelText(/New password/)
    expect(password).toHaveAttribute('autocomplete', 'new-password')
    await user.type(password, 'Long enough 2027')
    await user.click(screen.getByRole('button', { name: 'Save password' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1))
    expect(Object.fromEntries(action.mock.calls[0]![0])).toEqual({
      token: 'r-1',
      username: 'mari@savi.example',
      password: 'Long enough 2027',
    })
    await expectNoAxeViolations(container)
  })
})

describe('VerifyCodeForm', () => {
  it('verifies the code, says where it went, and resends without one', async () => {
    const user = userEvent.setup()
    const action = posted()
    const { container } = render(<VerifyCodeForm action={action} sentTo="mari@savi.example" />)
    const code = screen.getByLabelText(/Code/)
    expect(code).toHaveAccessibleDescription('We sent it to mari@savi.example.')
    // Enter in the field verifies
    await user.click(code)
    await user.paste('123 456')
    await user.keyboard('{Enter}')
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(1))
    expect(Object.fromEntries(action.mock.calls[0]![0])).toEqual({ code: '123456', intent: 'verify' })
    // React empties the form after its action; jsdom ignores formnovalidate, so a code goes in
    // again here (Chromium and Firefox post an empty resend: the no-script harness)
    expect(code).toHaveValue('')
    await user.type(code, '111111')
    await user.click(screen.getByRole('button', { name: 'Send a new code' }))
    await vi.waitFor(() => expect(action).toHaveBeenCalledTimes(2))
    expect(action.mock.calls[1]![0].get('intent')).toBe('resend')
    await expectNoAxeViolations(container)
  })

  it('posts from server HTML with both buttons', () => {
    const html = renderToString(<VerifyCodeForm action="/verify" />)
    expect(html).toMatch(/<form[^>]* action="\/verify"[^>]* method="post"/)
    const buttons = within(Object.assign(document.createElement('div'), { innerHTML: html })).getAllByRole(
      'button',
    )
    expect(buttons.map((b) => [b.getAttribute('name'), b.getAttribute('value')])).toEqual([
      ['intent', 'verify'],
      ['intent', 'resend'],
    ])
    expect(buttons[1]).toHaveAttribute('formnovalidate')
  })
})
