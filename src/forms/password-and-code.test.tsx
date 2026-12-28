import { fireEvent, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { hydrate, type } from '../test/hydrate.js'
import { cleanCode } from './code-rules.js'
import { OneTimeCode } from './OneTimeCode.js'
import { PasswordField } from './PasswordField.js'
import { ruleMet, rulesMinLength, unmetRules, type PasswordRule } from './password-rules.js'

const rules: PasswordRule[] = [
  { label: 'At least 12 characters', minLength: 12 },
  { label: 'A number', has: 'number' },
  { label: 'An uppercase letter', has: 'uppercase' },
]

describe('password rules', () => {
  it('checks each kind of rule', () => {
    expect(ruleMet({ label: '', minLength: 3 }, 'abc')).toBe(true)
    expect(ruleMet({ label: '', minLength: 3 }, 'ab')).toBe(false)
    // counted as the visitor sees them: one emoji is one character
    expect(ruleMet({ label: '', minLength: 3 }, 'a😀b')).toBe(true)
    expect(ruleMet({ label: '', has: 'number' }, 'abc٣')).toBe(true)
    expect(ruleMet({ label: '', has: 'lowercase' }, 'ABCÕ')).toBe(false)
    expect(ruleMet({ label: '', has: 'lowercase' }, 'ABCõ')).toBe(true)
    expect(ruleMet({ label: '', has: 'uppercase' }, 'õunapuu')).toBe(false)
    expect(ruleMet({ label: '', has: 'uppercase' }, 'Õunapuu')).toBe(true)
    expect(ruleMet({ label: '', has: 'symbol' }, 'abc 123')).toBe(false)
    expect(ruleMet({ label: '', has: 'symbol' }, 'abc-123')).toBe(true)
    expect(ruleMet({ label: '', test: (v) => !v.includes('savi') }, 'savistuudio')).toBe(false)
    expect(
      ruleMet(
        {
          label: '',
          test: () => {
            throw new Error('bad rule')
          },
        },
        'x',
      ),
    ).toBe(false)
    // a kind it doesn't know (from untyped data) is not met, and nothing throws
    expect(ruleMet({ label: '', has: 'emoji' } as unknown as PasswordRule, 'x')).toBe(false)
  })

  it('lists what is left, and the longest minimum', () => {
    expect(unmetRules(rules, 'short1').map((r) => r.label)).toEqual([
      'At least 12 characters',
      'An uppercase letter',
    ])
    expect(unmetRules(rules, 'Long enough 12')).toEqual([])
    expect(rulesMinLength(rules)).toBe(12)
    expect(rulesMinLength([{ label: '', minLength: 8 }, ...rules])).toBe(12)
    expect(rulesMinLength([{ label: '', has: 'number' }])).toBeUndefined()
  })
})

describe('PasswordField', () => {
  it('is a password input with its token, never spell-checked, its rules as its description', async () => {
    const { container } = render(<PasswordField label="Password" autoComplete="new-password" rules={rules} />)
    const input = screen.getByLabelText('Password')
    expect(input).toHaveAttribute('type', 'password')
    expect(input).toHaveAttribute('name', 'password')
    expect(input).toHaveAttribute('autocomplete', 'new-password')
    expect(input).toHaveAttribute('spellcheck', 'false')
    expect(input).toHaveAttribute('minlength', '12')
    expect(input).toHaveAccessibleDescription(
      'At least 12 characters, not met A number, not met An uppercase letter, not met',
    )
    await userEvent.type(input, 'Tartu2027')
    expect(input).toHaveAccessibleDescription(
      'At least 12 characters, not met A number, met An uppercase letter, met',
    )
    expect(container.querySelectorAll('[data-met]')).toHaveLength(2)
    await expectNoAxeViolations(container)
  })

  it('keeps its own description beside the rules', () => {
    render(<PasswordField label="Password" description="Use a password manager" rules={rules.slice(1, 2)} />)
    expect(screen.getByLabelText('Password')).toHaveAccessibleDescription(
      'Use a password manager A number, not met',
    )
  })

  it('shows the password while the button is pressed, keeping focus and the caret in the input', async () => {
    const user = userEvent.setup()
    render(<PasswordField label="Password" />)
    const input = screen.getByLabelText<HTMLInputElement>('Password')
    await user.type(input, 'Tartu2027')
    input.setSelectionRange(3, 5)
    const show = screen.getByRole('button', { name: 'Show password' })
    expect(show).toHaveAttribute('aria-pressed', 'false')
    await user.click(show)
    expect(show).toHaveAttribute('aria-pressed', 'true')
    expect(input).toHaveAttribute('type', 'text')
    expect(input).toHaveFocus()
    expect([input.selectionStart, input.selectionEnd]).toEqual([3, 5])
    await user.click(show)
    expect(input).toHaveAttribute('type', 'password')
    expect(input).toHaveValue('Tartu2027')
  })

  it('says when Caps Lock is on, and stops on blur', () => {
    render(<PasswordField label="Password" />)
    const input = screen.getByLabelText('Password')
    const status = screen.getByRole('status')
    expect(status).toBeEmptyDOMElement()
    fireEvent.keyDown(input, { key: 'A', modifierCapsLock: true })
    expect(status).toHaveTextContent('Caps Lock is on')
    fireEvent.keyUp(input, { key: 'CapsLock', modifierCapsLock: false })
    expect(status).toBeEmptyDOMElement()
    fireEvent.keyDown(input, { key: 'A', modifierCapsLock: true })
    fireEvent.blur(input)
    expect(status).toBeEmptyDOMElement()
  })

  it('renders on the server without the button or the Caps Lock note, every rule not met', () => {
    const html = renderToString(<PasswordField label="Password" rules={rules} />)
    expect(html).toContain('type="password"')
    expect(html).not.toContain('Show password')
    expect(html).not.toContain('role="status"')
    expect(html.match(/not met/g)).toHaveLength(3)
  })

  it('keeps a password typed before the script, and ticks its rules', async () => {
    const page = await hydrate(<PasswordField label="Password" rules={rules} />, (p) =>
      type(p.querySelector('input'), 'Tartu2027'),
    )
    expect(page.querySelector('input')).toHaveValue('Tartu2027')
    expect(page.querySelectorAll('[data-met]')).toHaveLength(2)
  })
})

describe('OneTimeCode', () => {
  it('cleans what is typed, pasted or filled', () => {
    expect(cleanCode('123 456')).toBe('123456')
    expect(cleanCode('123-456')).toBe('123456')
    expect(cleanCode('Your code: 123456.')).toBe('123456')
    expect(cleanCode('1234567')).toBe('123456')
    expect(cleanCode('ab3-x9k', 6, 'text')).toBe('AB3X9K')
    expect(cleanCode('ab3 – x9k', 6, 'text')).toBe('AB3X9K')
    expect(cleanCode('12 34', 4)).toBe('1234')
  })

  it('is one input with the one-time-code token, its boxes hidden from screen readers', async () => {
    const { container } = render(<OneTimeCode label="Code" description="We sent it to your email" />)
    const input = screen.getByLabelText('Code')
    expect(input).toHaveAttribute('name', 'code')
    expect(input).toHaveAttribute('autocomplete', 'one-time-code')
    expect(input).toHaveAttribute('inputmode', 'numeric')
    expect(input).not.toHaveAttribute('maxlength')
    expect(input).toHaveAccessibleDescription('We sent it to your email')
    expect(container.querySelector('[data-slot="code-cells"]')).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelectorAll('[data-slot="code-cell"]')).toHaveLength(6)
    await expectNoAxeViolations(container)
  })

  it('takes a pasted code with a space, and reports a full code once', async () => {
    const user = userEvent.setup()
    const onComplete = vi.fn()
    const { container } = render(<OneTimeCode label="Code" onComplete={onComplete} />)
    const input = screen.getByLabelText('Code')
    await user.click(input)
    await user.paste('123 456')
    expect(input).toHaveValue('123456')
    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(onComplete).toHaveBeenCalledWith('123456')
    expect(container.querySelectorAll('[data-filled]')).toHaveLength(6)
    // a seventh character changes nothing and reports nothing
    await user.type(input, '7')
    expect(input).toHaveValue('123456')
    expect(onComplete).toHaveBeenCalledTimes(1)
    // a box emptied and filled again is a new code
    await user.type(input, '{Backspace}9')
    expect(input).toHaveValue('123459')
    expect(onComplete).toHaveBeenCalledTimes(2)
  })

  it('upper-cases a text code and draws as many boxes as its length', async () => {
    const user = userEvent.setup()
    const { container } = render(<OneTimeCode label="Code" type="text" length={8} />)
    const input = screen.getByLabelText('Code')
    expect(input).toHaveAttribute('inputmode', 'text')
    expect(input).toHaveAttribute('autocapitalize', 'characters')
    await user.type(input, 'ab3-x9kq')
    expect(input).toHaveValue('AB3X9KQ')
    expect(container.querySelector('[data-slot="code-boxes"]')).toHaveAttribute('data-length', '8')
    expect(container.querySelectorAll('[data-slot="code-cell"]')).toHaveLength(8)
  })

  it('keeps a code filled before the script, cleaned', async () => {
    const onComplete = vi.fn()
    const page = await hydrate(<OneTimeCode label="Code" onComplete={onComplete} />, (p) =>
      type(p.querySelector('input'), '123 456'),
    )
    expect(page.querySelector('input')).toHaveValue('123456')
    expect(onComplete).toHaveBeenCalledWith('123456')
  })
})
