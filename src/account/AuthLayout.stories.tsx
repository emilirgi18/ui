import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../foundations/Button.js'
import { Mark } from '../foundations/Mark.js'
import { TextLink } from '../foundations/TextLink.js'
import { PasswordField } from '../forms/PasswordField.js'
import { TextField } from '../forms/TextField.js'
import { AuthLayout } from './AuthLayout.js'

const meta = {
  title: 'Account/AuthLayout',
  component: AuthLayout,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof AuthLayout>
export default meta
type Story = StoryObj<typeof meta>

const brand = { name: 'Ladu', mark: <Mark>L</Mark>, href: '#' }

const form = (
  <form className="flex flex-col gap-5" action="#">
    <TextField label="Email" name="email" type="email" autoComplete="email" isRequired />
    <PasswordField label="Password" isRequired />
    <Button type="submit" className="w-full">
      Sign in
    </Button>
  </form>
)

/** A card in the middle of a plain ground; on a phone the form fills the width. */
export const Centre: Story = {
  args: {
    brand,
    title: 'Sign in to Ladu',
    intro: 'Stock and orders for small shops.',
    children: form,
    footer: (
      <>
        No account yet? <TextLink href="#">Create one</TextLink>
      </>
    ),
  },
}

/** The form on one side, the app's picture on the other from 1024px. */
export const Split: Story = {
  args: {
    variant: 'split',
    brand,
    title: 'Create your account',
    intro: 'Free for 30 days. No card needed.',
    children: form,
    aside: (
      <img
        src="demo/photos/m113462760-1200.webp"
        alt=""
        className="absolute inset-0 size-full object-cover"
      />
    ),
    footer: 'By creating an account you agree to the terms.',
  },
}
