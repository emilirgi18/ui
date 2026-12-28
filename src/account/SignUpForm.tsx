'use client'
import { useId, type ReactNode } from 'react'
import { Honeypot } from '../forms/Honeypot.js'
import { PasswordField } from '../forms/PasswordField.js'
import type { PasswordRule } from '../forms/password-rules.js'
import { TextField } from '../forms/TextField.js'
import { cn } from '../lib/cn.js'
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

export type SignUpFormLabels = {
  name: string
  email: string
  password: string
  submit: string
  /** A provider's button; `{name}` is its name. */
  provider: string
  or: string
}

const LABELS: SignUpFormLabels = {
  name: 'Name',
  email: 'Email',
  password: 'Password',
  submit: 'Create account',
  provider: 'Continue with {name}',
  or: 'or',
}

export type SignUpFormProps = AccountFormProps<'name' | 'email' | 'password' | 'terms'> & {
  /** Asks for a name, posted as `name`. */
  name?: boolean
  /** The app's password rules, ticked as the visitor types; check them again on the server (`unmetRules`). */
  rules?: readonly PasswordRule[]
  /** The words of a required checkbox, posted as `terms=yes`: "I agree to the terms" with the app's links. */
  terms?: ReactNode
  /** Names a hidden field a person never fills and a bot often does; drop a post where it isn't empty. */
  honeypot?: string
  /** Other ways to sign up, above the form. */
  providers?: readonly AuthProvider[]
  /** Where the provider buttons post (`provider`); the form's `action` by default. */
  providerAction?: FormAction
  /** What the form shows again after a failed post. The password is never filled back in. */
  defaultValues?: { name?: string; email?: string }
  /** Its words, for another language: the fields and the buttons. */
  labels?: Partial<SignUpFormLabels>
  /** More fields before the button. */
  children?: ReactNode
}

/**
 * Create an account (ADR-022): posts `name` (when asked), `email`, `password` and `terms` (when
 * given). The password is a new one, so password managers offer to make and save it. Client part.
 */
export function SignUpForm({
  action,
  method = 'post',
  formFields,
  message,
  tone = 'success',
  errors,
  className,
  name,
  rules,
  terms,
  honeypot,
  providers = [],
  providerAction,
  defaultValues,
  labels,
  children,
}: SignUpFormProps) {
  const text = { ...LABELS, ...labels }
  const { errorFor, clear } = useFieldErrors(errors)
  const nameError = errorFor('name')
  const email = errorFor('email')
  const pass = errorFor('password')
  const agree = errorFor('terms')
  const termsError = useId()
  return (
    <div data-slot="sign-up" className={cn('flex flex-col gap-5', className)}>
      <Providers
        providers={providers}
        action={providerAction ?? action}
        method={method}
        formFields={formFields}
        label={text.provider}
        or={text.or}
      />
      <AccountFormShell
        slot="sign-up-form"
        action={action}
        method={method}
        formFields={formFields}
        errors={errors}
        onSettle={clear}
      >
        {name ? (
          <TextField
            name="name"
            label={text.name}
            autoComplete="name"
            isRequired
            defaultValue={defaultValues?.name}
            isInvalid={nameError.isInvalid}
            errorMessage={nameError.errorMessage}
            onChange={nameError.onEdit}
          />
        ) : null}
        <TextField
          name="email"
          type="email"
          label={text.email}
          autoComplete="email"
          isRequired
          defaultValue={defaultValues?.email}
          isInvalid={email.isInvalid}
          errorMessage={email.errorMessage}
          onChange={email.onEdit}
        />
        <PasswordField
          label={text.password}
          autoComplete="new-password"
          rules={rules}
          isRequired
          isInvalid={pass.isInvalid}
          errorMessage={pass.errorMessage}
          onChange={pass.onEdit}
        />
        {terms ? (
          <div className="flex flex-col gap-1.5">
            <FormCheckbox
              name="terms"
              required
              invalid={agree.isInvalid}
              describedBy={agree.errorMessage ? termsError : undefined}
              onChange={agree.onEdit}
            >
              <span>{terms}</span>
            </FormCheckbox>
            {agree.errorMessage ? (
              <p id={termsError} data-slot="field-error" className="text-small text-danger">
                {agree.errorMessage}
              </p>
            ) : null}
          </div>
        ) : null}
        {children}
        {honeypot ? <Honeypot name={honeypot} /> : null}
        <SubmitButton>{text.submit}</SubmitButton>
        <FormMessage message={message} tone={tone} />
      </AccountFormShell>
    </div>
  )
}
