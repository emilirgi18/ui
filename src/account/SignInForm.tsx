'use client'
import type { ReactNode } from 'react'
import { PasswordField } from '../forms/PasswordField.js'
import { TextField } from '../forms/TextField.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { safeHref } from '../lib/safe-href.js'
import {
  AccountFormShell,
  FormMessage,
  FormCheckbox,
  Providers,
  SubmitButton,
  useFieldErrors,
  type AccountFormProps,
  type AuthProvider,
  type FormAction,
} from './form-parts.js'

export type SignInFormLabels = {
  email: string
  password: string
  remember: string
  forgot: string
  submit: string
  /** The button when the form asks for the email only (`password={false}`). */
  submitLink: string
  /** A provider's button; `{name}` is its name. */
  provider: string
  or: string
}

const LABELS: SignInFormLabels = {
  email: 'Email',
  password: 'Password',
  remember: 'Keep me signed in',
  forgot: 'Forgot password?',
  submit: 'Sign in',
  submitLink: 'Email me a sign-in link',
  provider: 'Continue with {name}',
  or: 'or',
}

export type SignInFormProps = AccountFormProps<'email' | 'password'> & {
  /** `false` asks for the email only, for a sign-in link or a code by email. */
  password?: boolean
  /** Adds "Keep me signed in", posted as `remember=yes` when ticked. */
  remember?: boolean
  /** The "Forgot password?" link. */
  forgotHref?: string
  /** Other ways to sign in, above the form. */
  providers?: readonly AuthProvider[]
  /** Where the provider buttons post (`provider`); the form's `action` by default. */
  providerAction?: FormAction
  /** What the form shows again after a failed post. The password is never filled back in. */
  defaultValues?: { email?: string; remember?: boolean }
  /** Its words, for another language: the fields, the remember box, the forgot link and the buttons. */
  labels?: Partial<SignInFormLabels>
  /** More fields before the button. */
  children?: ReactNode
}

/**
 * Sign in (ADR-022): posts `email`, `password` and, when asked, `remember`. The email field is the
 * account's `username` for password managers. Answer a failed sign-in with one message for both
 * fields, so the form never says whether an address has an account. Client part.
 */
export function SignInForm({
  action,
  method = 'post',
  formFields,
  message,
  tone = 'success',
  errors,
  className,
  password = true,
  remember,
  forgotHref,
  providers = [],
  providerAction,
  defaultValues,
  labels,
  children,
}: SignInFormProps) {
  const text = { ...LABELS, ...labels }
  const { errorFor, clear } = useFieldErrors(errors)
  const email = errorFor('email')
  const pass = errorFor('password')
  const forgot = password && forgotHref
  return (
    <div data-slot="sign-in" className={cn('flex flex-col gap-5', className)}>
      <Providers
        providers={providers}
        action={providerAction ?? action}
        method={method}
        formFields={formFields}
        label={text.provider}
        or={text.or}
      />
      <AccountFormShell
        slot="sign-in-form"
        action={action}
        method={method}
        formFields={formFields}
        errors={errors}
        onSettle={clear}
      >
        <TextField
          name="email"
          type="email"
          label={text.email}
          autoComplete="username"
          isRequired
          defaultValue={defaultValues?.email}
          isInvalid={email.isInvalid}
          errorMessage={email.errorMessage}
          onChange={email.onEdit}
        />
        {password ? (
          <PasswordField
            label={text.password}
            autoComplete="current-password"
            isRequired
            isInvalid={pass.isInvalid}
            errorMessage={pass.errorMessage}
            onChange={pass.onEdit}
          />
        ) : null}
        {remember || forgot ? (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            {remember ? (
              <FormCheckbox name="remember" defaultChecked={defaultValues?.remember}>
                {text.remember}
              </FormCheckbox>
            ) : null}
            {forgot ? (
              <a
                href={safeHref(forgotHref)}
                className={cn(
                  'inline-flex min-h-9 items-center rounded-[2px] text-small font-medium text-ink pointer-coarse:min-h-11',
                  focusRing,
                )}
              >
                <span className="link-underline">{text.forgot}</span>
              </a>
            ) : null}
          </div>
        ) : null}
        {children}
        <SubmitButton>{password ? text.submit : text.submitLink}</SubmitButton>
        <FormMessage message={message} tone={tone} />
      </AccountFormShell>
    </div>
  )
}
