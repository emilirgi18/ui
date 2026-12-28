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
import { UsernameField } from './ResetPasswordForm.js'

export type PasswordChangeFormLabels = { currentPassword: string; newPassword: string; submit: string }

const LABELS: PasswordChangeFormLabels = {
  currentPassword: 'Current password',
  newPassword: 'New password',
  submit: 'Change password',
}

export type PasswordChangeFormProps = AccountFormProps<'currentPassword' | 'newPassword'> & {
  /** The account's email: adds a hidden `username`, so a password manager updates the right login. */
  email?: string
  /** The app's password rules for the new one; check them again on the server (`unmetRules`). */
  rules?: readonly PasswordRule[]
  /** Its words, for another language: the fields and the button. */
  labels?: Partial<PasswordChangeFormLabels>
  /** More fields or lines, placed before the submit button. */
  children?: ReactNode
}

/**
 * Change the password (ADR-022): posts `currentPassword` and `newPassword`, with a hidden `username`
 * when `email` is given. Neither is ever filled back in. Client part.
 */
export function PasswordChangeForm({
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
}: PasswordChangeFormProps) {
  const text = { ...LABELS, ...labels }
  const { errorFor, clear } = useFieldErrors(errors)
  const current = errorFor('currentPassword')
  const next = errorFor('newPassword')
  return (
    <AccountFormShell
      slot="password-change-form"
      action={action}
      method={method}
      formFields={formFields}
      errors={errors}
      onSettle={clear}
      className={className}
    >
      {email ? <UsernameField value={email} /> : null}
      <PasswordField
        name="currentPassword"
        label={text.currentPassword}
        autoComplete="current-password"
        isRequired
        isInvalid={current.isInvalid}
        errorMessage={current.errorMessage}
        onChange={current.onEdit}
      />
      <PasswordField
        name="newPassword"
        label={text.newPassword}
        autoComplete="new-password"
        rules={rules}
        isRequired
        isInvalid={next.isInvalid}
        errorMessage={next.errorMessage}
        onChange={next.onEdit}
      />
      {children}
      <SubmitButton className="sm:w-fit">{text.submit}</SubmitButton>
      <FormMessage message={message} tone={tone} />
    </AccountFormShell>
  )
}
