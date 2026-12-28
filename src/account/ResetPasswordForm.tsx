'use client'
import type { ReactNode } from 'react'
import { PasswordField } from '../forms/PasswordField.js'
import type { PasswordRule } from '../forms/password-rules.js'
import {
  AccountFormShell,
  FormMessage,
  SubmitButton,
  useFieldErrors,
  type AccountFormProps,
} from './form-parts.js'

export type ResetPasswordFormLabels = { password: string; submit: string }

const LABELS: ResetPasswordFormLabels = { password: 'New password', submit: 'Save password' }

/**
 * The account's username for password managers, which save the new password against it: in the
 * form, never shown, posted as `username`.
 */
export function UsernameField({ value }: { value: string }) {
  return <input type="text" name="username" autoComplete="username" value={value} readOnly hidden />
}

export type ResetPasswordFormProps = AccountFormProps<'password'> & {
  /** The account's email: adds a hidden `username`, so a password manager saves the new password against it. */
  email?: string
  /** The app's password rules; check them again on the server (`unmetRules`). */
  rules?: readonly PasswordRule[]
  /** Its words, for another language: the fields and the button. */
  labels?: Partial<ResetPasswordFormLabels>
  /** More fields or lines, placed before the submit button. */
  children?: ReactNode
}

/**
 * Choose a new password from a reset link (ADR-022): posts `password`. Put the link's token in
 * `formFields`; the app checks it again on the post. Client part.
 */
export function ResetPasswordForm({
  action,
  method = 'post',
  formFields,
  message,
  tone = 'success',
  errors,
  className,
  email,
  rules,
  labels,
  children,
}: ResetPasswordFormProps) {
  const text = { ...LABELS, ...labels }
  const { errorFor, clear } = useFieldErrors(errors)
  const pass = errorFor('password')
  return (
    <AccountFormShell
      slot="reset-password-form"
      action={action}
      method={method}
      formFields={formFields}
      errors={errors}
      onSettle={clear}
      className={className}
    >
      {email ? <UsernameField value={email} /> : null}
      <PasswordField
        label={text.password}
        autoComplete="new-password"
        rules={rules}
        isRequired
        isInvalid={pass.isInvalid}
        errorMessage={pass.errorMessage}
        onChange={pass.onEdit}
      />
      {children}
      <SubmitButton>{text.submit}</SubmitButton>
      <FormMessage message={message} tone={tone} />
    </AccountFormShell>
  )
}
