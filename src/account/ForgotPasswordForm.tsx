'use client'
import type { ReactNode } from 'react'
import { TextField } from '../forms/TextField.js'
import {
  AccountFormShell,
  FormMessage,
  SubmitButton,
  useFieldErrors,
  type AccountFormProps,
} from './form-parts.js'

export type ForgotPasswordFormLabels = { email: string; submit: string }

const LABELS: ForgotPasswordFormLabels = { email: 'Email', submit: 'Send reset link' }

export type ForgotPasswordFormProps = AccountFormProps<'email'> & {
  /** What the form shows again after a failed post: `{ email }`. */
  defaultValues?: { email?: string }
  /** Its words, for another language: the field and the button. */
  labels?: Partial<ForgotPasswordFormLabels>
  /** More fields or lines, placed before the submit button. */
  children?: ReactNode
}

/**
 * Ask for a password reset (ADR-022): posts `email`. Answer the same whether or not the address has
 * an account ("If it has an account, a link is on its way"), so the form never says which addresses
 * do. Client part.
 */
export function ForgotPasswordForm({
  action,
  method = 'post',
  formFields,
  message,
  tone = 'success',
  errors,
  className,
  defaultValues,
  labels,
  children,
}: ForgotPasswordFormProps) {
  const text = { ...LABELS, ...labels }
  const { errorFor, clear } = useFieldErrors(errors)
  const email = errorFor('email')
  return (
    <AccountFormShell
      slot="forgot-password-form"
      action={action}
      method={method}
      formFields={formFields}
      errors={errors}
      onSettle={clear}
      className={className}
    >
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
      {children}
      <SubmitButton>{text.submit}</SubmitButton>
      <FormMessage message={message} tone={tone} />
    </AccountFormShell>
  )
}
