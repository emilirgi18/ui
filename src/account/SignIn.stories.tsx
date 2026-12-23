import type { Meta, StoryObj } from '@storybook/react-vite'
import type { ReactNode } from 'react'
import { Mark } from '../foundations/Mark.js'
import { TextLink } from '../foundations/TextLink.js'
import { AuthLayout } from './AuthLayout.js'
import { ForgotPasswordForm } from './ForgotPasswordForm.js'
import { ResetPasswordForm } from './ResetPasswordForm.js'
import { SignInForm } from './SignInForm.js'
import { SignUpForm } from './SignUpForm.js'
import { VerifyCodeForm } from './VerifyCodeForm.js'

const meta = {
  title: 'Account/Sign-in forms',
  component: SignInForm,
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta<typeof SignInForm>
export default meta
type Story = StoryObj<typeof meta>

const brand = { name: 'Ladu', mark: <Mark>L</Mark>, href: '#' }
const frame = (title: string, intro: ReactNode, form: ReactNode, footer?: ReactNode) => (
  <AuthLayout brand={brand} title={title} intro={intro} footer={footer}>
    {form}
  </AuthLayout>
)
const rules = [
  { label: 'At least 12 characters', minLength: 12 },
  { label: 'A number', has: 'number' as const },
]
/** The app's own icon for its sign-in service: the package draws no other company's logo. */
const laduId = <Mark className="size-5 rounded-[5px] text-[11px]">L</Mark>

/** Email and password, "Keep me signed in", the reset link, and another way in above. */
export const SignIn: Story = {
  args: { action: '#' },
  render: () =>
    frame(
      'Sign in to Ladu',
      'Stock and orders for small shops.',
      <SignInForm
        action="#"
        remember
        forgotHref="#"
        providers={[
          { id: 'ladu-id', name: 'Ladu ID', icon: laduId },
          { id: 'sso', name: 'your company', href: '#' },
        ]}
      />,
      <>
        No account yet? <TextLink href="#">Create one</TextLink>
      </>,
    ),
}

/** After a failed post: one message for both fields, so it never says whether the address has an account. */
export const SignInFailed: Story = {
  args: { action: '#' },
  render: () =>
    frame(
      'Sign in to Ladu',
      undefined,
      <SignInForm
        action="#"
        forgotHref="#"
        defaultValues={{ email: 'mari@ladu.example' }}
        tone="danger"
        message="That email and password don’t match. Try again or reset your password."
      />,
    ),
}

/** The email only: the app sends a sign-in link or a code. */
export const SignInLink: Story = {
  args: { action: '#' },
  render: () =>
    frame('Sign in to Ladu', 'We’ll email you a link.', <SignInForm action="#" password={false} />),
}

/** Name, email, a new password against the app's rules, and the terms. */
export const SignUp: Story = {
  args: { action: '#' },
  render: () =>
    frame(
      'Create your account',
      'Free for 30 days. No card needed.',
      <SignUpForm
        action="#"
        name
        rules={rules}
        honeypot="website"
        terms={
          <>
            I agree to the <TextLink href="#">terms</TextLink>
          </>
        }
        providers={[{ id: 'ladu-id', name: 'Ladu ID', icon: laduId }]}
      />,
      <>
        Have an account? <TextLink href="#">Sign in</TextLink>
      </>,
    ),
}

/** Errors from the app under each field; the first takes focus. */
export const SignUpErrors: Story = {
  args: { action: '#' },
  render: () =>
    frame(
      'Create your account',
      undefined,
      <SignUpForm
        action="#"
        rules={rules}
        terms="I agree to the terms"
        defaultValues={{ email: 'mari@ladu' }}
        errors={{
          email: 'Enter an email like name@example.com',
          password: 'Choose a password with at least 12 characters',
          terms: 'Agree to the terms to continue',
        }}
      />,
    ),
}

/** Ask for a reset link; answered the same whether or not the address has an account. */
export const ForgotPassword: Story = {
  args: { action: '#' },
  render: () =>
    frame(
      'Reset your password',
      'Enter your email and we’ll send you a link.',
      <ForgotPasswordForm action="#" message="If that address has an account, a link is on its way." />,
      <TextLink href="#">Back to sign in</TextLink>,
    ),
}

/** A new password from the link, saved by password managers against the account. */
export const ResetPassword: Story = {
  args: { action: '#' },
  render: () =>
    frame(
      'Choose a new password',
      undefined,
      <ResetPasswordForm action="#" email="mari@ladu.example" rules={rules} />,
    ),
}

/** A six-digit code from an email, and a new one on request. */
export const VerifyCode: Story = {
  args: { action: '#' },
  render: () =>
    frame(
      'Check your email',
      'Enter the code to finish signing in.',
      <VerifyCodeForm action="#" sentTo="mari@ladu.example" />,
    ),
}
