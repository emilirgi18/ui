import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { OneTimeCode } from './OneTimeCode.js'
import { PasswordField } from './PasswordField.js'
import type { PasswordRule } from './password-rules.js'

const meta = {
  title: 'Forms/PasswordField, OneTimeCode',
  component: PasswordField,
} satisfies Meta<typeof PasswordField>
export default meta
type Story = StoryObj<typeof meta>

const rules: PasswordRule[] = [
  { label: 'At least 12 characters', minLength: 12 },
  { label: 'A number', has: 'number' },
  { label: 'An uppercase letter', has: 'uppercase' },
]

/** Signing in: the browser's saved password fills it; Show reveals it once the page runs. */
export const SignIn: Story = {
  args: { label: 'Password' },
  render: (args) => (
    <div className="max-w-sm">
      <PasswordField {...args} />
    </div>
  ),
}

/** Choosing a password: the app's rules tick as the visitor types. */
export const NewPassword: Story = {
  args: { label: 'New password', autoComplete: 'new-password', rules, isRequired: true },
  render: (args) => (
    <div className="max-w-sm">
      <PasswordField {...args} />
    </div>
  ),
}

/** After a failed post the app sends an error; the field is empty again. */
export const WithError: Story = {
  args: {
    label: 'Password',
    isInvalid: true,
    errorMessage: 'That password is not right. Try again or reset it.',
  },
  render: (args) => (
    <div className="max-w-sm">
      <PasswordField {...args} />
    </div>
  ),
}

/** A six-digit code: one input drawn as boxes. Paste "123 456" and it becomes 123456. */
export const Code: Story = {
  args: { label: 'Code' },
  render: function Render() {
    const [done, setDone] = useState('')
    return (
      <div className="flex max-w-sm flex-col gap-4">
        <OneTimeCode label="Code" description="We sent it to mari@savi.example" onComplete={setDone} />
        <p className="text-small text-muted">{done ? `Complete: ${done}` : 'Not complete yet'}</p>
      </div>
    )
  },
}

/** A code with letters, eight long, and one in error. */
export const CodeKinds: Story = {
  args: { label: 'Code' },
  render: () => (
    <div className="flex max-w-sm flex-col gap-6">
      <OneTimeCode label="Recovery code" type="text" length={8} defaultValue="AB3X9KQ2" />
      <OneTimeCode
        label="Code"
        defaultValue="12345"
        isInvalid
        errorMessage="That code has run out. We sent a new one."
      />
      <OneTimeCode label="Code" isDisabled />
    </div>
  ),
}
